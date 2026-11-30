# AI Mock Interview Platform

An AI-powered platform that simulates real technical interviews with voice interaction, evaluates responses, and provides detailed feedback with performance analytics.

## 🚀 Demo
- Live: https://mock-made-easy.vercel.app/

## 📸 Screenshots

### Landing page

![MockMadeEasy landing page](docs/screenshots/landing-page.png)

### Dashboard and analytics

![MockMadeEasy dashboard and analytics](docs/screenshots/dashboard-analytics.png)

### Interview setup

![MockMadeEasy interview setup](docs/screenshots/interview-setup.png)

### Interview session

![MockMadeEasy interview session with recording](docs/screenshots/interview-session-recording.png)

![MockMadeEasy interview session with transcript](docs/screenshots/interview-session-transcript.png)

### Interview review

![MockMadeEasy interview review](docs/screenshots/interview-review.png)

## ❓ Problem
Most candidates struggle with interviews due to lack of realistic practice and structured feedback. Existing platforms are either static or lack real-time evaluation.

## 💡 Solution

This platform simulates real interview environments using AI:
- Voice-based interaction (like real interviews)
- Dynamic question flow
- AI evaluation with detailed feedback
- Performance tracking dashboard

## ✨ Features

- 🎤 AI voice interviewer (TTS + STT)
- 🧠 AI-based answer evaluation
- 📊 Performance analytics dashboard
- 🧩 Dynamic question generation

## 🛠 Tech Stack

Frontend:
- React

Backend:
- Express

Database:
- PostgreSQL
- Prisma ORM

AI & Voice:
- Groq api
- Deepgram (Speech-to-Text)
- TTS Service

## 🏗 Architecture

- Client sends audio → Backend
- Backend processes via STT (Deepgram)
- Text sent to AI evaluation service
- AI returns structured feedback
- Stored in PostgreSQL
- Dashboard visualizes performance

## 🧪 Run Locally

```bash
git clone https://github.com/your-repo
cd project

npm install
npm run dev
```
## 🚧 Roadmap

- CV-based interview generation
- Coding question evaluation
- Real-time follow-up questions
- Self-hosted Whisper integration

## ⚖️ Tradeoffs

- Used external STT (Deepgram) for MVP instead of Whisper due to latency constraints

## 👤 Author

Abhay Bhadauriya  
GitHub: https://github.com/agent-52
