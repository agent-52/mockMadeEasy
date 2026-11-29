import { useState } from "react";
import { interviewStore } from "../../store/interview.store";

export const ActionBar: React.FC<{
  onSkip: () => void;
  onSaveDraft: () => void;
  onNext: () => void;
  canNext: boolean;
  busy: boolean;
}> = ({ onSkip, onSaveDraft, onNext, canNext, busy }) => {
  const answeredCount = interviewStore((s: any) => s.answeredCount);
  const totalCount = interviewStore((s: any) => s.totalQuestions);
  const [saved, setSaved] = useState(false);
  return <footer className="session-actionbar">
    <div className="session-actionbar__left"><button type="button" className="session-button" onClick={onSkip} disabled={busy}>Skip Question</button><button type="button" className="session-button" onClick={() => { onSaveDraft(); setSaved(true); }} disabled={busy}>Save Draft</button>{saved && <span role="status">Draft kept in this session</span>}</div>
    <div className="session-actionbar__progress"><span>INTERVIEW PROGRESS</span><strong>{answeredCount} / {totalCount || "—"} answered</strong><div><i style={{ width: `${totalCount ? Math.min(100, answeredCount / totalCount * 100) : 0}%` }} /></div></div>
    <button type="button" className="session-button session-button--next" onClick={onNext} disabled={!canNext || busy} aria-busy={busy}>{busy && <span className="loading-spinner" aria-hidden="true" />}{busy ? "Submitting…" : "Next Question →"}</button>
  </footer>;
};
