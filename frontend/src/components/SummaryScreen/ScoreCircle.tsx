export const ScoreCircle = ({ score, available = true }: { score: number; available?: boolean }) => {
  const safeScore = Number.isFinite(score) ? Math.max(0, Math.min(100, score)) : 0;
  return (
    <div
      className={`scoreCircle flex alignC justifyC${available ? "" : " is-unavailable"}`}
      style={{
        background: `conic-gradient(#d5d5d5 ${available ? safeScore : 0}%, #2e2e2e 0%)`,
      }}
    >
      <span className="fXL w600">{available ? `${safeScore.toFixed(0)}%` : "—"}</span>
    </div>
  );
};
