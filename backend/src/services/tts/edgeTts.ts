import { EdgeTTS } from "node-edge-tts"
import { openai } from "./ttsClient"

// Avoid repeatedly calling a known exhausted fallback account for every question.
let openAiQuotaExhausted = false

export async function generateTtsBuffer(text: string) {
  try {
    const tts = new EdgeTTS({
      voice: "en-US-GuyNeural",
      lang: "en-US",
      outputFormat: "audio-24khz-48kbitrate-mono-mp3",
      timeout: 45_000,
    })
    const chunks: Buffer[] = []
    for await (const chunk of tts.streamAudio(text)) {
      if (Buffer.isBuffer(chunk)) chunks.push(chunk)
    }
    const edgeAudio = Buffer.concat(chunks)
    if (edgeAudio.length > 0) return edgeAudio
    throw new Error("Edge TTS returned an empty audio stream.")
  } catch (error) {
    const edgeMessage = error instanceof Error ? error.message : String(error)
    console.error("Edge TTS synthesis failed; trying configured fallback.", edgeMessage)
  }

  if (openAiQuotaExhausted) return null

  try {
    const response = await openai.audio.speech.create({
      model: "tts-1",
      voice: "alloy",
      input: text,
      response_format: "mp3",
    })
    const fallbackAudio = Buffer.from(await response.arrayBuffer())
    return fallbackAudio.length > 0 ? fallbackAudio : null
  } catch (error) {
    const providerError = error as { status?: number; code?: string; message?: string }
    if (providerError.status === 429 || providerError.code === "credit_balance_exhausted") {
      openAiQuotaExhausted = true
    }
    console.error("Fallback TTS provider failed.", {
      status: providerError.status,
      code: providerError.code,
      message: providerError.message,
    })
    return null
  }
}
