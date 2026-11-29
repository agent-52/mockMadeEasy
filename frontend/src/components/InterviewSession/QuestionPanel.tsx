import { useCallback, useEffect, useRef, useState } from "react";
import type { Question } from "../../common/types";
import { Bot, Volume1 } from "lucide-react";
import { ButtonWithImage } from "../Button";
import { interviewStore } from "../../store/interview.store";

export const QuestionPanel: React.FC<{
  question: Question;
  interviewCompleted: boolean;
  answerDraft: any;
  setAnswerDraft: any;
}> = ({ question, interviewCompleted }) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [playbackError, setPlaybackError] = useState("");
  const currentQuestionAudioUrl = interviewStore((s: any) => s.currentQuestionAudioUrl);
  const transition = interviewStore((s: any) => s.transition);
  const answeredCount = interviewStore((s: any) => s.answeredCount);
  const isQuestionAudioLoading = interviewStore((s: any) => s.isQuestionAudioLoading);
  const voiceEnabled = interviewStore((s: any) => s.voiceEnabled);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const playbackRunRef = useRef(0);
  const playedKeyRef = useRef("");
  const questionMeta = question as any;
  const constraints = Array.isArray(questionMeta.constraints)
    ? questionMeta.constraints
    : typeof questionMeta.constraints === "string" ? questionMeta.constraints.split("\n").filter(Boolean) : [];


  const stopPlayback = useCallback(() => {
    playbackRunRef.current += 1;
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    utteranceRef.current = null;
    setIsSpeaking(false);
  }, []);

  const speakQuestionText = useCallback(() => {
    if (isQuestionAudioLoading || !("speechSynthesis" in window)) {
      setPlaybackError("Question audio is unavailable in this browser. Read the question below or check your audio settings.");
      return;
    }
    stopPlayback();
    setPlaybackError("");
    const utterance = new SpeechSynthesisUtterance([question.title, question.description].filter(Boolean).join(". "));
    utterance.lang = "en-US";
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => { utteranceRef.current = null; setIsSpeaking(false); };
    utterance.onerror = () => { utteranceRef.current = null; setIsSpeaking(false); setPlaybackError("The browser could not speak the question. Check its audio output and try again."); };
    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [isQuestionAudioLoading, question.description, question.title, stopPlayback]);

  const playSingle = useCallback((url: string, run: number) => {
    const audio = audioRef.current;
    if (!audio || !url || run !== playbackRunRef.current) return Promise.resolve(false);

    return new Promise<boolean>((resolve) => {
      let settled = false;
      let timeout = 0;
      const cleanup = () => {
        window.clearTimeout(timeout);
        audio.removeEventListener("ended", onFinished);
        audio.removeEventListener("error", onError);
        audio.removeEventListener("abort", onError);
      };
      const onFinished = () => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(true);
      };
      const onError = () => {
        if (settled) return;
        settled = true;
        cleanup();
        setPlaybackError("Could not play the interview audio. Using browser speech if available.");
        resolve(false);
      };
      timeout = window.setTimeout(onFinished, 120000);
      audio.addEventListener("ended", onFinished, { once: true });
      audio.addEventListener("error", onError, { once: true });
      audio.addEventListener("abort", onError, { once: true });
      audio.src = url;
      audio.load();
      void audio.play().catch(() => onError());
    });
  }, []);

  const startPlayback = useCallback(async () => {
    if (isQuestionAudioLoading) return;
    if (!currentQuestionAudioUrl) {
      speakQuestionText();
      return;
    }
    stopPlayback();
    setPlaybackError("");
    const run = playbackRunRef.current;
    setIsSpeaking(true);
    if (transition?.audioUrl) await playSingle(transition.audioUrl, run);
    if (run === playbackRunRef.current && currentQuestionAudioUrl) {
      const played = await playSingle(currentQuestionAudioUrl, run);
      if (!played && run === playbackRunRef.current) speakQuestionText();
    }
    if (run === playbackRunRef.current) setIsSpeaking(false);
  }, [currentQuestionAudioUrl, isQuestionAudioLoading, playSingle, speakQuestionText, stopPlayback, transition?.audioUrl]);

  useEffect(() => {
    if (!voiceEnabled || isQuestionAudioLoading) return;
    const key = currentQuestionAudioUrl
      ? `${transition?.audioUrl || ""}|${currentQuestionAudioUrl}`
      : `browser-speech:${questionMeta.interviewQuestionId ?? question.title}`;
    if (playedKeyRef.current === key) return;
    playedKeyRef.current = key;
    void startPlayback();
    return () => {
      stopPlayback();
      playedKeyRef.current = "";
    };
  }, [currentQuestionAudioUrl, transition?.audioUrl, isQuestionAudioLoading, questionMeta.interviewQuestionId, question.title, startPlayback, stopPlayback, voiceEnabled]);

  return (
    <div className="question-panel">
      <audio ref={audioRef} preload="auto" />
      <section className="session-ai-card"><div className="session-ai-card__grid"><span className="session-ai-card__avatar"><Bot size={42} strokeWidth={1.4} /></span><strong>AI Interviewer</strong><small>MockMadeEasy · adaptive voice</small><span className="session-ai-card__online"><i />ONLINE</span></div><div className="session-ai-card__signals"><span><Volume1 size={15} />VOICE</span><span>✦<br />ADAPTIVE</span><span>⌁<br />LIVE EVAL</span></div></section>
      <section className="session-info-card"><p>INTERVIEW INFO</p><dl><div><dt>ROLE</dt><dd>{questionMeta.role || "Technical Interview"}</dd></div><div><dt>DIFFICULTY</dt><dd>{question.difficulty || "As selected"}</dd></div><div><dt>PHASE</dt><dd>{questionMeta.phase || questionMeta.category || question.type || "Interview"}</dd></div><div><dt>QUESTION</dt><dd>{answeredCount + 1}</dd></div></dl></section>
      <section className="session-question-card"><div className="session-question-card__top"><span>QUESTION {answeredCount + 1}</span><span>{questionMeta.category || question.type || "TECHNICAL"}</span></div><h2>{question.title}</h2><p>{question.description}</p>{constraints.length > 0 && <div className="session-constraints"><strong>CONSTRAINTS</strong><ul>{constraints.map((constraint: string, index: number) => <li key={`${index}-${constraint}`}>{constraint}</li>)}</ul></div>}<div className="session-question-card__meta"><span>{question.difficulty || "Think it through"}</span><span>{interviewCompleted ? "FINAL QUESTION" : voiceEnabled ? "VOICE ENABLED" : "VOICE DISABLED"}</span></div></section>
      <section className="session-voice-controls"><p>VOICE CONTROLS</p><div><ButtonWithImage className="session-button" text={isSpeaking ? "Speaking…" : currentQuestionAudioUrl ? "Relisten" : "Read aloud"} onClickFn={() => void startPlayback()} paddingX={12} paddingY={9} icon={<Volume1 size={16} />} disabled={isSpeaking || isQuestionAudioLoading} /></div>{isQuestionAudioLoading ? <span role="status"><i className="loading-spinner" /> Preparing question audio…</span> : !currentQuestionAudioUrl ? <span role="status">Question audio is unavailable from the server. Browser speech is ready.</span> : null}{playbackError && <span role="status">{playbackError}</span>}</section>
    </div>
  );
};
