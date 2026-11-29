import WebSocket from "ws";
import type { WebSocket as WebSocketType } from "ws";
import type { IncomingMessage, Server } from "http";
import jwt from "jsonwebtoken";
import { DEEPGRAM_KEY, JWT_SECRET } from "../../config/env";

const allowedOrigins = new Set([
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://mock-made-easy.vercel.app",
  ...(process.env.FRONTEND_URL ? [new URL(process.env.FRONTEND_URL).origin] : []),
]);

function isAllowedOrigin(origin: string | undefined) {
  if (!origin) return false;
  if (allowedOrigins.has(origin)) return true;
  try {
    const parsed = new URL(origin);
    return parsed.protocol === "http:" && (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1");
  } catch {
    return false;
  }
}

function getCookieValue(cookieHeader: string | undefined, name: string) {
  return cookieHeader?.split(";").map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(`${name}=`))?.slice(name.length + 1);
}

function isAuthorized(request: IncomingMessage) {
  const origin = request.headers.origin;
  if (!isAllowedOrigin(origin)) return false;
  const token = getCookieValue(request.headers.cookie, "token");
  if (!token) return false;
  try {
    const decoded = jwt.verify(decodeURIComponent(token), JWT_SECRET);
    return typeof decoded === "object" && decoded !== null && "id" in decoded;
  } catch {
    return false;
  }
}

type SpeechServerOptions = {
  createDeepgramSocket?: () => WebSocketType;
  connectionTimeoutMs?: number;
};

export function setupWebSocket(server: Server, options: SpeechServerOptions = {}) {
  const wss = new WebSocket.Server({
    server,
    verifyClient: (info, done) => done(isAuthorized(info.req), 401, "Unauthorized"),
  });

  wss.on("connection", (clientSocket: WebSocketType) => {
    const deepgramSocket = options.createDeepgramSocket?.() ?? new WebSocket(
      "wss://api.deepgram.com/v1/listen?model=nova-2&encoding=linear16&sample_rate=48000&channels=1&interim_results=true&punctuate=true&language=en",
      { headers: { Authorization: `Token ${DEEPGRAM_KEY}` } },
    );
    let stopRequested = false;
    let connectionTimer: ReturnType<typeof setTimeout> | null = setTimeout(() => {
      if (clientSocket.readyState === WebSocket.OPEN) {
        clientSocket.send(JSON.stringify({ type: "error", message: "Speech transcription service timed out while connecting." }));
        clientSocket.close();
      }
      if (deepgramSocket.readyState === WebSocket.CONNECTING || deepgramSocket.readyState === WebSocket.OPEN) {
        deepgramSocket.close();
      }
    }, options.connectionTimeoutMs ?? 12_000);

    const clearConnectionTimer = () => {
      if (connectionTimer) clearTimeout(connectionTimer);
      connectionTimer = null;
    };

    deepgramSocket.on("open", () => {
      clearConnectionTimer();
      if (clientSocket.readyState === WebSocket.OPEN) {
        clientSocket.send(JSON.stringify({ type: "ready" }));
      }
    });

    deepgramSocket.on("message", (data) => {
      try {
        const parsed = JSON.parse(data.toString());
        const transcript = parsed.channel?.alternatives?.[0]?.transcript;
        if (transcript?.trim() && clientSocket.readyState === WebSocket.OPEN) {
          clientSocket.send(JSON.stringify({ type: "transcript", transcript, isFinal: parsed.is_final }));
        }
      } catch (error) {
        console.error("Invalid Deepgram message", error);
      }
    });

    deepgramSocket.on("error", (error) => {
      clearConnectionTimer();
      console.error("Deepgram WebSocket error", error);
      if (clientSocket.readyState === WebSocket.OPEN) {
        clientSocket.send(JSON.stringify({ type: "error", message: "Speech transcription service failed." }));
        clientSocket.close();
      }
      if (deepgramSocket.readyState === WebSocket.OPEN || deepgramSocket.readyState === WebSocket.CONNECTING) deepgramSocket.close();
    });

    deepgramSocket.on("close", () => {
      clearConnectionTimer();
      if (clientSocket.readyState === WebSocket.OPEN) {
        if (stopRequested) clientSocket.send(JSON.stringify({ type: "flushed" }));
        else clientSocket.send(JSON.stringify({ type: "error", message: "Speech transcription service disconnected." }));
        clientSocket.close();
      }
    });

    clientSocket.on("message", (message, isBinary) => {
      if (!isBinary) {
        try {
          const control = JSON.parse(message.toString());
          if (control.type === "stop" && !stopRequested && deepgramSocket.readyState === WebSocket.OPEN) {
            stopRequested = true;
            deepgramSocket.send(JSON.stringify({ type: "CloseStream" }));
          }
        } catch {
          // Ignore unknown text control messages.
        }
        return;
      }
      if (deepgramSocket.readyState === WebSocket.OPEN) deepgramSocket.send(message);
    });

    clientSocket.on("close", () => {
      clearConnectionTimer();
      if (deepgramSocket.readyState === WebSocket.OPEN) {
        deepgramSocket.send(JSON.stringify({ type: "CloseStream" }));
        deepgramSocket.close();
      } else if (deepgramSocket.readyState === WebSocket.CONNECTING) {
        deepgramSocket.close();
      }
    });
  });
  return wss;
}
