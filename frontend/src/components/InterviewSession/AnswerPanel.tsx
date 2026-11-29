import { useState, useRef, useEffect, useLayoutEffect, forwardRef, useImperativeHandle } from "react";
import { Button, ButtonWithImage } from "../Button";
import { Mic, Pause, Play, StopCircle } from "lucide-react";
import { interviewStore } from "../../store/interview.store";
import { SpeechCaptureController, type SpeechCaptureStatus } from "./speechCaptureController";

export type TheoryPanelRef = { stopRecording: () => Promise<string> };

export const TheoryAnswerPanel = forwardRef<TheoryPanelRef, {
  answerDraft: any;
  setAnswerDraft: (value: any) => void;
  handleSubmitAnswer: (draftOverride?: any) => void;
  question: any;
}>(({ answerDraft, setAnswerDraft, handleSubmitAnswer, question }, ref) => {
  const [recordingStatus, setRecordingStatus] = useState<SpeechCaptureStatus>("idle");
  const [speechError, setSpeechError] = useState("");
  const [finalTranscript, setFinalTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const controllerRef = useRef<SpeechCaptureController | null>(null);

  const isSubmittingAnswer = interviewStore((s: any) => s.isSubmittingAnswer);
  const isEvaluatingPhase = interviewStore((s: any) => s.isEvaluatingPhase);
  const isEvaluatingCode = interviewStore((s: any) => s.isEvaluatingCode);
  // Keep the speech socket pointed at the API server when running the Vite
  // frontend locally, matching apiClient's default backend origin.
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";
  const busy = isSubmittingAnswer || isEvaluatingCode || isEvaluatingPhase;
  const active = ["connecting", "requesting-permission", "recording", "paused", "stopping"].includes(recordingStatus);
  const waiting = recordingStatus === "connecting" || recordingStatus === "requesting-permission";

  useLayoutEffect(() => {
    const base = new URL(apiBaseUrl, window.location.origin);
    base.protocol = base.protocol === "https:" ? "wss:" : "ws:";
    const controller = new SpeechCaptureController(`${base.protocol}//${base.host}`, {
      onStatus: setRecordingStatus,
      onError: setSpeechError,
      onTranscript: (snapshot) => {
        setFinalTranscript(snapshot.finalTranscript);
        setInterimTranscript(snapshot.interimTranscript);
        if (snapshot.text) setAnswerDraft({ response: snapshot.text, skipped: false });
      },
    });
    controllerRef.current = controller;
    return () => {
      controller.dispose();
      if (controllerRef.current === controller) controllerRef.current = null;
    };
  }, [apiBaseUrl, setAnswerDraft]);

  useEffect(() => {
    controllerRef.current?.reset();
    setSpeechError("");
    setFinalTranscript("");
    setInterimTranscript("");
    setAnswerDraft({ response: "", skipped: false });
  }, [question, setAnswerDraft]);

  useImperativeHandle(ref, () => ({
    stopRecording: async () => {
      const transcript = await controllerRef.current!.stop();
      if (transcript) setAnswerDraft({ response: transcript, skipped: false });
      else if (!speechError) setSpeechError("No speech was detected. Type your answer or try speaking again.");
      return transcript;
    },
  }), [setAnswerDraft, speechError]);

  const startRecording = () => {
    if (busy) return;
    setSpeechError("");
    controllerRef.current?.start();
  };

  const stopRecording = () => {
    void controllerRef.current?.stop().then((transcript) => {
      if (transcript) setAnswerDraft({ response: transcript, skipped: false });
      else if (!speechError) setSpeechError("No speech was detected. Type your answer or try speaking again.");
    });
  };

  return (
    <div className="answer-panel padX4 flexC gap4">
      <h2 className="fM">Your Response</h2>
      <div className="flexC gap2">
        {recordingStatus === "recording" ? (
          <div className="flex gap2">
            <ButtonWithImage text="Pause" className="btn-secondary flex gap1 alignC justifyC fullWidth" paddingX={6} paddingY={5} icon={<Pause />} onClickFn={() => controllerRef.current?.pause()} disabled={busy} />
            <ButtonWithImage text="Stop Speaking" className="btn-secondary flex gap1 alignC justifyC fullWidth recorder" paddingX={6} paddingY={5} icon={<StopCircle />} onClickFn={stopRecording} disabled={busy} />
          </div>
        ) : recordingStatus === "paused" ? (
          <div className="flex gap2">
            <ButtonWithImage text="Resume" className="btn-primary flex gap1 alignC justifyC fullWidth" paddingX={6} paddingY={5} icon={<Play />} onClickFn={() => controllerRef.current?.resume()} disabled={busy} />
            <ButtonWithImage text="Stop Speaking" className="btn-secondary flex gap1 alignC justifyC fullWidth recorder" paddingX={6} paddingY={5} icon={<StopCircle />} onClickFn={stopRecording} disabled={busy} />
          </div>
        ) : waiting ? (
          <div className="flex alignC gap2">
            <p className="recording-status" role="status"><span className="loading-spinner" aria-hidden="true" />{recordingStatus === "connecting" ? "Connecting to transcription…" : "Allow microphone access in your browser to begin recording…"}</p>
            <Button text="Cancel" className="btn-secondary" paddingX={6} paddingY={5} onClickFn={stopRecording} disabled={false} />
          </div>
        ) : recordingStatus === "stopping" ? (
          <p role="status">Finalizing transcription…</p>
        ) : (
          <ButtonWithImage text={recordingStatus === "error" ? "Try Speaking Again" : "Start Speaking"} className="btn-primary flex gap1 alignC justifyC fullWidth" paddingX={6} paddingY={5} icon={<Mic />} onClickFn={startRecording} disabled={busy} />
        )}
      </div>
      {recordingStatus === "recording" && <p className="recording-live" role="status"><span />Recording and transcribing your answer</p>}
      {recordingStatus === "paused" && <p role="status">Recording paused. Your microphone is muted.</p>}
      {recordingStatus === "stopping" && <p role="status">Waiting for the transcription service to finish…</p>}
      {speechError && <p role="alert" className="colorH">{speechError}</p>}
      <textarea
        value={recordingStatus === "recording" || recordingStatus === "paused" || recordingStatus === "stopping" ? finalTranscript + interimTranscript : finalTranscript}
        onChange={(event) => {
          const value = event.target.value;
          if (!active && !busy) {
            controllerRef.current?.replaceTranscript(value);
            setFinalTranscript(value);
            setSpeechError("");
            setAnswerDraft({ response: value, skipped: false });
          }
        }}
        placeholder="Your answer transcript will appear here..."
        className="pad4 fS shadow"
      />
      <div className="flex alignC justifyE gap3">
        <Button text="Submit answer" paddingX={16} paddingY={10} onClickFn={() => handleSubmitAnswer()} className="btn-primary" disabled={!answerDraft?.response?.trim() || active || busy} loading={isSubmittingAnswer} />
        <Button text="Skip" className="btn-secondary" paddingX={16} paddingY={10} onClickFn={() => handleSubmitAnswer({ response: "", skipped: true })} disabled={active || busy} />
      </div>
    </div>
  );
});
