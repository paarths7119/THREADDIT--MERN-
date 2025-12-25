import express from "express"
import dotenv from "dotenv"
import cors from "cors"
import path from "path"
import { fileURLToPath } from "url"

import connectDB from "./config/db.js"
import authRoutes from "./routes/auth.js"
import postsRoutes from "./routes/postRoutes.js"
import userRoutes from "./routes/userRoutes.js" // ✅ ADD THIS

dotenv.config()
connectDB()

const app = express()

// -------- Fix __dirname for ES Modules --------
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// -------- Middlewares --------
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
)

// -------- Body Parsers --------
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// -------- Serve Uploaded Images --------
// uploads/ folder must exist in backend root
app.use("/uploads", express.static(path.join(__dirname, "uploads")))

// -------- Routes --------
app.use("/api/auth", authRoutes)
app.use("/api/posts", postsRoutes)
app.use("/api/users", userRoutes) // ✅ PROFILE ROUTE

// -------- Health Check --------
app.get("/", (req, res) => {
  res.send("🚀 Threaddit API running")
})

// -------- Global Error Handler --------
app.use((err, req, res, next) => {
  console.error("🔥 Server Error:", err)
  res.status(500).json({
    message: err.message || "Internal Server Error",
  })
})

// -------- Start Server --------
const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`)
})
