import { useEffect, useState } from "react";

export const CodingAnswerPanel= ({answerDraft, setAnswerDraft, question}:{answerDraft:any, setAnswerDraft:any, question:any}) => {
  const [code, setCode] = useState(question?.starterCode || "");
  const [selectedLanguage, setSelectedLanguage] = useState("python")

  useEffect(() => {
    const initialCode = question?.starterCode || "";
    setCode(initialCode);
    setSelectedLanguage("python");
    setAnswerDraft({ response: initialCode, language: "python", skipped: false });
  }, [question?.interviewQuestionId, setAnswerDraft]);

  return (
    <div className="answer-panel">
      <label htmlFor="coding-language">Language</label>
      <select id="coding-language" value={selectedLanguage} onChange={(event) => {
        const language = event.target.value;
        setSelectedLanguage(language);
        setAnswerDraft({ response: code, language, skipped: false });
      }}>
        <option value="python">Python</option>
        <option value="node">Node.js</option>
        <option value="cpp">C++</option>
      </select>
      <textarea
        value={code}
        onChange={e => {
          const value = e.target.value
          setCode(value)
          setAnswerDraft({
            response:value,
            language: selectedLanguage,
            skipped:false
          })
        }}
        placeholder="Write your code here..."
      />
    </div>
  );
};
