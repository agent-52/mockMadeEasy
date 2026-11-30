import { ScoreCircle } from "./ScoreCircle";

export const OverallPerformance = ({ data }: any) => {
  return (
    <section className="summary-card flexC gap4">
      <div className="summary-section-title"><div><span className="summary-kicker">SESSION RESULTS</span><h2>Overall performance</h2></div></div>

      <div className="summary-performance-body">
        <ScoreCircle score={data.accuracy} available={data.accuracyAvailable !== false} />

        <div className="summary-metrics">
          <Metric label="Total questions" value={data.totalQuestions ?? 0} />
          <Metric label="Correct" value={data.correct ?? 0} />
          <Metric label="Incorrect" value={data.incorrect ?? 0} />
          <Metric label="Average time" value={`${Math.round(data.avgTime || 0)} sec`} />
          <Metric label="Change from last session" value={data.improvementFromLastSession ?? "First session"} />
        </div>
      </div>
    </section>
  );
};

const Metric = ({ label, value }: any) => (
  <div className="summary-metric">
    <span className="fXS color2">{label}</span>
    <span className="fM">{value}</span>
  </div>
);



