export type SpeechCaptureStatus =
  | "idle"
  | "connecting"
  | "requesting-permission"
  | "recording"
  | "paused"
  | "stopping"
  | "error";

export type TranscriptSnapshot = {
  finalTranscript: string;
  interimTranscript: string;
  text: string;
};

type SocketMessage = { data: unknown };
type SocketLike = {
  readyState: number;
  bufferedAmount: number;
  onopen: ((event: unknown) => void) | null;
  onmessage: ((event: SocketMessage) => void) | null;
  onerror: ((event: unknown) => void) | null;
  onclose: ((event: unknown) => void) | null;
  send(data: string | ArrayBuffer): void;
  close(code?: number, reason?: string): void;
};
type TrackLike = {
  enabled: boolean;
  stop(): void;
  addEventListener(type: string, listener: () => void): void;
  removeEventListener(type: string, listener: () => void): void;
};
type StreamLike = { getTracks(): TrackLike[] };
type SourceLike = { connect(node: unknown): void; disconnect(): void };
type WorkletLike = {
  port: { onmessage: ((event: { data: unknown }) => void) | null; close?(): void };
  connect(node: unknown): void;
  disconnect(): void;
};
type ContextLike = {
  sampleRate: number;
  state: string;
  destination: unknown;
  audioWorklet: { addModule(url: string): Promise<void> };
  createMediaStreamSource(stream: unknown): SourceLike;
  resume(): Promise<void>;
  close(): Promise<void>;
};

export type SpeechCaptureRuntime = {
  getUserMedia?: () => Promise<StreamLike>;
  createWebSocket?: (url: string) => SocketLike;
  createAudioContext?: (sampleRate: number) => ContextLike;
  createWorkletNode?: (context: ContextLike, name: string) => WorkletLike;
  connectTimeoutMs?: number;
  flushTimeoutMs?: number;
  maxBufferedAmount?: number;
  workletUrl?: string;
};

type SpeechCaptureCallbacks = {
  onStatus?: (status: SpeechCaptureStatus) => void;
  onTranscript?: (snapshot: TranscriptSnapshot) => void;
  onError?: (message: string) => void;
};

const SAMPLE_RATE = 48_000;
const CHUNK_SAMPLES = 4_800;
const SOCKET_OPEN = 1;

export function microphoneErrorMessage(error: unknown): string {
  const name = (error as { name?: string } | null)?.name;
  if (name === "NotAllowedError" || name === "PermissionDeniedError" || name === "SecurityError") {
    return "Microphone access was denied. Allow microphone access for this site, then try again.";
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return "No microphone was found. Connect a microphone and try again.";
  }
  if (name === "NotReadableError" || name === "TrackStartError") {
    return "The microphone is unavailable or being used by another application.";
  }
  if (name === "OverconstrainedError") {
    return "The selected microphone does not support the required audio settings.";
  }
  return error instanceof Error ? error.message : "Could not start microphone recording.";
}

export function float32ToPcm16(samples: Float32Array): ArrayBuffer {
  const bytes = new ArrayBuffer(samples.length * 2);
  const view = new DataView(bytes);
  for (let index = 0; index < samples.length; index += 1) {
    const value = Math.max(-1, Math.min(1, samples[index] ?? 0));
    view.setInt16(index * 2, value < 0 ? value * 0x8000 : value * 0x7fff, true);
  }
  return bytes;
}

function browserMediaDevices() {
  return globalThis.navigator?.mediaDevices;
}

function browserAudioContext(sampleRate: number): ContextLike {
  const scope = globalThis as typeof globalThis & { webkitAudioContext?: new (options?: AudioContextOptions) => AudioContext };
  const Context = globalThis.AudioContext || scope.webkitAudioContext;
  if (!Context) throw new Error("This browser does not support microphone audio processing. Try a current version of Chrome, Edge, or Safari.");
  try {
    return new Context({ sampleRate }) as unknown as ContextLike;
  } catch {
    return new Context() as unknown as ContextLike;
  }
}

export function resampleFloat32(samples: Float32Array, sourceSampleRate: number, targetSampleRate = SAMPLE_RATE) {
  if (!samples.length || sourceSampleRate === targetSampleRate) return samples;
  if (!Number.isFinite(sourceSampleRate) || sourceSampleRate <= 0) throw new Error("The microphone reported an invalid sample rate.");
  const outputLength = Math.max(1, Math.round(samples.length * targetSampleRate / sourceSampleRate));
  const output = new Float32Array(outputLength);
  const ratio = sourceSampleRate / targetSampleRate;
  for (let index = 0; index < outputLength; index += 1) {
    const position = Math.min(samples.length - 1, index * ratio);
    const left = Math.floor(position);
    const right = Math.min(samples.length - 1, left + 1);
    const blend = position - left;
    output[index] = samples[left] * (1 - blend) + samples[right] * blend;
  }
  return output;
}

export class SpeechCaptureController {
  private readonly socketUrl: string;
  private readonly callbacks: SpeechCaptureCallbacks;
  private readonly runtime: SpeechCaptureRuntime;
  private status: SpeechCaptureStatus = "idle";
  private generation = 0;
  private disposed = false;
  private socket: SocketLike | null = null;
  private stream: StreamLike | null = null;
  private context: ContextLike | null = null;
  private source: SourceLike | null = null;
  private worklet: WorkletLike | null = null;
  private trackEndHandlers: Array<{ track: TrackLike; handler: () => void }> = [];
  private chunks: Float32Array[] = [];
  private bufferedSamples = 0;
  private inputSampleRate = SAMPLE_RATE;
  private finalTranscript = "";
  private interimTranscript = "";
  private connectionTimer: ReturnType<typeof setTimeout> | null = null;
  private flushTimer: ReturnType<typeof setTimeout> | null = null;
  private flushResolver: (() => void) | null = null;
  private flushAcknowledged = false;
  private stopFailure = "";
  private stopPromise: Promise<string> | null = null;

  constructor(socketUrl: string, callbacks: SpeechCaptureCallbacks = {}, runtime: SpeechCaptureRuntime = {}) {
    this.socketUrl = socketUrl;
    this.callbacks = callbacks;
    this.runtime = runtime;
  }

  replaceTranscript(text: string) {
    if (this.status !== "idle" && this.status !== "error") return;
    this.finalTranscript = text;
    this.interimTranscript = "";
    this.emitTranscript();
  }

  get currentStatus() {
    return this.status;
  }

  get transcript() {
    return this.snapshot().text;
  }

  start() {
    if (this.disposed || ["connecting", "requesting-permission", "recording", "paused", "stopping"].includes(this.status)) return;
    if (!browserMediaDevices()?.getUserMedia && !this.runtime.getUserMedia) {
      this.failBeforeConnect("Microphone capture is unavailable. Use a secure page in a current browser and check its microphone support.");
      return;
    }
    if (!this.runtime.createAudioContext && !globalThis.AudioContext && !(globalThis as any).webkitAudioContext) {
      this.failBeforeConnect("This browser does not support microphone audio processing. Try a current version of Chrome, Edge, or Safari.");
      return;
    }
    if (!this.runtime.createWorkletNode && !globalThis.AudioWorkletNode) {
      this.failBeforeConnect("This browser does not support audio worklets. Update your browser and try again.");
      return;
    }

    const generation = ++this.generation;
    this.stopFailure = "";
    this.flushAcknowledged = false;
    try {
      // Create/resume the audio context inside the click handler so browsers
      // that enforce user activation for Web Audio do not leave capture silent
      // after the asynchronous permission and WebSocket steps.
      this.context = this.runtime.createAudioContext
        ? this.runtime.createAudioContext(SAMPLE_RATE)
        : browserAudioContext(SAMPLE_RATE);
      void this.context.resume().catch(() => undefined);
    } catch (error) {
      this.failBeforeConnect(microphoneErrorMessage(error));
      return;
    }
    // Ask for permission directly from the user's click. Waiting for the
    // speech provider's WebSocket handshake first made the mic button appear
    // unresponsive whenever that provider was slow to connect.
    this.setStatus("requesting-permission");
    void this.prepareSession(generation);
  }

  private async prepareSession(generation: number) {
    try {
      const stream = this.runtime.getUserMedia
        ? await this.runtime.getUserMedia()
        : await browserMediaDevices()!.getUserMedia({
          audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        }) as unknown as StreamLike;

      if (!this.isCurrent(generation) || this.status !== "requesting-permission") {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      this.stream = stream;
      for (const track of stream.getTracks()) {
        const handler = () => this.fail(generation, "The microphone was disconnected. Your recognized text is saved.");
        track.addEventListener("ended", handler);
        this.trackEndHandlers.push({ track, handler });
      }

      this.setStatus("connecting");
      const socket = this.runtime.createWebSocket
        ? this.runtime.createWebSocket(this.socketUrl)
        : new WebSocket(this.socketUrl) as unknown as SocketLike;
      this.socket = socket;
      socket.onopen = () => undefined;
      socket.onmessage = (event) => { void this.handleSocketMessage(generation, event.data); };
      socket.onerror = () => this.fail(generation, "The transcription connection was interrupted. Check that you are signed in and the speech service is available.");
      socket.onclose = () => this.handleSocketClose(generation);
      this.connectionTimer = setTimeout(() => {
        this.fail(generation, "The transcription service did not connect. Check your connection and retry.");
      }, this.runtime.connectTimeoutMs ?? 12_000);
    } catch (error) {
      this.fail(generation, microphoneErrorMessage(error));
    }
  }

  pause() {
    if (this.status !== "recording") return;
    for (const track of this.stream?.getTracks() || []) track.enabled = false;
    this.setStatus("paused");
  }

  resume() {
    if (this.status !== "paused") return;
    for (const track of this.stream?.getTracks() || []) track.enabled = true;
    this.setStatus("recording");
  }

  stop(): Promise<string> {
    if (this.stopPromise) return this.stopPromise;
    if (this.status === "idle" || this.status === "error") return Promise.resolve(this.snapshot().text);

    if (this.status === "connecting" || this.status === "requesting-permission") {
      this.setStatus("stopping");
      this.generation += 1;
      this.clearConnectionTimer();
      this.closeSocket();
      this.stopPromise = this.cleanupCapture().then(() => {
        this.commitInterimTranscript();
        if (!this.stopFailure) this.setStatus("idle");
        return this.snapshot().text;
      }).finally(() => { this.stopPromise = null; });
      return this.stopPromise;
    }

    const generation = this.generation;
    this.setStatus("stopping");
    this.stopPromise = this.finishStop(generation).finally(() => { this.stopPromise = null; });
    return this.stopPromise;
  }

  reset() {
    this.generation += 1;
    this.clearConnectionTimer();
    this.resolveFlush();
    this.closeSocket();
    void this.cleanupCapture();
    this.chunks = [];
    this.bufferedSamples = 0;
    this.finalTranscript = "";
    this.interimTranscript = "";
    this.stopFailure = "";
    this.stopPromise = null;
    this.setStatus("idle");
    this.emitTranscript();
  }

  dispose() {
    this.disposed = true;
    this.generation += 1;
    this.clearConnectionTimer();
    this.resolveFlush();
    this.closeSocket();
    void this.cleanupCapture();
    this.setStatus("idle");
  }

  private async handleSocketMessage(generation: number, raw: unknown) {
    if (!this.isCurrent(generation)) return;
    let message: any;
    try {
      message = JSON.parse(await this.readSocketText(raw));
    } catch {
      this.fail(generation, "The transcription service sent an unreadable response.");
      return;
    }
    if (!this.isCurrent(generation)) return;

    if (message.type === "ready") {
      if (this.status === "connecting") await this.beginCapture(generation);
      return;
    }
    if (message.type === "error") {
      this.fail(generation, message.message || "The transcription service failed. Your recognized text is saved.");
      return;
    }
    if (message.type === "flushed") {
      this.flushAcknowledged = true;
      this.resolveFlush();
      return;
    }
    if (message.type !== "transcript" || typeof message.transcript !== "string") return;
    const transcript = message.transcript.trim();
    if (!transcript) return;
    if (message.isFinal) {
      this.finalTranscript = `${this.finalTranscript}${transcript} `;
      this.interimTranscript = "";
    } else {
      this.interimTranscript = transcript;
    }
    this.emitTranscript();
  }

  private async readSocketText(raw: unknown): Promise<string> {
    if (typeof raw === "string") return raw;
    if (raw instanceof ArrayBuffer) return new TextDecoder().decode(raw);
    if (ArrayBuffer.isView(raw)) return new TextDecoder().decode(raw);
    if (typeof Blob !== "undefined" && raw instanceof Blob) return raw.text();
    if (raw && typeof (raw as { toString?: () => string }).toString === "function") return (raw as { toString: () => string }).toString();
    throw new Error("Invalid transcription message.");
  }

  private async beginCapture(generation: number) {
    this.clearConnectionTimer();
    try {
      const stream = this.stream;
      if (!stream) throw new Error("Microphone permission was not granted.");
      if (!this.isCurrent(generation) || this.status !== "connecting") return;

      const context = this.context;
      if (!context) throw new Error("The microphone audio context is unavailable. Try starting the microphone again.");
      this.context = context;
      await context.audioWorklet.addModule(this.runtime.workletUrl || "/pcm-processor.js");
      if (!this.isCurrent(generation) || this.status !== "connecting") return;
      this.inputSampleRate = context.sampleRate;
      if (!Number.isFinite(this.inputSampleRate) || this.inputSampleRate <= 0) throw new Error("The browser could not determine the microphone sample rate.");
      await context.resume();
      if (!this.isCurrent(generation) || this.status !== "connecting") return;

      const source = context.createMediaStreamSource(stream);
      this.source = source;
      const worklet = this.runtime.createWorkletNode
        ? this.runtime.createWorkletNode(context, "pcm-processor")
        : new AudioWorkletNode(context as unknown as AudioContext, "pcm-processor") as unknown as WorkletLike;
      this.worklet = worklet;
      worklet.port.onmessage = (event) => this.handlePcm(generation, event.data);
      source.connect(worklet);
      // AudioWorklet processing is pulled by the destination. The processor
      // emits silence, so this activates capture without monitoring the mic.
      worklet.connect(context.destination);
      this.setStatus("recording");
    } catch (error) {
      this.fail(generation, microphoneErrorMessage(error));
    }
  }

  private handlePcm(generation: number, data: unknown) {
    if (!this.isCurrent(generation) || !["recording", "paused", "stopping"].includes(this.status)) return;
    if (!(data instanceof Float32Array) || data.length === 0) return;
    const normalizedSamples = resampleFloat32(data, this.inputSampleRate);
    this.chunks.push(normalizedSamples);
    this.bufferedSamples += normalizedSamples.length;
    if (this.bufferedSamples >= CHUNK_SAMPLES) this.sendBufferedAudio(generation);
  }

  private sendBufferedAudio(generation: number) {
    if (!this.chunks.length) return;
    const socket = this.socket;
    if (!socket || socket.readyState !== SOCKET_OPEN) {
      if (this.status === "recording" || this.status === "paused") {
        this.fail(generation, "The transcription connection was lost. Your recognized text is saved; retry to continue.");
      }
      return;
    }
    if (socket.bufferedAmount > (this.runtime.maxBufferedAmount ?? 1_048_576)) {
      this.fail(generation, "Your connection cannot keep up with the audio stream. Recording was stopped; your recognized text is saved.");
      return;
    }

    const combined = new Float32Array(this.bufferedSamples);
    let offset = 0;
    for (const chunk of this.chunks) {
      combined.set(chunk, offset);
      offset += chunk.length;
    }
    try {
      socket.send(float32ToPcm16(combined));
      this.chunks = [];
      this.bufferedSamples = 0;
    } catch {
      this.fail(generation, "The audio stream was interrupted. Your recognized text is saved; retry to continue.");
    }
  }

  private async finishStop(generation: number) {
    this.stopTracks();
    try {
      if (this.context && this.context.state !== "closed") await this.context.close();
    } catch {
      // Capture tracks have already been stopped; context shutdown is best-effort.
    }
    // Let already-posted AudioWorklet messages reach the main thread before flushing PCM.
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    this.disconnectAudioGraph();
    if (this.isCurrent(generation)) this.sendBufferedAudio(generation);

    const socket = this.socket;
    if (socket?.readyState === SOCKET_OPEN && this.isCurrent(generation)) {
      this.flushAcknowledged = false;
      await new Promise<void>((resolve) => {
        this.flushResolver = resolve;
        this.flushTimer = setTimeout(() => {
          if (!this.flushAcknowledged) this.stopFailure = "The connection ended before transcription was finalized. Recognized text has been kept.";
          this.resolveFlush();
        }, this.runtime.flushTimeoutMs ?? 3_000);
        try {
          socket.send(JSON.stringify({ type: "stop" }));
        } catch {
          this.stopFailure = "The connection ended before transcription was finalized. Recognized text has been kept.";
          this.resolveFlush();
        }
      });
    }

    this.commitInterimTranscript();
    this.closeSocket();
    if (this.isCurrent(generation)) this.setStatus(this.stopFailure ? "error" : "idle");
    return this.snapshot().text;
  }

  private handleSocketClose(generation: number) {
    this.clearConnectionTimer();
    if (!this.isCurrent(generation)) return;
    if (this.status === "stopping") {
      if (!this.flushAcknowledged) {
        this.stopFailure = "The connection closed before transcription was finalized. Recognized text has been kept.";
        this.notifyError(this.stopFailure);
      }
      this.resolveFlush();
      return;
    }
    if (this.status !== "idle" && this.status !== "error") {
      this.fail(generation, "The transcription connection closed unexpectedly. Your recognized text is saved; retry to continue.");
    }
  }

  private fail(generation: number, message: string) {
    if (!this.isCurrent(generation)) return;
    if (this.status === "stopping") {
      this.stopFailure = message;
      this.notifyError(message);
      this.resolveFlush();
      return;
    }
    this.generation += 1;
    this.clearConnectionTimer();
    this.resolveFlush();
    this.closeSocket();
    void this.cleanupCapture();
    this.setStatus("error");
    this.notifyError(message);
    this.emitTranscript();
  }

  private failBeforeConnect(message: string) {
    this.setStatus("error");
    this.notifyError(message);
  }

  private snapshot(): TranscriptSnapshot {
    const text = `${this.finalTranscript}${this.interimTranscript ? `${this.interimTranscript.trim()} ` : ""}`.trim();
    return { finalTranscript: this.finalTranscript, interimTranscript: this.interimTranscript, text };
  }

  private commitInterimTranscript() {
    if (this.interimTranscript.trim()) this.finalTranscript = `${this.finalTranscript}${this.interimTranscript.trim()} `;
    this.interimTranscript = "";
    this.emitTranscript();
  }

  private emitTranscript() {
    if (!this.disposed) this.callbacks.onTranscript?.(this.snapshot());
  }

  private setStatus(status: SpeechCaptureStatus) {
    this.status = status;
    if (!this.disposed) this.callbacks.onStatus?.(status);
  }

  private notifyError(message: string) {
    if (!this.disposed) this.callbacks.onError?.(message);
  }

  private isCurrent(generation: number) {
    return !this.disposed && generation === this.generation;
  }

  private stopTracks() {
    for (const { track, handler } of this.trackEndHandlers) {
      track.removeEventListener("ended", handler);
      track.stop();
    }
    this.trackEndHandlers = [];
    this.stream = null;
  }

  private disconnectAudioGraph() {
    if (this.worklet) {
      this.worklet.port.onmessage = null;
      this.worklet.port.close?.();
      this.worklet.disconnect();
    }
    this.worklet = null;
    this.source?.disconnect();
    this.source = null;
    this.context = null;
  }

  private async cleanupCapture() {
    const context = this.context;
    this.stopTracks();
    this.disconnectAudioGraph();
    if (context && context.state !== "closed") {
      try { await context.close(); } catch { /* best effort */ }
    }
    this.chunks = [];
    this.bufferedSamples = 0;
  }

  private closeSocket() {
    const socket = this.socket;
    this.socket = null;
    if (!socket) return;
    socket.onopen = null;
    socket.onmessage = null;
    socket.onerror = null;
    socket.onclose = null;
    try { socket.close(); } catch { /* already closed */ }
  }

  private clearConnectionTimer() {
    if (this.connectionTimer) clearTimeout(this.connectionTimer);
    this.connectionTimer = null;
  }

  private resolveFlush() {
    if (this.flushTimer) clearTimeout(this.flushTimer);
    this.flushTimer = null;
    const resolve = this.flushResolver;
    this.flushResolver = null;
    resolve?.();
  }
}
