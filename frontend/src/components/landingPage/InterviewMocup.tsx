import { Bot, Check, Mic, Volume2 } from "lucide-react";

/** A scaled, static preview of the current three-panel interview workspace. */
export function WideInterviewMockup() {
  return (
    <div className="landing-session-window" aria-label="Preview of an interview session">
      <header className="landing-session-topbar">
        <div className="landing-session-brand"><span><img src="/images/logo.png" alt="" /></span><strong>MockMadeEasy</strong><small>LIVE SESSION</small></div>
        <div className="landing-session-context"><span>Frontend</span><i /> React <i /> Medium <i /> Question 2 of 4</div>
        <span className="landing-session-live"><i /> IN PROGRESS</span>
      </header>

      <div className="landing-session-layout">
        <aside className="landing-session-question-column">
          <div className="landing-ai-card"><div className="landing-ai-avatar"><Bot size={21}/></div><div><strong>AI Interviewer</strong><span><i/> Ready to listen</span></div><small>VOICE ON</small></div>
          <div className="landing-question-card">
            <div className="landing-preview-eyebrow"><span>QUESTION 02</span><span>THEORY</span></div>
            <h3>How does React decide when a component should re-render?</h3>
            <p>Explain the role of state and props, and describe one way to avoid unnecessary renders.</p>
            <div className="landing-question-meta"><span>MEDIUM</span><span>VOICE ENABLED</span></div>
          </div>
          <div className="landing-audio-row"><Volume2 size={14}/><span>Question audio ready</span><span>Play</span></div>
        </aside>

        <main className="landing-session-answer-column">
          <div className="landing-answer-heading"><div><span className="landing-preview-eyebrow">YOUR RESPONSE</span><h3>Take a moment to think</h3></div><span className="landing-recording-status"><i/> READY</span></div>
          <div className="landing-conversation">
            <div className="landing-ai-message"><span className="landing-message-icon"><Bot size={14}/></span><p>How does React decide when a component should re-render? What can cause an unnecessary render?</p></div>
            <div className="landing-user-message"><p>React re-renders when state or props change. I would use memoization where a child receives stable props.</p><span>YOU</span></div>
            <div className="landing-ai-message is-followup"><span className="landing-message-icon"><Bot size={14}/></span><p>When would you choose <code>useMemo</code> over <code>React.memo</code>?</p></div>
          </div>
          <div className="landing-answer-composer"><span className="landing-mic"><Mic size={15}/></span><div className="landing-waveform" aria-hidden="true">{Array.from({length:36},(_,i)=><i key={i} style={{height:`${7+(i*17%17)}px`}}/>)}</div><span className="landing-submit-preview">Submit answer <span>↗</span></span></div>
          <div className="landing-composer-meta"><span>Speak or type your answer</span><span>Draft saved</span></div>
        </main>

        <aside className="landing-session-progress-column">
          <section className="landing-progress-card"><div className="landing-preview-card-heading"><span>INTERVIEW PROGRESS</span><strong>50%</strong></div><div className="landing-progress-track"><i/></div><div className="landing-progress-summary"><span>Answered<strong>2</strong></span><span>Remaining<strong>2</strong></span></div></section>
          <section className="landing-question-list"><p className="landing-preview-eyebrow">QUESTIONS</p>{[1,2,3,4].map((n)=><div key={n} className={`landing-question-list-item ${n===2?"is-current":n===1?"is-done":""}`}><span>{n===1?<Check size={12}/>:n===2?<i/>:<em/>}</span><div><strong>Question {n}</strong><small>{n===1?"Answered":n===2?"In Progress":"Pending"}</small></div></div>)}</section>
          <section className="landing-phase-card"><span className="landing-preview-eyebrow">CURRENT PHASE</span><strong>Technical interview</strong></section>
        </aside>
      </div>
    </div>
  );
}
