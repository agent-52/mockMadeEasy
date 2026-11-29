import React from "react";

export const AIPerformanceAnalysis = ({aiAnalysis, available = true, onRetry, retrying = false}:{aiAnalysis:any; available?: boolean; onRetry?: () => void; retrying?: boolean}) => {
  if (!aiAnalysis) return null;
  return (
    <section className="summary-card summary-ai">
      <div className="summary-section-title"><div><span className="summary-kicker">PERSONALIZED FEEDBACK</span><h2>AI Performance Analysis</h2></div><span className={`summary-status ${available ? "is-ready" : "is-pending"}`}>{available ? "Analysis ready" : "Score-based feedback"}</span></div>
      {!available && <div className="summary-ai-note"><span>AI feedback is temporarily unavailable. These observations are based on your recorded scores.</span><button type="button" onClick={onRetry} disabled={retrying}>{retrying ? "Retrying…" : "Retry AI feedback"}</button></div>}
      <div className="summary-ai-grid">
        <Analysis label="Communication clarity" value={aiAnalysis.communicationClarity}/>
        <Analysis label="Confidence" value={aiAnalysis.confidenceLevel}/>
        <Analysis label="Concept depth" value={aiAnalysis.conceptDepth}/>
        <Analysis label="Logical thinking" value={aiAnalysis.logicalThinking}/>
        {aiAnalysis.codeStructure && <Analysis label="Code structure" value={aiAnalysis.codeStructure}/>}
      </div>
    </section>
  );
};

const Analysis = ({label, value}:{label:string; value?:string}) => <article className="summary-ai-item"><h3>{label}</h3><p>{value || "No separate observation was recorded for this area."}</p></article>;
