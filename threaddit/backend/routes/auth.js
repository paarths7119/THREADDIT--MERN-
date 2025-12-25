import express from "express"
import { register, login } from "../controllers/authController.js"
import auth from "../middleware/auth.js"

const router = express.Router()

// -------- AUTH ROUTES --------

// Register user
router.post("/register", register)

// Login user
router.post("/login", login)

// Get current logged-in user
router.get("/me", auth, (req, res) => {
  res.json(req.user)
})

export default router
