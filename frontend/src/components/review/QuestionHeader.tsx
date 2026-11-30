import { formatReviewScore } from "./reviewScore";

export const QuestionHeader = ({ question, index, total }: { question: any; index: number; total: number }) => (
  <div className="card dark-card pad5">
    <div className="flex alignC justifyB">
      <div><span className={`badge ${question.difficulty}`}>{question.difficulty}</span>{question.topics?.map((topic: string) => <span key={topic} className="badge topic">{topic}</span>)}</div>
      <div className={`status ${question.skipped ? "" : question.isCorrect === true || question.passed === true ? "correct" : question.isCorrect === false || question.passed === false ? "needs" : ""}`}>{question.skipped ? "Skipped" : question.isCorrect === true || question.passed === true ? "Correct" : question.isCorrect === false || question.passed === false ? "Needs Improvement" : "Evaluation unavailable"}</div>
    </div>
    <h2 className="question-title">{question.title}</h2>
    {question.description && <p>{question.description}</p>}
    <div className="flex alignC gap4"><span>Question {index + 1} of {total}</span><span>{question.timeTaken ?? 0}s</span>{question.score != null && <span>Score: {formatReviewScore(question.score)}/10</span>}</div>
  </div>
);
