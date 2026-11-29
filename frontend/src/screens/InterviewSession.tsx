
import React, { useEffect, useMemo, useRef, useState } from "react";
import { InterviewHeader } from "../components/InterviewSession/Header";
import { QuestionPanel } from "../components/InterviewSession/QuestionPanel";
import { TheoryAnswerPanel } from "../components/InterviewSession/AnswerPanel";
import type { TheoryPanelRef } from "../components/InterviewSession/AnswerPanel";
import { CodingAnswerPanel } from "../components/InterviewSession/CodingPanel";
import { ActionBar } from "../components/InterviewSession/ActionBar";
import "../SessionScreen.css"
import "../utilities.css"
/* =========================
   TYPES
========================= */

import type { InterviewSessionProps, Question } from "../common/types";
import { useNavigate, useParams } from "react-router";
import { interviewStore } from "../store/interview.store";
import { evaluateCode, evaluatePhase, fetchCurrentQuestion, skipFollowups, submitAnswer, type AnswerPayload } from "../api/interview.api";


/* =========================
   MAIN SCREEN
========================= */

export const InterviewSessionScreen: React.FC<InterviewSessionProps> = ({
  interviewType,
  stackLabel,
  difficulty
}) => {
  
  const [isExitOpen, setIsExitOpen] = useState(false);
  const [showFollowupDecision, setShowFollowupDecision] = useState(false)
  const [interviewCompleted, setInterviewCompleted] = useState(false)
  const [isHidden, setIsHidden] = useState(false)
  const [answerDraft, setAnswerDraft] = useState({
    response: "",
    skipped:false,
  })

  const timerRef = useRef(0)
  const theoryPanelRef = useRef<TheoryPanelRef | null>(null)

  const navigate = useNavigate()
  const {id} = useParams()
  const parsedInterviewId = useMemo(() => Number(id), [id])

  const interviewId = interviewStore((s:any) => s.interviewId)
  const currentQuestion = interviewStore((s:any) => s.currentQuestion)
  const isFetchingQuestion = interviewStore((s:any) => s.isFetchingQuestion)
  const isQuestionAudioLoading = interviewStore((s:any) => s.isQuestionAudioLoading)
  const interviewError = interviewStore((s:any) => s.error)
  const isSubmittingAnswer = interviewStore((s:any) => s.isSubmittingAnswer)
  const isEvaluatingPhase = interviewStore((s:any) => s.isEvaluatingPhase)
  const isEvaluatingCode = interviewStore((s:any) => s.isEvaluatingCode)
  
  const setInterviewId = interviewStore((s:any) => s.setInterviewId)
  const setFetchingQuestion = interviewStore((s:any) => s.setFetchingQuestion)
  const setQuestionAudioLoading = interviewStore((s:any) => s.setQuestionAudioLoading)
  const setQuestionData = interviewStore((s:any) => s.setQuestionData)
  const setProgressData = interviewStore((s:any) => s.setProgressData)

  const setEvaluatingPhase = interviewStore((s:any) => s.setEvaluatingPhase)
  const setEvaluatingCode = interviewStore((s:any) => s.setEvaluatingCode)
  const setSubmittingAnswer = interviewStore((s:any) => s.setSubmittingAnswer)
  const setError = interviewStore((s:any) => s.setError)
  const answeredCount = interviewStore((s:any) => s.answeredCount)
  const totalQuestions = interviewStore((s:any) => s.totalQuestions)


  async function handleAnswerFollowups(){
    try {
      setError(null)
      setFetchingQuestion(true)
      setQuestionAudioLoading(true)
      const questionData = await fetchCurrentQuestion(interviewId)
      if (questionData.completed) {
        navigate(`/interview/${interviewId}/summary`)
        return
      }
      setQuestionData({
        question: questionData.firstQuestion,
        audioUrl: questionData.questionAudioUrl ?? questionData.firstQuestionAudioUrl,
        transition: questionData.transition,
        phase: questionData.phase

      })
      timerRef.current = Date.now()
      setAnswerDraft({
        response: "",
        skipped:false
      })
      setProgressData({answeredCount:0, totalQuestions: questionData.totalQuestions})
    } catch (error) {
      setError(error instanceof Error ? error.message:"an error occured")
    }finally{
      setFetchingQuestion(false)
      setQuestionAudioLoading(false)
      setShowFollowupDecision(false)
      setInterviewCompleted(false)
    }
  }

  async function handleSkipFollowup() {
    try {
      const response = await skipFollowups(interviewId)
      if(response.nextPhase === "completed"){
        try {
          setEvaluatingCode(true)
          await evaluateCode(interviewId)
          navigate(`/interview/${interviewId}/summary`)
        } catch (error) {
          setError(error instanceof Error ? error.message : "An error occurred")
        }finally{
          setEvaluatingCode(false)
        }
      }
    } catch (error) {
      setError(error instanceof Error ? error.message:"an error occured")
    }finally{
      setShowFollowupDecision(false)
    }
  }

  const handleEvaluateFlow = async () =>{
    // interviewId,
    //         previousPhase:previousPhase,
    //         nextPhase:nextPhase,
    //         followupInjected
    try {
      setEvaluatingPhase(true)
      const response = await evaluatePhase(interviewId)

      if(response.followupInjected){
        setShowFollowupDecision(true)
      }
      if(response.nextPhase === "completed"){
        try {
          setEvaluatingCode(true)
          await evaluateCode(interviewId)
          navigate(`/interview/${interviewId}/summary`)
        } catch (error) {
          setError(error instanceof Error ? error.message : "An error occurred")
        }finally{
          setEvaluatingCode(false)
        }
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : "An error occurred")
    }finally{
      setEvaluatingPhase(false)
    }
  }
  
  const handleSubmitAnswer = async (draftOverride?: Partial<AnswerPayload>) =>{
    //guard
    if(!interviewId || !currentQuestion){
      return 
    }
    try {
      setSubmittingAnswer(true)
      let draft = { ...answerDraft, ...draftOverride }
      if (!draft.skipped && currentQuestion.type === "theory" && theoryPanelRef.current) {
        const flushedTranscript = await theoryPanelRef.current.stopRecording()
        if (flushedTranscript.trim()) draft = { ...draft, response: flushedTranscript, skipped: false }
      }
      const payload:AnswerPayload = {
        interviewQuestionId: currentQuestion.interviewQuestionId,
        ...draft,
        timeTaken: Math.max(0, Math.round((Date.now() - timerRef.current) / 1000))
      }
      setQuestionAudioLoading(true)
      const response = await submitAnswer(interviewId, payload)
      setQuestionData({
        question:response.nextQuestion,
        audioUrl: response.questionAudioUrl ?? response.nextQuestionAudioUrl,
        transition: response.transition,
        phase: response.phase
      })
      setAnswerDraft({
        response: "",
        skipped:false
      })
      setProgressData({
        answeredCount:response.answeredQuestions,
        totalQuestions:response.totalQuestions,
      })

      timerRef.current = Date.now()
      setQuestionAudioLoading(false)

      if(response.interviewCompleted == true){
        setInterviewCompleted(true)
        //trigger evaluation
        await handleEvaluateFlow()
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : "An error occurred")
    }finally{
      setQuestionAudioLoading(false)
      setSubmittingAnswer(false)
    }


  }

  function handleSaveDraft() {
    if (!interviewId || !currentQuestion) return;
    const questionId = currentQuestion.interviewQuestionId ?? currentQuestion.id ?? "current";
    sessionStorage.setItem(`mock-made-easy:draft:${interviewId}:${questionId}`, answerDraft.response || "");
  }

 useEffect(() => {
  const initializeInterview = async () => {
    try {
      setError(null)
      setQuestionData({ question: null, audioUrl: null, transition: null, phase: null })
      if(theoryPanelRef.current){
        await theoryPanelRef.current.stopRecording()
      }
      setFetchingQuestion(true)
      setQuestionAudioLoading(true)
      
      const questionData = await fetchCurrentQuestion(parsedInterviewId)
      if (questionData.completed) {
        navigate(`/interview/${id}/summary`)
        return
      }
      setQuestionData({
        question: questionData.firstQuestion,
        audioUrl: questionData.questionAudioUrl ?? questionData.firstQuestionAudioUrl,
        transition: questionData.transition,
        phase: questionData.phase

      })
      timerRef.current = Date.now()
      setAnswerDraft({
        response: "",
        skipped:false
      })
      setProgressData({answeredCount:0, totalQuestions: questionData.totalQuestions})

    } catch (error) {
      setError(error instanceof Error ? error.message : "An error occurred")
    }finally{
      setFetchingQuestion(false)
      setQuestionAudioLoading(false)
    }
  }
  if(id){
    setInterviewId(parsedInterviewId)
    initializeInterview()
  }
 }, [id])

  

  

  return (
    <div className="session-screen bg1">
      <InterviewHeader
        interviewType={interviewType}
        stackLabel={stackLabel}
        difficulty={difficulty}
        interviewId={parsedInterviewId}
        onExit={() => setIsExitOpen(true)}
        isHidden={isHidden}
        onToggleHidden={() => setIsHidden((hidden) => !hidden)}
      />

      {!isHidden && <>
        {interviewError ? <div className="session-error" role="alert">{interviewError}</div> : isFetchingQuestion || !currentQuestion ? <div className="session-loading" role="status"><span className="loading-spinner" />Loading question and audio…</div> : <div className="session-body">
          <QuestionPanel question={currentQuestion} interviewCompleted={interviewCompleted} answerDraft={answerDraft} setAnswerDraft={setAnswerDraft} />
          {currentQuestion.type === "theory" ? <TheoryAnswerPanel answerDraft={answerDraft} setAnswerDraft={setAnswerDraft} handleSubmitAnswer={handleSubmitAnswer} ref={theoryPanelRef} question={currentQuestion} /> : <CodingAnswerPanel answerDraft={answerDraft} setAnswerDraft={setAnswerDraft} question={currentQuestion} />}
          <SessionProgressSidebar answeredCount={answeredCount} totalQuestions={totalQuestions} phase={currentQuestion.phase} />
        </div>}
        <ActionBar onSkip={() => void handleSubmitAnswer({ response: "", skipped: true })} onSaveDraft={handleSaveDraft} onNext={() => void handleSubmitAnswer()} canNext={!!answerDraft?.response?.trim() && !isFetchingQuestion && !isQuestionAudioLoading} busy={isSubmittingAnswer || isEvaluatingPhase || isEvaluatingCode || isFetchingQuestion || isQuestionAudioLoading || !currentQuestion} />
      </>}

      <ExitConfirmationModal
        isOpen={isExitOpen}
        onConfirm={() => navigate("/dashboard")}
        onCancel={() => setIsExitOpen(false)}
      />

      <FollowupModal isOpen={showFollowupDecision} onAnswer={handleAnswerFollowups} onSkip={handleSkipFollowup} />
    </div>
  );
};

/* =========================
   EXIT MODAL
========================= */

const ExitConfirmationModal: React.FC<{
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ isOpen, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  return (
    <div className="session-modal-backdrop" role="presentation">
      <div className="session-modal" role="dialog" aria-modal="true" aria-labelledby="exit-dialog-title">
        <h2 id="exit-dialog-title">Exit interview?</h2><p>Your progress will be saved. You can review this session from your dashboard.</p>
        <div><button type="button" onClick={onCancel}>Keep practicing</button><button type="button" onClick={onConfirm}>Exit interview</button></div>
      </div>
    </div>
  );
};



const FollowupModal:React.FC<{
  isOpen: boolean
  onSkip: () => void;
  onAnswer: () => void
}> = ({isOpen, onAnswer, onSkip}) => {
  if(isOpen == false) return null
  return <div className="session-modal-backdrop"><div className="session-modal" role="dialog" aria-modal="true"><h2>Follow-up questions</h2><p>Based on your response, we have a few follow-up questions for you.</p><div><button type="button" onClick={onSkip}>Skip follow-ups</button><button type="button" onClick={onAnswer}>Answer follow-ups</button></div></div></div>;
}

const SessionProgressSidebar = ({ answeredCount, totalQuestions, phase }: { answeredCount: number; totalQuestions: number; phase: string | null }) => {
  const skippedCount = interviewStore((s: any) => s.skippedCount || 0);
  const currentNumber = Math.min(answeredCount + 1, totalQuestions || 1);
  const remaining = Math.max(0, (totalQuestions || 0) - answeredCount - 1);
  return <aside className="session-progress-panel"><section><p>INTERVIEW PROGRESS</p><div><span>Answered</span><strong>{answeredCount}</strong></div><div><span>Skipped</span><strong>{skippedCount}</strong></div><div><span>Remaining</span><strong>{remaining}</strong></div><div className="session-progress-panel__bar"><i style={{ width: `${totalQuestions ? Math.round(answeredCount / totalQuestions * 100) : 0}%` }} /></div><small>{totalQuestions ? Math.round(answeredCount / totalQuestions * 100) : 0}% complete</small></section><section><p>QUESTIONS</p>{Array.from({ length: totalQuestions || 0 }, (_, index) => <div key={index} className={`session-progress-panel__question ${index + 1 === currentNumber ? "is-current" : index < answeredCount ? "is-answered" : ""}`}><i>{index < answeredCount ? "✓" : index + 1 === currentNumber ? "●" : "○"}</i><span>Question {index + 1}<small>{index < answeredCount ? "Answered" : index + 1 === currentNumber ? "In Progress" : "Pending"}</small></span></div>)}</section><section><p>PHASE</p><strong>{phase || "Technical interview"}</strong></section></aside>;
};
