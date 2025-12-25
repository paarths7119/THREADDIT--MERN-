import User from "../models/User.js"
import Post from "../models/Post.js"

export const getUserProfile = async (req, res) => {
  const user = await User.findOne({ username: req.params.username }).select("-password")
  if (!user) return res.status(404).json({ message: "User not found" })

  const posts = await Post.find({ author: user._id })
    .populate("author", "username")
    .sort({ createdAt: -1 })

  res.json({ user, posts })
}
