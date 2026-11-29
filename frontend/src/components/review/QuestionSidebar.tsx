import { Check, Circle, X } from "lucide-react";

export const QuestionSidebar = ({ questions, selectedId, onSelect }: {
  questions: any[];
  selectedId: number;
  onSelect: (id: number) => void;
}) => (
  <div className="review-question-list">
    {questions.map((question, index) => {
      const correct = question.isCorrect === true || question.passed === true;
      const status = question.skipped ? "Skipped" : correct ? "Correct" : "Needs Improvement";
      return <button key={question.interviewQuestionId} type="button" className={`review-question-item ${question.interviewQuestionId === selectedId ? "is-selected" : ""}`} onClick={() => onSelect(question.interviewQuestionId)}>
        <span className="review-question-item__number">{question.order ?? question.index ?? index + 1}</span>
        <span className="review-question-item__body"><strong>{question.title}</strong><span>{question.topics?.[0] || question.category || "Interview question"}</span><em className={question.skipped ? "is-skipped" : correct ? "is-correct" : "is-needs"}>{question.skipped ? <Circle size={13} /> : correct ? <Check size={13} /> : <X size={13} />}{status}</em><small>{question.score != null ? `${Number(question.score).toFixed(1)} / 10` : "—"}<i />{question.timeTaken != null ? `${Math.floor(Number(question.timeTaken) / 60)}m ${String(Number(question.timeTaken) % 60).padStart(2, "0")}s` : "—"}</small></span>
      </button>;
    })}
  </div>
);
