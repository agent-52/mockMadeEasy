import Groq from "groq-sdk";
import { GROQ_API_KEY } from "../../config/env";

const groq = new Groq({
    apiKey: GROQ_API_KEY
})

// Keep all evaluation calls on an active model, rather than deprecated IDs.
export const GROQ_EVALUATION_MODEL = process.env.GROQ_EVALUATION_MODEL || "openai/gpt-oss-120b"
export{groq}
