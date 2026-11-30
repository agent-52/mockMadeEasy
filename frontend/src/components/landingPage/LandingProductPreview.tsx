import { BarChart3, Bot, Check, Code2, Mic, Search, Volume2 } from "lucide-react";

const scoreValues = [
  ["Clarity", 8.2], ["Concept depth", 7.6], ["Logical thinking", 8.8], ["Confidence", 7.9]
] as const;

export function LandingProductPreview({ active }: { active: number }) {
  return <div className="showcase-preview" aria-label={`${["Live interview", "Real-time scoring", "AI feedback", "Question bank", "Analytics"][active]} application preview`}>
    <div className="showcase-preview__chrome"><span className="showcase-preview__dots"><i/><i/><i/></span><span className="showcase-preview__title">app.mockmadeeasy.com <b>/</b> {(["interview/session", "interview/session", "interview/review", "interview/setup", "dashboard"][active])}</span><span className="showcase-preview__secure">SECURE</span></div>
    <div className="showcase-preview__content">
      {active === 0 && <LivePreview/>}
      {active === 1 && <ScoringPreview/>}
      {active === 2 && <FeedbackPreview/>}
      {active === 3 && <QuestionBankPreview/>}
      {active === 4 && <AnalyticsPreview/>}
    </div>
  </div>;
}

function LivePreview(){
  return <div className="preview-live-layout"><aside className="preview-live-sidebar"><div className="preview-live-brand"><span><Bot size={14}/></span><div><b>AI Interviewer</b><small>Voice enabled</small></div><i/></div><p className="showcase-preview__eyebrow">QUESTION 02 · REACT</p><h3>What causes a component to re-render?</h3><p className="preview-copy">Explain how props and state changes affect rendering.</p><div className="preview-audio-pill"><Volume2 size={12}/> Question audio ready <span>Play</span></div><div className="preview-live-meta"><span>Difficulty<strong>Medium</strong></span><span>Phase<strong>Technical</strong></span></div></aside><main className="preview-live-answer"><div className="preview-live-answer__heading"><div><span className="showcase-preview__eyebrow">YOUR RESPONSE</span><strong>Answer when you’re ready</strong></div><span className="preview-ready"><i/>READY</span></div><div className="preview-bubble preview-bubble--ai"><Bot size={12}/><p>How does React decide when to re-render a component?</p></div><div className="preview-bubble preview-bubble--user"><p>When its state changes or it receives new props. Memoization can prevent work when inputs stay the same.</p><span>YOU</span></div><div className="preview-composer"><span><Mic size={14}/></span><div className="preview-wave">{Array.from({length:24},(_,i)=><i key={i} style={{height:`${5+(i*11%15)}px`}}/>)}</div><b>Submit answer</b></div><div className="preview-live-answer__foot"><span>Recording is off</span><span>Draft saved</span></div></main><aside className="preview-live-progress"><span className="showcase-preview__eyebrow">PROGRESS</span><strong>2 <small>/ 4 answered</small></strong><div className="preview-progress-track"><i/></div>{[1,2,3,4].map(n=><div key={n} className={`preview-progress-question ${n===2?"is-current":n===1?"is-done":""}`}><span>{n===1?<Check size={10}/>:n===2?<i/>:<em/>}</span>Question {n}<small>{n===1?"Done":n===2?"Now":"Next"}</small></div>)}</aside></div>;
}

function ScoringPreview(){
  return <div className="preview-scoring"><header className="preview-module-header"><div><span className="showcase-preview__eyebrow">SESSION PERFORMANCE</span><strong>Live scorecard</strong></div><span className="preview-live-badge"><i/> UPDATED</span></header><div className="preview-score-grid">{scoreValues.map(([label,value],i)=><article key={label} className="preview-score-card"><div><span>{label}</span><strong>{value.toFixed(1)}<small>/10</small></strong></div><div className="preview-score-track"><i style={{width:`${value*10}%`}}/></div><small>{["Clear and concise", "Strong fundamentals", "Structured reasoning", "Steady delivery"][i]}</small></article>)}</div><div className="preview-score-footer"><span><BarChart3 size={14}/> Feedback updates after each response</span><span>QUESTION 2 OF 4</span></div></div>;
}

function FeedbackPreview(){
  return <div className="preview-feedback"><header className="preview-module-header"><div><span className="showcase-preview__eyebrow">QUESTION REVIEW · 02</span><strong>React re-rendering</strong></div><span className="preview-score-pill">82 / 100</span></header><div className="preview-feedback-columns"><article><span className="showcase-preview__eyebrow">YOUR ANSWER</span><p>You explained that state and props trigger renders, and mentioned memoization.</p><span className="preview-feedback-tag is-good"><Check size={10}/> Core idea covered</span></article><article><span className="showcase-preview__eyebrow">MODEL ANSWER</span><p>React renders when state, props, or context changes. Memoization can skip work when dependencies are unchanged.</p><span className="preview-feedback-tag">Reference answer</span></article></div><div className="preview-feedback-note"><Bot size={14}/><p><strong>AI feedback</strong><span>Good explanation. Add how parent renders can affect child components and when memoization is worthwhile.</span></p></div></div>;
}

function QuestionBankPreview(){
  return <div className="preview-bank"><header className="preview-module-header"><div><span className="showcase-preview__eyebrow">INTERVIEW SETUP</span><strong>Choose your practice</strong></div><span className="preview-count">1,000+ QUESTIONS</span></header><div className="preview-bank-layout"><section><span className="showcase-preview__eyebrow">ROLE</span><div className="preview-role-grid">{["Frontend", "Backend", "Full stack"].map((role,i)=><span key={role} className={i===0?"is-selected":""}>{role}</span>)}</div><span className="showcase-preview__eyebrow">SUBJECTS</span><div className="preview-subjects"><span className="is-selected">React <Check size={10}/></span><span>TypeScript</span><span>JavaScript</span></div></section><aside><span className="showcase-preview__eyebrow">SESSION SETTINGS</span><div><span>Difficulty</span><strong>Medium⌄</strong></div><div><span>Questions</span><strong>4</strong></div><div><span>Mode</span><strong><Code2 size={12}/> Mixed</strong></div></aside></div><div className="preview-bank-foot"><span>React · Frontend fundamentals</span><b>Preview interview <span>→</span></b></div></div>;
}

function AnalyticsPreview(){
  return <div className="preview-analytics"><header className="preview-module-header"><div><span className="showcase-preview__eyebrow">YOUR DASHBOARD</span><strong>Practice overview</strong></div><span className="preview-period">LAST 30 DAYS⌄</span></header><div className="preview-analytics-stats"><article><span>Interviews completed</span><strong>12</strong><small>+3 this month</small></article><article><span>Average clarity</span><strong>8.2 <small>/ 10</small></strong><small>Across recent sessions</small></article><article><span>Primary focus</span><strong>React</strong><small>Recommended practice</small></article></div><div className="preview-chart"><div className="preview-chart__heading"><span>Performance over time</span><small>SESSION SCORE</small></div><div className="preview-chart__plot"><div className="preview-chart__axis"><span>10</span><span>7</span><span>4</span></div><div className="preview-chart__bars">{[38,52,47,66,62,76,68,88,81,95].map((height,i)=><i key={i} style={{height:`${height}%`}} className={i===9?"is-latest":""}/>)}</div></div><div className="preview-chart__labels"><span>OCT 1</span><span>OCT 15</span><span>OCT 30</span></div></div></div>;
}
