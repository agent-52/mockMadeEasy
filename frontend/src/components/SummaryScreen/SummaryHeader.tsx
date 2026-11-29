import { useNavigate, useParams } from "react-router";

export const SummaryHeader = ({ data }: any) => {
  const navigate = useNavigate();
  const { id } = useParams();
  return <header className="summary-card summary-header">
    <div>
      <span className="summary-kicker">INTERVIEW REPORT</span>
      <h1>{data.roleType || "Interview"}</h1>
      <h2>{Array.isArray(data.subjects) ? data.subjects.join(", ") : data.subjects || "Practice session"}</h2>
      <p className="summary-meta">{data.date ? new Date(data.date).toLocaleDateString() : "Date unavailable"}<span/>{Math.round(data.duration || 0)} min<span/>{data.difficulty || "Difficulty not set"}</p>
    </div>
    <div className="summary-header-actions">
      <button className="summary-button summary-button--outline" onClick={() => navigate(`/interview/${id}/review`)}>Review answers</button>
      <button className="summary-button summary-button--light" onClick={() => navigate("/interview/setup")}>Start new</button>
    </div>
  </header>;
};
