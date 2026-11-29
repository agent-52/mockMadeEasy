import React from "react";
import { TopicCard } from "./TopicCard";

export const TopicBreakdown = ({ topics }: any) => {
  return (
    <section className="summary-card flexC gap4">
      <div className="summary-section-title"><div><span className="summary-kicker">WHAT YOU PRACTICED</span><h2>Topic breakdown</h2></div></div>
      <div className="summary-topic-grid">
        {topics.map((t: any, i: number) => (
          <TopicCard key={i} topic={t} />
        ))}
      </div>
    </section>
  );
};
