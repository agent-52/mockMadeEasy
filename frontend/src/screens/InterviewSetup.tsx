import React, { useEffect, useState } from "react";
import "../interviewSetup.css";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "../components/Button";
import { interviewStore } from "../store/interview.store";
import { Link, useNavigate } from "react-router";
import {
  getSubjects,
  getTopicBySubject,
  previewInterview,
  type PreviewPayload,
} from "../api/interview.api";

/* =========================
   TYPES
========================= */

type InterviewType = "frontend" | "backend" | "fullstack" | "dsa";
type Difficulty = "easy" | "medium" | "hard";

type Subject = {
  id: number;
  title: string;
  category: "frontend" | "backend" | "database" | "dsa";
};

type Topic = {
  id: number;
  name: string;
};

/* =========================
   INTERVIEW SETUP
========================= */

export const InterviewSetup: React.FC = () => {
  const navigate = useNavigate();

  const [interviewType, setInterviewType] = useState<InterviewType | null>(
    null
  );

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);

  const [selectedSubjects, setSelectedSubjects] = useState<number[]>([]);
  const [selectedTopics, setSelectedTopics] = useState<number[]>([]);

  const [topicsExpanded, setTopicsExpanded] = useState(false);

  const [difficulty, setDifficulty] = useState<Difficulty>("medium");

  const [questionCount, setQuestionCount] = useState<number>(4);

  const [includeIntro, setIncludeIntro] = useState(false);
  const [includeDSA, setIncludeDSA] = useState(false);
  const [isLoadingSubjects, setIsLoadingSubjects] = useState(true);
  const [isLoadingTopics, setIsLoadingTopics] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [loadError, setLoadError] = useState("");
  const voiceEnabled = interviewStore((s: any) => s.voiceEnabled);
  const setVoiceEnabled = interviewStore((s: any) => s.setVoiceEnabled);

  /* =========================
     LOAD SUBJECTS
  ========================= */

  useEffect(() => {
    async function loadSubjects() {
      try {
        const data = await getSubjects();
        setSubjects(data);
      } catch (err) {
        setLoadError("Could not load interview subjects. Please refresh and try again.");
      } finally {
        setIsLoadingSubjects(false);
      }
    }

    loadSubjects();
  }, []);

  /* =========================
     LOAD TOPICS
  ========================= */

  useEffect(() => {
    let active = true;
    async function loadTopics() {
      if (selectedSubjects.length === 0) {
        setTopics([]);
        setIsLoadingTopics(false);
        return;
      }
      setIsLoadingTopics(true);
      try {
        const groups = await Promise.all(selectedSubjects.map(getTopicBySubject));
        if (active) setTopics(groups.flat());
      } catch {
        if (active) setLoadError("Could not load topics for this selection.");
      } finally {
        if (active) setIsLoadingTopics(false);
      }
    }

    loadTopics();
    return () => { active = false; };
  }, [selectedSubjects, subjects]);

  /* =========================
     INCLUDE DSA
  ========================= */

  useEffect(() => {
    const dsaSubject = subjects.find((s) => s.category === "dsa");
    if (!dsaSubject) return;
    if (interviewType === "dsa") {
      setSelectedSubjects((previous) => previous.length === 1 && previous[0] === dsaSubject.id ? previous : [dsaSubject.id]);
      return;
    }
    setSelectedSubjects((previous) => includeDSA
      ? (previous.includes(dsaSubject.id) ? previous : [...previous, dsaSubject.id])
      : previous.filter((id) => id !== dsaSubject.id));
  }, [includeDSA, interviewType, subjects]);

  /* =========================
     HELPERS
  ========================= */
  
  function resetBelowType(type: InterviewType) {
    setInterviewType(type);
    setSelectedSubjects([]);
    setSelectedTopics([]);
    setTopics([]);
    setTopicsExpanded(false);
  }

  function toggleTopic(topicId: number) {
    setSelectedTopics((prev) =>
      prev.includes(topicId)
        ? prev.filter((id) => id !== topicId)
        : [...prev, topicId]
    );
  }

  function selectSubject(subjectId: number) {
    if (!subjectId) return;
    const subject = subjects.find((item) => item.id === subjectId);
    if (!subject) return;
    setSelectedSubjects((previous) => {
      const categoryIds = previous.filter((id) => subjects.find((item) => item.id === id)?.category === subject.category);
      const keepOtherCategories = previous.filter((id) => subjects.find((item) => item.id === id)?.category !== subject.category);
      return categoryIds.includes(subjectId) ? keepOtherCategories : [...keepOtherCategories, subjectId];
    });
    setSelectedTopics([]);
  }

  function canStart() {
    return !!interviewType && selectedSubjects.length > 0 && Number.isInteger(questionCount) && questionCount > 0 && !isLoadingSubjects && !isLoadingTopics;
  }

  /* =========================
     PREVIEW INTERVIEW
  ========================= */

  async function handlePreview() {
    if (!canStart() || isPreviewing) return;

    const subjectNames = selectedSubjects
    .map((id) => subjects.find((s) => s.id === id)?.title)
    .filter(Boolean) as string[];

    const payload: PreviewPayload = {
      roleType: interviewType,
      subjects: subjectNames,
      topicIds: selectedTopics,
      difficulty,
      questionCount,
      includeIntro,
    };

    try {
      setIsPreviewing(true);
      setLoadError("");
      const preview = await previewInterview(payload);
      navigate("/interview/confirmation", {
        state: {
          preview,
          payload,
          topicNames: selectedTopics.map((id) => topics.find((topic) => topic.id === id)?.name).filter(Boolean),
        },
      });
    } catch (error) {
      setLoadError("Could not prepare this interview. Check the selections and try again.");
    } finally {
      setIsPreviewing(false);
    }
  }

  /* =========================
     SUBJECT FILTERS
  ========================= */

  const roleSubjects = interviewType === "frontend"
    ? subjects.filter((subject) => subject.category === "frontend")
    : interviewType === "backend"
      ? subjects.filter((subject) => subject.category === "backend")
      : interviewType === "dsa"
        ? subjects.filter((subject) => subject.category === "dsa")
        : subjects.filter((subject) => subject.category !== "dsa");

  /* =========================
     RENDER
  ========================= */

  return (
    <main className="setup-design">
      <header className="setup-design__intro"><p>NEW INTERVIEW</p><h1>Start a New Interview</h1><span>Configure your interview exactly like a real technical interview.</span></header>
      <div className="setup-design__columns">
        <div className="setup-design__main">
          <section className="setup-card">
            <header><h2>Interview Role</h2><p>Select the role you want to prepare for.</p></header>
            <div className="setup-design__roles">
              {([
                ["frontend", "Frontend", "HTML, CSS, JavaScript, React & UI patterns", "</>"],
                ["backend", "Backend", "APIs, databases, server architecture", "▤"],
                ["fullstack", "Full Stack", "End-to-end product engineering", "◈"],
                ["dsa", "DSA", "Algorithms, data structures & problem solving", "01"],
              ] as const).map(([value, label, description, icon]) => (
                <button type="button" key={value} aria-pressed={interviewType === value} className={`setup-role ${interviewType === value ? "is-selected" : ""}`} onClick={() => resetBelowType(value)}>
                  <span className="setup-role__icon">{icon}</span><strong>{label}</strong><small>{description}</small>
                </button>
              ))}
            </div>
          </section>

          <section className="setup-card">
            <header><h2>Difficulty</h2><p>Set the challenge level for your session.</p></header>
            <div className="setup-segmented" role="group" aria-label="Difficulty">
              {(["easy", "medium", "hard"] as const).map((value) => <button type="button" key={value} aria-pressed={difficulty === value} className={difficulty === value ? "is-selected" : ""} onClick={() => setDifficulty(value)}>{value[0].toUpperCase() + value.slice(1)}</button>)}
            </div>
            <div className="setup-level-note"><div><small>LEVEL</small><strong>{difficulty === "easy" ? "Entry-level" : difficulty === "hard" ? "Senior-level" : "Mid-level"}</strong></div><div><small>TARGET</small><strong>Product companies</strong></div></div>
          </section>

          <section className="setup-card">
            <header><h2>Subjects</h2><p>Choose one or more areas you want to be interviewed on.</p></header>
            {isLoadingSubjects ? <p role="status">Loading interview subjects…</p> : !interviewType ? <p className="setup-empty">Choose an interview role to see relevant subjects.</p> : <div className="setup-design__subjects">
              {roleSubjects.map((subject) => <button type="button" key={subject.id} aria-pressed={selectedSubjects.includes(subject.id)} className={`setup-chip ${selectedSubjects.includes(subject.id) ? "is-selected" : ""}`} onClick={() => selectSubject(subject.id)}>{subject.title}</button>)}
            </div>}
            {isLoadingTopics && <p role="status" className="setup-inline-status">Loading topics…</p>}
            {topics.length > 0 && <div className="setup-topics"><button type="button" className="setup-topics__toggle" aria-expanded={topicsExpanded} onClick={() => setTopicsExpanded((open) => !open)}>Select specific topics (optional){topicsExpanded ? <ChevronDown size={17} /> : <ChevronRight size={17} />}</button>{topicsExpanded && <div className="setup-design__subjects">{topics.map((topic) => <button type="button" key={topic.id} aria-pressed={selectedTopics.includes(topic.id)} className={`setup-chip ${selectedTopics.includes(topic.id) ? "is-selected" : ""}`} onClick={() => toggleTopic(topic.id)}>{topic.name}</button>)}</div>}</div>}
          </section>

          <section className="setup-card">
            <header><h2>Interview Settings</h2><p>Fine-tune how your session runs.</p></header>
            <div className="setup-design__settings">
              <label><small>NUMBER OF QUESTIONS</small><input aria-label="Number of questions" type="number" min={1} step={1} value={questionCount} onChange={(event) => setQuestionCount(Number(event.target.value))} /></label>
              <div><small>ESTIMATED DURATION</small><div className="setup-static-value">{questionCount > 0 ? `${questionCount * 5} Minutes` : "Choose a question count"}</div></div>
              <label><small>LANGUAGE</small><select value="English" disabled><option>English</option></select></label>
              <div><small>INTERVIEW MODE</small><div className="setup-static-value">Adaptive</div></div>
            </div>
            <label className="setup-toggle-row"><span><strong>Introductory Conversation</strong><small>Start with light conversational questions before technical ones.</small></span><input type="checkbox" checked={includeIntro} onChange={(event) => setIncludeIntro(event.target.checked)} /></label>
            <label className="setup-toggle-row"><span><strong>Voice Enabled</strong><small>Read questions aloud using AI voice.</small></span><input type="checkbox" checked={voiceEnabled} onChange={(event) => setVoiceEnabled(event.target.checked)} /></label>
            <label className="setup-dsa-toggle"><input type="checkbox" checked={includeDSA} onChange={(event) => setIncludeDSA(event.target.checked)} disabled={interviewType === "dsa"} /><span>Include DSA questions</span></label>
          </section>
        </div>

        <aside className="setup-summary setup-card">
          <p className="setup-design__eyebrow">CONFIGURATION SUMMARY</p>
          <dl>
            <div><dt>Role</dt><dd>{interviewType ? interviewType === "dsa" ? "DSA" : interviewType[0].toUpperCase() + interviewType.slice(1) : "Not selected"}</dd></div>
            <div><dt>Difficulty</dt><dd>{difficulty[0].toUpperCase() + difficulty.slice(1)}</dd></div>
            <div><dt>Subjects</dt><dd>{selectedSubjects.length ? selectedSubjects.map((id) => subjects.find((subject) => subject.id === id)?.title).filter(Boolean).join(", ") : "None selected"}</dd></div>
            <div><dt>Duration</dt><dd>{questionCount * 5} minutes</dd></div>
            <div><dt>Mode</dt><dd>Adaptive</dd></div>
            <div><dt>Voice</dt><dd>{voiceEnabled ? "Enabled" : "Disabled"}</dd></div>
          </dl>
          <div className="setup-summary__metrics"><div><span>Est. Questions</span><strong>~{questionCount}</strong></div><div><span>Interview Time</span><strong>{questionCount * 5} <small>min</small></strong></div></div>
          {loadError && <p role="alert" className="setup-error">{loadError}</p>}
          <button type="button" className="setup-start-button" disabled={!canStart() || isPreviewing} onClick={() => void handlePreview()}>{isPreviewing && <span className="loading-spinner" aria-hidden="true" />}{isPreviewing ? "Preparing…" : "▷  Start Interview"}</button>
          <p className="setup-summary__note">Estimated interview begins immediately.</p>
          <div className="setup-summary__benefits"><article><strong>Real Interview Experience</strong><p>Questions are dynamically generated based on your role and difficulty to simulate actual interview conditions.</p></article><article><strong>AI Evaluation</strong><p>Your responses are evaluated in real-time by our AI model trained on thousands of real interview transcripts.</p></article><article><strong>Detailed Performance Report</strong><p>Receive a full breakdown of your performance including strengths, gaps, and actionable improvement areas.</p></article></div>
        </aside>
      </div>
    </main>
  );
};
