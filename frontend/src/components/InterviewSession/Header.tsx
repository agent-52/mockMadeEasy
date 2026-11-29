import { useEffect, useState } from "react";
import { interviewStore } from "../../store/interview.store";

export const InterviewHeader: React.FC<{
  interviewType: string;
  stackLabel: string;
  difficulty: string;
  interviewId: number;
  onExit: () => void;
  isHidden: boolean;
  onToggleHidden: () => void;
}> = ({ interviewType, stackLabel, difficulty, interviewId, onExit, isHidden, onToggleHidden }) => {
  const answeredCount = interviewStore((s: any) => s.answeredCount);
  const totalCount = interviewStore((s: any) => s.totalQuestions);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    const started = Date.now();
    const timer = window.setInterval(() => setElapsedSeconds(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => window.clearInterval(timer);
  }, [interviewId]);

  const time = `${String(Math.floor(elapsedSeconds / 60)).padStart(2, "0")}:${String(elapsedSeconds % 60).padStart(2, "0")}`;
  return <header className="session-topbar">
    <div className="session-topbar__brand"><span><img src="/images/logo.png" alt="" /></span><strong>MockMadeEasy</strong><small>LIVE SESSION</small></div>
    <div className="session-topbar__context">{interviewType} · {stackLabel} <span>{difficulty}</span> <span>Question {Math.min(answeredCount + 1, totalCount || 1)} of {totalCount || "—"}</span> <span>Elapsed {time}</span></div>
    <div className="session-topbar__actions"><button type="button" onClick={onToggleHidden}>{isHidden ? "SHOW" : "HIDE"}</button><button type="button" onClick={onExit}>EXIT</button></div>
  </header>;
};
