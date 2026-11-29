export const UserResponseCard = ({ question }: { question: any }) => (
  <div className="card dark-card pad5">
    <div className="flex justifyB alignC"><h3>Your Response</h3><div className="meta">{question.userAnswer?.response?.trim().split(/\s+/).filter(Boolean).length || 0} words</div></div>
    <div className="answer-box">{question.skipped ? "You skipped this question." : question.userAnswer?.response || "No response was recorded."}</div>
  </div>
);
