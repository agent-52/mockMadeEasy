import { useState } from "react";
import "../index.css";
import "../utilities.css";
import { Button, ButtonWithImage } from "../components/Button";
import { FcGoogle } from "react-icons/fc";
import { FaGithub } from "react-icons/fa";
import { InputWithLabel } from "../components/Input";
import { Link, useLocation, useNavigate } from "react-router";
import { loginUser, signupUser } from "../api/auth.api";
import { authStore } from "../store/auth.store";
import { BrainCircuit, ChartNoAxesColumnIncreasing, MessageSquareText } from "lucide-react";

const AuthScreen = () => {
  const [mode, setMode] = useState("login");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [inputValues, setInputValues] = useState({ email: "", password: "", name: "" });
  const { setIsAuthenticated, setIsChecking } = authStore() as { isAuthenticated: boolean; setIsAuthenticated: (value: boolean) => void; setIsChecking: (value: boolean) => void };
  const location = useLocation();
  const navigate = useNavigate();
  const from = location.state?.from?.pathname || "/dashboard";
  const authBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";
  const isLogin = mode === "login";

  function changeMode() {
    setSubmitError("");
    setMode((current) => current === "login" ? "signup" : "login");
  }

  function handleInput(e: React.ChangeEvent<HTMLInputElement>) {
    setInputValues((current) => ({ ...current, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(event?: React.FormEvent) {
    event?.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError("");
    try {
      const response = isLogin
        ? await loginUser({ email: inputValues.email, password: inputValues.password })
        : await signupUser({ email: inputValues.email, password: inputValues.password, name: inputValues.name });
      if (response.status === 200) {
        if (isLogin) {
          setIsAuthenticated(true);
          setIsChecking(false);
          navigate(from);
        } else {
          setMode("login");
          setSubmitError("Account created. Sign in to continue.");
        }
      }
    } catch (error) {
      setSubmitError((error as any)?.response?.data?.message || (isLogin ? "Could not sign in. Check your details and try again." : "Could not create your account. Please try again."));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-design" aria-label="Sign in to MockMadeEasy">
      <section className="auth-design__story">
        <Link to="/" className="auth-design__brand"><img src="/images/logo.png" alt="" /><span>MockMadeEasy</span></Link>
        <div className="auth-design__intro">
          <p className="auth-design__eyebrow">INTERVIEW PREPARATION, REIMAGINED</p>
          <h1>Practice Like It’s<br />The Real Interview.</h1>
          <p className="auth-design__description">Prepare for technical interviews with AI-powered mock interviews, realistic evaluations, coding challenges, and detailed performance reports.</p>
        </div>
        <div className="auth-design__features">
          <div className="auth-design__feature"><span><BrainCircuit size={19} /></span><div><strong>AI Interviewer</strong><p>Conduct realistic technical interviews with adaptive follow-up questions.</p></div></div>
          <div className="auth-design__feature"><span><MessageSquareText size={19} /></span><div><strong>Detailed AI Feedback</strong><p>Receive communication, technical depth, and confidence analysis.</p></div></div>
          <div className="auth-design__feature"><span><ChartNoAxesColumnIncreasing size={19} /></span><div><strong>Track Your Progress</strong><p>View long-term analytics, strengths, weaknesses, and interview readiness.</p></div></div>
        </div>
        <blockquote className="auth-design__quote"><div aria-label="5 out of 5 stars">★★★★★</div><p>“MockMadeEasy helped me become far more confident before interviews.”</p><cite>— SOFTWARE ENGINEER</cite></blockquote>
      </section>

      <section className="auth-design__form-side">
        <div className="auth-design__form-card">
          <header><h2>{isLogin ? "Welcome back" : "Create your account"}</h2><p>{isLogin ? "Continue your interview preparation." : "Start building your interview confidence."}</p></header>
          <div className="auth-design__oauth">
            <ButtonWithImage className="auth-design__outline-button" paddingX={12} paddingY={11} text="Continue with Google" icon={<FcGoogle size={19} />} onClickFn={() => { window.location.href = `${authBaseUrl}/api/auth/google`; }} disabled={isSubmitting} />
            <ButtonWithImage className="auth-design__outline-button" paddingX={12} paddingY={11} text="Continue with GitHub" icon={<FaGithub size={18} />} onClickFn={() => { window.location.href = `${authBaseUrl}/api/auth/github`; }} disabled={isSubmitting} />
          </div>
          <div className="auth-design__divider"><span />OR<span /></div>
          <form className="auth-design__form" onSubmit={(event) => void handleSubmit(event)}>
            {!isLogin && <InputWithLabel name="name" type="text" placeHolder="Your name" labelName="Name" onChangeFn={handleInput} />}
            <InputWithLabel name="email" type="email" placeHolder="you@example.com" labelName="Email" onChangeFn={handleInput} />
            <InputWithLabel name="password" type="password" placeHolder="Enter your password" labelName="Password" onChangeFn={handleInput} />
            {isLogin && <div className="auth-design__form-meta"><label><input type="checkbox" /> Remember this device</label><button type="button" onClick={() => setSubmitError("For password help, contact support or create a new account.")}>Forgot password?</button></div>}
            <Button text={isLogin ? "Sign In" : "Create Account"} className="auth-design__submit" paddingX={16} paddingY={12} onClickFn={() => {}} disabled={isSubmitting} loading={isSubmitting} />
            {submitError && <p className="auth-design__message" role={submitError.startsWith("Account created") ? "status" : "alert"}>{submitError}</p>}
          </form>
          <p className="auth-design__switch">{isLogin ? "Don’t have an account?" : "Already have an account?"} <button type="button" onClick={changeMode}>{isLogin ? "Create one" : "Sign in"}<span aria-hidden="true">→</span></button></p>
        </div>
      </section>
    </main>
  );
};

export { AuthScreen };
