import test from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import WebSocket from "ws";
import jwt from "jsonwebtoken";

const require = createRequire(import.meta.url);
require("dotenv").config({ path: resolve(import.meta.dirname, "../.env") });
const { JWT_SECRET } = await import("../dist/config/env.js");
const { setupWebSocket } = await import("../dist/websocket/transcript/speechServer.js");
const { SpeechCaptureController, resampleFloat32 } = await import("../../frontend/src/components/InterviewSession/speechCaptureController.ts");

test("microphone PCM is resampled to the transcription service rate", () => {
  const input = new Float32Array(4410).fill(0.25);
  const output = resampleFloat32(input, 44_100);
  assert.equal(output.length, 4800);
  assert.ok(output.every((sample) => Math.abs(sample - 0.25) < 0.0001));
});

const origin = "http://localhost:5173";

class FakeDeepgramSocket extends EventEmitter {
  readyState = WebSocket.CONNECTING;
  audioChunks = [];
  constructor() {
    super();
    queueMicrotask(() => {
      this.readyState = WebSocket.OPEN;
      this.emit("open");
    });
  }
  send(data) {
    if (typeof data !== "string") {
      this.audioChunks.push(Buffer.from(data));
      return;
    }
    if (JSON.parse(data).type === "CloseStream") {
      this.emit("message", Buffer.from(JSON.stringify({
        is_final: true,
        channel: { alternatives: [{ transcript: "simulated spoken answer" }] },
      })));
      this.readyState = WebSocket.CLOSED;
      queueMicrotask(() => this.emit("close", 1000, Buffer.alloc(0)));
    }
  }
  close() {
    if (this.readyState === WebSocket.CLOSED) return;
    this.readyState = WebSocket.CLOSED;
    queueMicrotask(() => this.emit("close", 1000, Buffer.alloc(0)));
  }
}

class FakeTrack extends EventTarget {
  enabled = true;
  stopCount = 0;
  stop() { this.stopCount += 1; }
}

class FakeStream {
  constructor(track) { this.track = track; }
  getTracks() { return [this.track]; }
}

class FakeWorklet {
  port = { onmessage: null, close() {} };
  connectedDestination = null;
  connect(destination) { this.connectedDestination = destination; }
  disconnect() {}
  emitPcm(samples) { this.port.onmessage?.({ data: samples }); }
}

class FakeAudioContext {
  sampleRate = 48_000;
  state = "running";
  destination = {};
  audioWorklet = { addModule: async () => {} };
  closed = false;
  createMediaStreamSource() { return { connect() {}, disconnect() {} }; }
  resume() { return Promise.resolve(); }
  async close() { this.closed = true; this.state = "closed"; }
}

async function waitFor(predicate, message) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (predicate()) return;
    await delay(10);
  }
  assert.fail(`${message}; observed predicate=${predicate()}`);
}

function createHarness({ getUserMedia } = {}) {
  const deepgramSockets = [];
  const events = [];
  const httpServer = require("node:http").createServer();
  const wss = setupWebSocket(httpServer, {
    connectionTimeoutMs: 1_000,
    createDeepgramSocket: () => {
      const socket = new FakeDeepgramSocket();
      deepgramSockets.push(socket);
      return socket;
    },
  });
  return new Promise((resolveHarness, reject) => {
    httpServer.once("error", reject);
    httpServer.listen(0, "127.0.0.1", () => {
      const port = httpServer.address().port;
      const token = jwt.sign({ id: 1 }, JWT_SECRET);
      const track = new FakeTrack();
      const stream = new FakeStream(track);
      const context = new FakeAudioContext();
      const worklet = new FakeWorklet();
      let mediaRequests = 0;
      let socketRequests = 0;
      let clientSocket;
      const statuses = [];
      const errors = [];
      const transcripts = [];
      const controller = new SpeechCaptureController(`ws://127.0.0.1:${port}`, {
        onStatus: (value) => statuses.push(value),
        onError: (value) => errors.push(value),
        onTranscript: (value) => transcripts.push(value),
      }, {
        connectTimeoutMs: 1_000,
        flushTimeoutMs: 1_000,
        getUserMedia: async () => {
          events.push("microphone-permission");
          mediaRequests += 1;
          if (getUserMedia) return getUserMedia();
          return stream;
        },
        createWebSocket: () => {
          events.push("transcription-socket");
          socketRequests += 1;
          clientSocket = new WebSocket(`ws://127.0.0.1:${port}`, {
            origin,
            headers: { Cookie: `token=${token}` },
          });
          return clientSocket;
        },
        createAudioContext: () => { events.push("audio-context"); return context; },
        createWorkletNode: () => worklet,
      });
      resolveHarness({ controller, context, deepgramSockets, errors, events, httpServer, mediaRequests: () => mediaRequests, socketRequests: () => socketRequests, statuses, track, transcripts, wss, worklet, clientSocket: () => clientSocket });
    });
  });
}

async function closeHarness(harness) {
  harness.controller.dispose();
  harness.clientSocket()?.terminate();
  for (const client of harness.wss.clients) client.terminate();
  harness.wss.close();
  harness.httpServer.close();
}

test("PCM capture streams through the existing route, pauses, flushes final text, and releases the microphone", async () => {
  const harness = await createHarness();
  try {
    harness.controller.start();
    harness.controller.start();
    assert.deepEqual(harness.events.slice(0, 2), ["audio-context", "microphone-permission"], "audio and permission requests should start directly from the button action before network setup");
    await waitFor(() => harness.controller.currentStatus === "recording", `capture did not reach recording state (${harness.statuses.join(" -> ")}; ${harness.errors.at(-1) || "no error"})`);
    assert.equal(harness.worklet.connectedDestination, harness.context.destination, "worklet must be connected so the browser processes microphone input");
    assert.equal(harness.socketRequests(), 1, "duplicate start must not create another socket");
    assert.equal(harness.mediaRequests(), 1, "duplicate start must not open another microphone stream");

    harness.controller.pause();
    assert.equal(harness.controller.currentStatus, "paused");
    assert.equal(harness.track.enabled, false, "pause must mute the microphone track");
    harness.controller.resume();
    assert.equal(harness.track.enabled, true);

    harness.worklet.emitPcm(new Float32Array(4_800).fill(0.25));
    await waitFor(() => harness.deepgramSockets[0]?.audioChunks.length === 1, "PCM was not forwarded to the speech service");
    const transcript = await harness.controller.stop();
    assert.equal(transcript, "simulated spoken answer");
    assert.equal(harness.controller.currentStatus, "idle");
    assert.equal(harness.track.stopCount, 1, "stop must release the microphone exactly once");
    assert.equal(harness.context.closed, true, "stop must close the audio context");
    assert.equal(harness.transcripts.at(-1).text, transcript);
  } finally {
    await closeHarness(harness);
  }
});

test("permission denial is reported and a canceled late permission grant immediately releases its stream", async () => {
  const denied = await createHarness({ getUserMedia: async () => { throw Object.assign(new Error("denied"), { name: "NotAllowedError" }); } });
  try {
    denied.controller.start();
    await waitFor(() => denied.controller.currentStatus === "error", `permission denial did not reach error state (${denied.statuses.join(" -> ")}; ${denied.errors.at(-1) || "no error"})`);
    assert.match(denied.errors.at(-1), /access was denied/i);
    assert.equal(denied.track.stopCount, 0, "no stream exists when permission is denied");
  } finally {
    await closeHarness(denied);
  }

  let grant;
  const late = await createHarness({ getUserMedia: () => new Promise((resolveGrant) => { grant = resolveGrant; }) });
  try {
    late.controller.start();
    await waitFor(() => late.controller.currentStatus === "requesting-permission", "permission request did not start");
    await late.controller.stop();
    grant(late.stream ?? new FakeStream(late.track));
    await waitFor(() => late.track.stopCount === 1, "late permission grant left its microphone track active");
    assert.equal(late.controller.currentStatus, "idle");
    assert.equal(late.context.closed, true, "the click-activated audio context must close when permission is canceled");
  } finally {
    await closeHarness(late);
  }
});

test("unexpected speech socket closure stops capture and preserves the already recognized text", async () => {
  const harness = await createHarness();
  try {
    harness.controller.start();
    await waitFor(() => harness.controller.currentStatus === "recording", `capture did not start (${harness.statuses.join(" -> ")}; ${harness.errors.at(-1) || "no error"})`);
    harness.deepgramSockets[0].emit("message", Buffer.from(JSON.stringify({
      is_final: true,
      channel: { alternatives: [{ transcript: "recognized before interruption" }] },
    })));
    await waitFor(() => harness.controller.transcript.includes("recognized before interruption"), "test transcript was not received");
    harness.deepgramSockets[0].readyState = WebSocket.CLOSED;
    harness.deepgramSockets[0].emit("close", 1006, Buffer.alloc(0));
    await waitFor(() => harness.controller.currentStatus === "error", "unexpected close did not surface as an error");
    assert.equal(harness.track.stopCount, 1, "unexpected closure must stop the microphone");
    assert.equal(harness.context.closed, true, "unexpected closure must close AudioContext");
    assert.match(harness.controller.transcript, /recognized before interruption/);
    assert.match(harness.errors.at(-1), /disconnected/i);
  } finally {
    await closeHarness(harness);
  }
});
 
