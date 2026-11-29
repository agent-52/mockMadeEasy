import { PrimaryActionCard } from "../components/Dashboard/PrimaryActionCard";
import { StatsOverview } from "../components/Dashboard/StatsOverview";
import { RecommendedPractice } from "../components/Dashboard/RecommendedPractice";
import { RecentSessions } from "../components/Dashboard/RecentSessions";
import { PracticeConsistency } from "../components/Dashboard/PracticeConsistency";
import { QuickActions } from "../components/Dashboard/QuickActions";
import { useQuery } from "@tanstack/react-query";
import { getDashboardOverview } from "../api/interview.api";



export function Dashboard() {

  const {data,
    isLoading,
    isError,
    refetch
  } = useQuery({
    queryKey: ["dashboard-overview"],
    queryFn: () => getDashboardOverview(),
    staleTime: 1000 * 60 * 5
  })

  if (isLoading) {
    return <main className="dashboard dashboard-state" role="status"><span className="loading-spinner" />Loading your dashboard…</main>
  }
  if (isError) {
    return <main className="dashboard dashboard-state"><h1>We couldn’t load your dashboard</h1><p>Your interview data is safe. Try loading it again.</p><button type="button" className="dashboard-retry" onClick={() => void refetch()}>Try again</button></main>
  }
  if(!data){
    return <main className="dashboard dashboard-state"><h1>Your practice dashboard</h1><p>Start an interview to begin building your progress overview.</p></main>
  }


  return (
    <div className="dashboard flexC gap5">
      <PrimaryActionCard primaryAction={data.primaryAction}/>
      <StatsOverview statsOverview={data.statsOverview}/>
      <RecommendedPractice recommendations={data.recommendedPractice}/>
      <RecentSessions sessions={data.recentSessions} />
      <PracticeConsistency practiceConsistency={data.practiceConsistency} />
      <QuickActions />
    </div>
  );
}
