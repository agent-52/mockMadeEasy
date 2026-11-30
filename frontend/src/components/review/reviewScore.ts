/** Interview evaluations store overallScore on a 0–100 scale; review UI uses 0–10. */
export function reviewScoreOutOfTen(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const score = Number(value);
  if (!Number.isFinite(score)) return null;
  return Math.max(0, Math.min(100, score)) / 10;
}

export function formatReviewScore(value: unknown): string {
  const score = reviewScoreOutOfTen(value);
  return score === null ? "—" : score.toFixed(1);
}
