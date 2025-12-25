import Post from "../models/Post.js"

// ---------------- GET POSTS (HOME + SEARCH) ----------------
export const getPosts = async (req, res) => {
  try {
    const { sort, tag, q } = req.query

    let query = {}

    // Filter by tag
    if (tag) {
      query.tags = tag
    }

    // Search by title or content
    if (q) {
      query.$or = [
        { title: { $regex: q, $options: "i" } },
        { content: { $regex: q, $options: "i" } },
      ]
    }

    let postsQuery = Post.find(query)
      .populate("author", "username")
      .populate({
        path: "comments",
        populate: { path: "author", select: "username" },
      })

    // Sorting
    if (sort === "new") {
      postsQuery = postsQuery.sort({ createdAt: -1 })
    } else if (sort === "top") {
      postsQuery = postsQuery.sort({ upvotes: -1 })
    } else if (sort === "trending") {
      postsQuery = postsQuery.sort({ views: -1 })
    } else {
      // default = hot
      postsQuery = postsQuery.sort({ createdAt: -1 })
    }

    const posts = await postsQuery.exec()
    res.json(posts)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Failed to fetch posts" })
  }
}

// ---------------- CREATE POST ----------------
export const createPost = async (req, res) => {
  try {
    const { title, content, tags, imageUrl } = req.body

    if (!title) {
      return res.status(400).json({ message: "Title is required" })
    }

    const post = await Post.create({
      title,
      content,
      tags: tags ? JSON.parse(tags) : [],
      image: req.file
        ? `/uploads/${req.file.filename}`
        : imageUrl || null,
      author: req.user._id,
    })

    res.status(201).json(post)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// ---------------- DELETE POST ----------------
export const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)

    if (!post) {
      return res.status(404).json({ message: "Post not found" })
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" })
    }

    await post.deleteOne()
    res.json({ message: "Post deleted successfully" })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// ---------------- UPVOTE ----------------
export const upvotePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
    if (!post) return res.status(404).json({ message: "Post not found" })

    post.downvotes.pull(req.user._id)

    if (post.upvotes.includes(req.user._id)) {
      post.upvotes.pull(req.user._id)
    } else {
      post.upvotes.push(req.user._id)
    }

    await post.save()
    res.json(post)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// ---------------- DOWNVOTE ----------------
export const downvotePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
    if (!post) return res.status(404).json({ message: "Post not found" })

    post.upvotes.pull(req.user._id)

    if (post.downvotes.includes(req.user._id)) {
      post.downvotes.pull(req.user._id)
    } else {
      post.downvotes.push(req.user._id)
    }

    await post.save()
    res.json(post)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// ---------------- ADD COMMENT ----------------
export const addComment = async (req, res) => {
  try {
    const { text } = req.body
    if (!text) {
      return res.status(400).json({ message: "Comment text is required" })
    }

    const post = await Post.findById(req.params.id)
    if (!post) return res.status(404).json({ message: "Post not found" })

    post.comments.push({
      text,
      author: req.user._id,
    })

    await post.save()
    res.json(post)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
