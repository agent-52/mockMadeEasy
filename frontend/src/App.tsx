import "./index.css";
import "./utilities.css";
import "./App.css";
import "./components/landingPage/landingRefresh.css";

import { useEffect } from "react";
import { interviewStore } from "./store/interview.store";

import { SocialProof } from "./components/landingPage/SocialProof";
import { Hero } from "./components/landingPage/Hero";
import { Problem } from "./components/landingPage/Problem";
import { Solution } from "./components/landingPage/Solution";
import { HowItWorks } from "./components/landingPage/HowItWorks";
import { ProductShowcase } from "./components/landingPage/ProductShowcase";
import { FeatureGrid } from "./components/landingPage/FeatureGrid";
import { Analytics } from "./components/landingPage/Analytics";
import { QuestionReview } from "./components/landingPage/QuestionReview";
import { Testimonials } from "./components/landingPage/Testimonials";
import { Pricing } from "./components/landingPage/Pricing";
import { FAQ } from "./components/landingPage/FAQ";
import { FinalCTA } from "./components/landingPage/FinalCtal";
import { Footer } from "./components/landingPage/Footer";
import Navbar from "./components/landingPage/Navbar";

export default function App() {
  useEffect(() => {
    const unlock = () => {
      const audio = new Audio();

      audio.src = "data:audio/mp3;base64,//uQxAAAAAAAAAAAAAAAAAAAA..."; // tiny silent audio
      audio.play().catch(() => {});

      (interviewStore.getState() as any).setAudioUnlocked?.(true);

      window.removeEventListener("click", unlock);
    };

    window.addEventListener("click", unlock);

    return () => window.removeEventListener("click", unlock);
  }, []);


  return (
    <div>
      <Navbar />
      <Hero />
      <SocialProof />
      <Problem />
      <Solution />
      <HowItWorks />
      <ProductShowcase />
      <FeatureGrid />
      <Analytics />
      <QuestionReview />
      <Testimonials />
      <Pricing />
      <FAQ />
      <FinalCTA />
      <Footer />
    </div>
  );
}
