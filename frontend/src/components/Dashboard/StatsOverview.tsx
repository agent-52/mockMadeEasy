import { BarChart2, CheckCircle, HelpCircle, Target } from "lucide-react";
import "../../dashboard.css"

export function StatsOverview({statsOverview}:any) {
  const interviewsCompleted = Number(statsOverview?.interviewsCompleted) || 0;
  const primaryFocus = statsOverview?.primaryFocus;
  const clarityScore = Number.isFinite(statsOverview?.avgClarityScore) ? Number(statsOverview.avgClarityScore) : null;
  const weakArea = typeof statsOverview?.weakArea === "string"
    ? statsOverview.weakArea
    : statsOverview?.weakArea?.topic;
  const stats = [
    { label: "Interviews completed", value: String(interviewsCompleted), detail: interviewsCompleted ? "Sessions completed" : "Your first session starts your progress", icon:<CheckCircle /> },
    { label: "Primary focus", value: primaryFocus || "Not set", detail: primaryFocus ? "Most practiced area" : "Practice to find your focus", icon:<Target /> },
    { label: "Avg clarity score", value: clarityScore === null ? "Not available" : `${(clarityScore / 10).toFixed(1)} / 10`, detail: clarityScore === null ? "Available after your first interview" : "Average across recent interviews", icon:<BarChart2 /> },
    { label: "Weak area", value: weakArea || "No insights yet", detail: weakArea ? "Recommended area to practice" : "Complete an interview to see insights", icon:<HelpCircle /> }
  ];

  return (
    <section className="stats-grid">
      {stats.map((stat, i) => (
        <StatCard key={i} {...stat} />
      ))}
    </section>
  );
}
export function StatCard({ label, value, detail, icon }:{label:string, value:string, detail:string, icon:any}) {
  return (
    <div className="stat-card">
      <div className="stat-card__heading">
        <div className="feature-icon" aria-hidden="true">{icon}</div>
        <div className="stat-label">{label}</div>
      </div>
      <div className="stat-value">{value}</div>
      <p className="stat-card__detail">{detail}</p>
    </div>
  );
}
