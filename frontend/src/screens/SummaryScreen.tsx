
import { SummaryHeader } from "../components/SummaryScreen/SummaryHeader";
import { OverallPerformance } from "../components/SummaryScreen/OverallPerformance";
import { TopicBreakdown } from "../components/SummaryScreen/TopicBreakdown";
import { AIPerformanceAnalysis } from "../components/SummaryScreen/AIPerformanceAnalysis";
import { StrengthImprovement } from "../components/SummaryScreen/StrengthImprovement";
import { QuestionBreakdown } from "../components/SummaryScreen/QuestionBreakdown";
import { useParams, useSearchParams } from "react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { FullScreenLoader } from "../components/FullScreenLoader";
import { Navbar } from "../components/Navbar";
import { getInterviewSummary } from "../api/interview.api";
import "./SummaryScreen.css";

export const SummaryScreen: React.FC = () => {

  const {id} = useParams()

  const {data: summary,
    isLoading,
    isError,
    refetch,
    isFetching
  } = useQuery({
    queryKey: ["interview-summary", id],
    queryFn: () => getInterviewSummary(Number(id)),
    enabled: !!id,
    staleTime: 1000 * 60 * 5
  })

  if (isLoading) {
    return <FullScreenLoader label="Preparing your interview report…" />
  }
  if (isError) {
    return <><Navbar /><main className="summary-page"><div className="summary-state"><h1>We couldn’t load this report</h1><p>Your interview is safe. Try loading the report again.</p><button className="summary-button summary-button--light" onClick={() => refetch()}>Try again</button></div></main></>
  }
  if(!summary){
    return <><Navbar /><main className="summary-page"><div className="summary-state"><h1>No report found</h1><p>Complete an interview to see your performance report here.</p></div></main></>
  }

  return (
    <>
      <Navbar />
      <main className="summary-page">
        <div className="summary-content">
          {isFetching && <div className="summary-refreshing"><span className="summary-spinner"/> Updating AI feedback…</div>}
          <SummaryHeader data={summary.header} />
          <OverallPerformance data={summary.overallPerformance} />
          <TopicBreakdown topics={summary.topicBreakdown} />
          <AIPerformanceAnalysis aiAnalysis={summary.aiAnalysis} available={summary.aiAnalysisAvailable} onRetry={() => refetch()} retrying={isFetching}/>
          <StrengthImprovement
            strengths={summary.strengths}
            improvements={summary.areasToImprove}
            recommendedFocus={summary.recommendedFocus}
          />
          {/* <QuestionBreakdown questions={summary.questions} /> */}
        </div>
      </main>
    </>
  );
};
