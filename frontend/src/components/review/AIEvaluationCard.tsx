export const AIEvaluationCard = ({ evaluation }: { evaluation: any }) => (
  <div className="card dark-card pad5">
    <h3>AI Evaluation</h3>
    {!evaluation || (!evaluation.feedback && evaluation.clarity == null && evaluation.conceptDepth == null && evaluation.logicalThinking == null) ? <p>AI evaluation is not available for this response yet.</p> : <>
      {[["Concept Depth", evaluation.conceptDepth], ["Communication Clarity", evaluation.clarity], ["Logical Thinking", evaluation.logicalThinking], ["Confidence", evaluation.confidence]].filter(([, score]) => score != null).map(([label, score]) => <div className="evaluation-item" key={String(label)}><div className="flex justifyB"><span>{label}</span><span>{score}/10</span></div></div>)}
      {evaluation.feedback && <p>{evaluation.feedback}</p>}
    </>}
  </div>
);
