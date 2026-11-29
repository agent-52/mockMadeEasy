export function PracticeConsistency({practiceConsistency}:{practiceConsistency: {sessionsThisWeek: number}}) {
  const sessionsThisWeek = Number(practiceConsistency?.sessionsThisWeek) || 0;
  const message = sessionsThisWeek === 0
    ? "Your weekly activity will show up after your first session."
    : `You’ve practiced ${sessionsThisWeek} ${sessionsThisWeek === 1 ? "time" : "times"} this week.`;

  return (
    <section className="dashboard-consistency">
      <div><p>WEEKLY ACTIVITY</p><strong>Practice consistency</strong><span>{message}</span></div>
      <div className="dashboard-consistency__count"><strong>{sessionsThisWeek}</strong><span>this week</span></div>
    </section>
  );
}
