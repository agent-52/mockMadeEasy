import { useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { QuestionSidebar } from "../components/review/QuestionSidebar";
import { QuestionHeader } from "../components/review/QuestionHeader";
import { UserResponseCard } from "../components/review/UserResponseCard";
import { IdealAnswerCard } from "../components/review/IdealAnswerCard";
import { AIEvaluationCard } from "../components/review/AIEvaluationCard";
import { GapAnalysisCard } from "../components/review/GapAnalysisCard";
import "../styles/QuestionReviewScreen.css";
import { getQuestionsReview } from "../api/interview.api";
import { formatReviewScore, reviewScoreOutOfTen } from "../components/review/reviewScore";

type ReviewFilter = "all" | "correct" | "needs" | "skipped";

export const QuestionReviewScreen = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const interviewId = Number(id);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ReviewFilter>("all");
  const { data, isLoading, isError } = useQuery({
    queryKey: ["interview-review", interviewId],
    queryFn: () => getQuestionsReview(interviewId),
    enabled: Number.isInteger(interviewId) && interviewId > 0,
    staleTime: 1000 * 60 * 5,
  });

  const questions = data?.questions || [];
  const filteredQuestions = useMemo(() => questions.filter((question: any) => {
    const matchesSearch = `${question.title || ""} ${question.description || ""} ${(question.topics || []).join(" ")}`.toLowerCase().includes(search.toLowerCase());
    const isCorrect = question.isCorrect === true || question.passed === true;
    const isIncorrect = question.isCorrect === false || question.passed === false;
    const matchesFilter = filter === "all" || (filter === "skipped" ? question.skipped : filter === "correct" ? !question.skipped && isCorrect : !question.skipped && isIncorrect);
    return matchesSearch && matchesFilter;
  }), [questions, search, filter]);
  const selected = filteredQuestions.find((question: any) => question.interviewQuestionId === selectedId) || filteredQuestions[0];
  const selectedIndex = selected ? questions.indexOf(selected) : 0;
  const completedCount = questions.filter((question: any) => question.skipped || Boolean(question.userAnswer?.response?.trim()) || question.isCorrect != null || question.passed != null).length;
  const correctCount = questions.filter((question: any) => !question.skipped && (question.isCorrect === true || question.passed === true)).length;
  const scores = questions.map((question: any) => reviewScoreOutOfTen(question.score)).filter((score: number | null): score is number => score !== null);
  const average = scores.length ? scores.reduce((sum: number, score: number) => sum + score, 0) / scores.length : 0;
  const evaluatedCount = questions.filter((question: any) => question.isCorrect != null || question.passed != null).length;
  const skippedCount = questions.filter((question: any) => question.skipped).length;
  const needsImprovementCount = Math.max(0, evaluatedCount - correctCount);
  const progress = questions.length ? Math.round(completedCount / questions.length * 100) : 0;

  if (isLoading) return <div className="review-state" role="status"><span className="loading-spinner" />Loading interview review…</div>;
  if (isError) return <div className="review-state" role="alert">Failed to load review.</div>;
  if (!questions.length) return <div className="review-state">No review data found for this interview.</div>;

  const goToQuestion = (index: number) => {
    const question = questions[index];
    if (question) setSelectedId(question.interviewQuestionId);
  };

  return <section className="review-page">
    <header className="review-page__heading">
      <div><p className="review-eyebrow">INTERVIEW SESSION · REVIEW</p><h1>Interview Review</h1><p>Review every question, compare your answers, and understand where you can improve.</p></div>
      <div className="review-page__actions"><button type="button" className="review-button review-button--outline" onClick={() => navigate(`/interview/${interviewId}/summary`)}>← Back to Summary</button><button type="button" className="review-button review-button--light" onClick={() => navigate("/interview/setup")}>Start New Interview</button></div>
    </header>

    <div className="review-layout">
      <aside className="review-list-panel">
        <h2>Questions</h2>
        <label className="review-search"><span className="sr-only">Search questions</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="⌕  Search by keyword..." /></label>
        <div className="review-filters" role="group" aria-label="Filter reviewed questions">
          {([ ["all", "All"], ["correct", "Correct"], ["needs", "Needs Improvement"], ["skipped", "Skipped"] ] as const).map(([value, label]) => <button type="button" key={value} aria-pressed={filter === value} className={filter === value ? "is-active" : ""} onClick={() => setFilter(value)}>{label}</button>)}
        </div>
        <QuestionSidebar questions={filteredQuestions} selectedId={selected?.interviewQuestionId ?? -1} onSelect={setSelectedId} />
        {!filteredQuestions.length && <p className="review-empty">No questions match these filters.</p>}
      </aside>

      <main className="review-detail">
        {selected ? <>
          <QuestionHeader question={selected} index={selectedIndex} total={questions.length} />
          <UserResponseCard question={selected} />
          <IdealAnswerCard question={selected} />
          <AIEvaluationCard evaluation={selected.aiEvaluation} />
          <GapAnalysisCard question={selected} />
        </> : <p className="review-empty">Choose a question to review.</p>}
      </main>

      <aside className="review-overview">
        <section className="review-overview__card"><p className="review-eyebrow">SESSION OVERVIEW</p><div><span>Questions Reviewed</span><strong>{completedCount} / {questions.length}</strong></div><div><span>Average Score</span><strong>{scores.length ? average.toFixed(1) : "—"} <small>/ 10</small></strong></div><div><span>Current Score</span><strong>{selected?.score != null ? formatReviewScore(selected.score) : "—"} <small>/ 10</small></strong></div><div className="review-progress-label"><span>Progress</span><span>{progress}%</span></div><div className="review-progress"><span style={{ width: `${progress}%` }} /></div></section>
        <section className="review-overview__card"><p className="review-eyebrow">BREAKDOWN</p><div><span><i className="review-dot is-correct" />Correct</span><strong>{correctCount}</strong></div><div><span><i className="review-dot is-needs" />Needs Improvement</span><strong>{needsImprovementCount}</strong></div><div><span><i className="review-dot is-skipped" />Skipped</span><strong>{skippedCount}</strong></div></section>
      </aside>
    </div>
    <footer className="review-page__pagination"><button type="button" className="review-button review-button--outline" disabled={selectedIndex <= 0} onClick={() => goToQuestion(selectedIndex - 1)}>← Previous</button><div><span>Question {selectedIndex + 1} / {questions.length}</span><div className="review-page__dots">{questions.map((question: any, index: number) => <button key={question.interviewQuestionId} type="button" aria-label={`Go to question ${index + 1}`} aria-current={index === selectedIndex ? "step" : undefined} className={index === selectedIndex ? "is-active" : ""} onClick={() => goToQuestion(index)} />)}</div></div><button type="button" className="review-button review-button--light" disabled={selectedIndex >= questions.length - 1} onClick={() => goToQuestion(selectedIndex + 1)}>Next →</button></footer>
  </section>;
};
