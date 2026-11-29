import React, { useState } from "react";
import { Activity, AlertCircle, ArrowLeft, Clock, Code, Code2, Edit3, Hash, Layers, Settings, Zap } from "lucide-react";
import "../styles/confirmationScreen.css";
import { Link, useLocation, useNavigate } from "react-router";
import type { CreationPayload, PreviewPayload } from "../api/interview.api";
import { createInterview as createInterviewAPI } from "../api/interview.api";

type ConfirmationState = { payload: PreviewPayload; preview: any; topicNames?: string[] };

export const ConfirmationScreen: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const confirmation = state as ConfirmationState | null;
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState("");

  if (!confirmation?.payload || !confirmation?.preview) {
    return <main className="confirmation-page"><section className="confirmation-empty"><p className="confirmation-eyebrow">INTERVIEW SETUP</p><h1>Your setup has expired</h1><p>Configure your interview again to continue.</p><Link className="confirmation-button confirmation-button--primary" to="/interview/setup">Return to setup</Link></section></main>;
  }

  const { payload, preview, topicNames = [] } = confirmation;
  const handleCreateInterview = async () => {
    if (isCreating) return;
    setIsCreating(true);
    setError("");
    try {
      const createPayload: CreationPayload = { ...payload, seed: preview.seed };
      const created = await createInterviewAPI(createPayload);
      if (!created?.interviewId) throw new Error("The interview could not be created.");
      navigate(`/interview/session/${created.interviewId}`);
    } catch (cause: any) {
      setError(cause?.response?.data?.message || cause?.message || "Failed to create interview. Please try again.");
    } finally {
      setIsCreating(false);
    }
  };

  const topics = topicNames.length ? topicNames : (payload.topicIds || []).map((topicId) => `Topic ${topicId}`);
  const duration = preview.estimatedDurationMinutes ?? preview.estimatedDuration ?? "Not available";
  const theoryCount = preview.theoryQuestionCount ?? preview.breakdown?.theory ?? 0;
  const codingCount = preview.codingQuestionCount ?? preview.breakdown?.coding ?? 0;
  const questionCount = preview.requestedQuestionCount ?? preview.totalQuestions ?? payload.questionCount;
  const role = payload.roleType ? payload.roleType[0].toUpperCase() + payload.roleType.slice(1) : "Interview";
  const mode = theoryCount && codingCount ? "Mixed (Theory + Coding)" : codingCount ? "Coding" : "Theory";

  return (
    <main className="confirmation-page">
      <header className="confirmation-header">
        <div>
          <Link to="/interview/setup" className="confirmation-back"><ArrowLeft size={15} /> Back to setup</Link>
          <p className="confirmation-eyebrow">FINAL REVIEW</p>
          <h1>Review your interview</h1>
          <p>Check your configuration before creating your practice session.</p>
        </div>
        <button type="button" className="confirmation-button confirmation-button--outline" onClick={() => navigate("/interview/setup")}><Edit3 size={15} /> Edit setup</button>
      </header>

      <div className="confirmation-layout">
        <div className="confirmation-main-card">
          <section className="confirmation-section">
            <div className="confirmation-section__heading"><p>CONFIGURATION</p><h2>Interview details</h2></div>
            <div className="confirmation-details">
              <ConfirmationItem label="Role type" value={role} icon={<Code size={18} />} />
              <ConfirmationItem label="Subjects" value={payload.subjects.join(", ") || "Not selected"} icon={<Layers size={18} />} />
              <ConfirmationItem label="Difficulty" value={payload.difficulty} icon={<Settings size={18} />} />
              <ConfirmationItem label="Interview mode" value={mode} icon={<Zap size={18} />} />
            </div>
            <div className="confirmation-option"><span>Introductory conversation</span><strong>{payload.includeIntro ? "Included" : "Not included"}</strong></div>
          </section>

          <section className="confirmation-section">
            <div className="confirmation-section__heading"><p>FOCUS AREAS</p><h2>Selected topics</h2></div>
            <div className="confirmation-topics">{topics.length ? topics.map((topic, i) => <span key={`${topic}-${i}`}>{topic}</span>) : <span>All available topics</span>}</div>
          </section>

          <section className="confirmation-section confirmation-section--last">
            <div className="confirmation-section__heading"><p>SESSION BREAKDOWN</p><h2>Interview structure</h2></div>
            <div className="confirmation-structure">
              <StructureCard icon={<Hash size={17} />} label="Total questions" value={questionCount} />
              <StructureCard icon={<Layers size={17} />} label="Theory questions" value={theoryCount} />
              <StructureCard icon={<Code2 size={17} />} label="Coding questions" value={codingCount} />
            </div>
          </section>
        </div>

        <aside className="confirmation-summary">
          <div className="confirmation-section__heading"><p>READY WHEN YOU ARE</p><h2>Session summary</h2></div>
          <ConfirmationItem label="Estimated duration" value={`${duration} minutes`} icon={<Clock size={18} />} />
          <ConfirmationItem label="Difficulty level" value={payload.difficulty} icon={<Activity size={18} />} />
          <div className="confirmation-summary__note"><AlertCircle size={16} /><span>Your session configuration is locked once the interview begins.</span></div>
          {error && <p role="alert" className="confirmation-error">{error}</p>}
          <button type="button" className="confirmation-button confirmation-button--primary" onClick={handleCreateInterview} disabled={isCreating} aria-busy={isCreating}>
            {isCreating && <span className="loading-spinner" aria-hidden="true" />}{isCreating ? "Generating interview..." : "Generate interview"}
          </button>
          <p className="confirmation-summary__caption">Your session will be created immediately.</p>
        </aside>
      </div>
    </main>
  );
};

const ConfirmationItem = ({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) => (
  <div className="confirmation-detail"><span className="confirmation-detail__icon" aria-hidden="true">{icon}</span><span><small>{label}</small><strong>{value}</strong></span></div>
);

const StructureCard = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) => (
  <div className="confirmation-structure-card"><span>{icon}</span><strong>{value}</strong><small>{label}</small></div>
);
