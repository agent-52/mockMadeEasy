export const IdealAnswerCard = ({ question }: { question: any }) => (
  <div className="card dark-card pad5">
    <h3>Ideal Answer</h3>
    <div className="answer-box">{question.idealAnswer || "An ideal answer is not available for this question yet."}</div>
  </div>
);
