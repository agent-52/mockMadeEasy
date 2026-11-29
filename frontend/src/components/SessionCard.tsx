import { Calendar, Clock } from "lucide-react";
import { useNavigate } from "react-router";
import { Button } from "./Button";

export interface PastSession {
  interviewId: number;
  roleType: string;
  subjects: string[];
  difficulty: string;
  topics: string[];
  score: number;
  outcome: "strong" | "moderate" | "weak";
  totalQuestions: number;
  totalAttempted: number;
  totalCorrect: number;
  durationMinutes: number | null;
  daysAgo: number;
  status: string;
  createdAt: string;
  actions: { canViewSummary: boolean; canReviewAnswer: boolean; canRetake: boolean };
}

export const SessionCard = ({ session }: { session: PastSession }) => {
  const navigate = useNavigate();
  const date = new Date(session.createdAt).toLocaleDateString();
  const performance = session.outcome[0].toUpperCase() + session.outcome.slice(1);
  return <div className="bg2 bR6 borderM pad4 flex justifyB">
    <div className="flexC gap2">
      <div className="flexC"><h3 className="fM">{session.roleType} Developer</h3><div className="color2">{session.subjects.join(", ")}</div></div>
      <div className="flexWrap gap2">
        <span className={`padX1 flex alignC justifyC textC bR6 fXS ${session.difficulty.toLowerCase()}`}>{session.difficulty}</span>
        <span className="padX1 flex alignC justifyC textC bR6 fXS">{session.status}</span>
      </div>
      <div className="flexWrap gap2">{session.topics.slice(0, 3).map((topic) => <span key={topic} className="bg3 padX2 padY0 borderM flex alignC justifyC textC bR6 fS">{topic}</span>)}</div>
      <div className="color2 fS flex gap3">
        <span className="flex gap1 alignC"><Calendar size={16} /><span>{date}</span></span>
        <span className="flex gap1 alignC"><Clock size={16} /><span>{session.durationMinutes == null ? "—" : `${Math.round(session.durationMinutes)} min`}</span></span>
      </div>
    </div>
    <div className="flex gap4">
      <div className="flexC alignC gap2 marks padX4"><div className="fXL">{Math.round(session.score)}%</div><span className={session.outcome === "strong" ? "colorE" : session.outcome === "moderate" ? "colorM" : "colorH"}>{performance}</span></div>
      <div className="flexC gap2">
        <Button text="View Summary" className="btn-primary" paddingX={16} paddingY={8} disabled={!session.actions.canViewSummary} onClickFn={() => navigate(`/interview/${session.interviewId}/summary`)} />
        <Button text="Review Answers" className="btn-secondary" paddingX={16} paddingY={8} disabled={!session.actions.canReviewAnswer} onClickFn={() => navigate(`/interview/${session.interviewId}/review`)} />
        <Button text="Retake" className="btn3" paddingX={16} paddingY={8} disabled={!session.actions.canRetake} onClickFn={() => navigate("/interview/setup")} />
      </div>
    </div>
  </div>;
};
