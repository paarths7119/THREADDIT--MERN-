import express from "express"
import Post from "../models/Post.js"
import auth from "../middleware/auth.js"
import upload from "../middleware/upload.js"

import {
  createPost,
  deletePost,
  upvotePost,
  downvotePost,
  addComment,
} from "../controllers/postController.js"

const router = express.Router()

// ✅ TEST ROUTE (VERY IMPORTANT)
router.get("/test", (req, res) => {
  res.json({ message: "Posts route working" })
})

// ✅ GET ALL POSTS
router.get("/", async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("author", "username email")
      .sort({ createdAt: -1 })

    res.json(posts)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// CREATE POST
router.post("/", auth, upload.single("image"), createPost)

// DELETE POST
router.delete("/:id", auth, deletePost)

// VOTES
router.post("/:id/upvote", auth, upvotePost)
router.post("/:id/downvote", auth, downvotePost)

// COMMENTS
router.post("/:id/comments", auth, addComment)

export default router
