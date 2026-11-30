import type { RefObject } from "react";
import { useInView } from "../../hooks/useInView";
import { sv } from "../../common/sv";

export function QuestionReview() {
  const { ref, visible } = useInView();
  return (
    <section ref={ref as RefObject<HTMLElement>} className="section">
      <div className="section-inner">
        <div className="grid-2">
          <div className={`card-window landing-review-window ${sv(visible)}`}>
            <div className="window-chrome">
              {[0, 1, 2].map((i) => (
                <div key={i} className="window-dot-sm" />
              ))}
              <span className="window-title">Interview Review · Session 8</span>
            </div>
            <div className="landing-review-layout">
              <aside className="landing-review-questions"><span className="landing-review-kicker">QUESTIONS</span>{["Component isolation", "State updates", "Effect hooks", "DOM rendering", "Performance"].map((question,i)=><div key={question} className={i===2?"is-active":i<2?"is-done":""}><span>{i<2?"✓":String(i+1).padStart(2,"0")}</span><p>{question}<small>{i<2?"Reviewed":i===2?"Current":"Pending"}</small></p></div>)}</aside>
              <main className="landing-review-detail"><div className="landing-review-detail__top"><span className="landing-review-kicker">QUESTION 3 OF 8 · REACT</span><span className="landing-review-score">68 <small>/ 100</small></span></div><h3>Explain the difference between <code>useEffect</code> and <code>useLayoutEffect</code>.</h3><section><span className="landing-review-kicker">YOUR ANSWER</span><p>useEffect runs after the screen paints. useLayoutEffect runs before paint, which helps when measuring DOM elements.</p></section><section className="is-model"><div><span className="landing-review-kicker">MODEL ANSWER</span><span className="landing-review-reference">REFERENCE</span></div><p>useEffect runs after paint. useLayoutEffect runs synchronously before paint, which is useful for DOM measurements that must avoid flicker.</p></section><div className="landing-review-tags"><span>Timing: correct</span><span>Example: add detail</span></div></main>
              <aside className="landing-review-overview"><span className="landing-review-kicker">SESSION OVERVIEW</span><div><span>Reviewed</span><strong>3 / 8</strong></div><div><span>Average score</span><strong>7.4 <small>/ 10</small></strong></div><div><span>Correct</span><strong>2</strong></div><div className="landing-review-progress"><i/></div><span className="landing-review-kicker">AI EVALUATION</span><div><span>Clarity</span><strong>8.0</strong></div><div><span>Concept depth</span><strong>6.8</strong></div></aside>
            </div>
          </div>

          <div className={sv(visible, "delay-d")}>
            <p className="label">Question Review</p>
            <h2 className="heading-xl">
              Learn Exactly
              <br />
              Where You Lost Marks.
            </h2>
            <div className="qr-copy-items">
              {[
                {
                  title: "Side-by-side comparison",
                  desc: "Your answer placed directly beside the model answer. No guessing what you missed.",
                },
                {
                  title: "Annotated gap analysis",
                  desc: "Every missing detail, incorrect assumption, or weak explanation is labeled and explained.",
                },
                {
                  title: "Improve every session",
                  desc: "Review mode is available immediately after each session. The fastest way to improve is to understand your gaps.",
                },
              ].map(({ title, desc }) => (
                <div key={title} className="qr-bar-item">
                  <div className="qr-bar" />
                  <div>
                    <p className="qr-item-title">{title}</p>
                    <p className="body-sm">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
