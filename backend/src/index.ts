import express from "express"
import { mainRouter } from "./routes/main"
import cookieParser from "cookie-parser"
import http from "http"
import "./websocket/transcript/speechServer"
import { setupWebSocket } from "./websocket/transcript/speechServer"
import cors from 'cors';

const app = express()
const allowedOrigins = new Set([
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://mock-made-easy.vercel.app",
    ...(process.env.FRONTEND_URL ? [new URL(process.env.FRONTEND_URL).origin] : [])
])
app.use(cors({
    credentials: true,
    origin: (origin, callback) => {
        if (!origin) return callback(null, true)
        if (allowedOrigins.has(origin)) return callback(null, true)
        try {
            const parsed = new URL(origin)
            return callback(null, parsed.protocol === "http:" && (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1"))
        } catch {
            return callback(null, false)
        }
    }
}))

app.use(express.json())
app.use(cookieParser())

app.use("/api", mainRouter)

const server = http.createServer(app)

setupWebSocket(server)

server.listen(3000, () =>{
    console.log("app listning on port 3000")
})

export {server}
