export const GapAnalysisCard = ({ question }: { question: any }) => (
  <div className="card dark-card pad5">
    <h3>Gap Analysis</h3>
    <div className="answer-box">{question.gapAnalysis || question.aiEvaluation?.areasToImprove?.join("\n") || "No gap analysis is available for this answer yet."}</div>
    {question.aiEvaluation?.strengths?.length > 0 && <div className="padY2"><h4>Strengths</h4><ul>{question.aiEvaluation.strengths.map((item: string, index: number) => <li key={index}>{item}</li>)}</ul></div>}
  </div>
);
