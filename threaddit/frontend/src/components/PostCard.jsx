import React, { useState } from "react"
import {
  ArrowUp,
  ArrowDown,
  MessageSquare,
  Share2,
  Bookmark,
  MoreHorizontal,
  Flag,
  Eye,
  Trash2,
} from "lucide-react"
import API from "../api"

const BACKEND_URL =
  import.meta.env.VITE_BACKEND_URL || "http://localhost:5000"

export default function PostCard({ post, onUpdate, currentUser }) {
  const [comment, setComment] = useState("")
  const [showComments, setShowComments] = useState(false)
  const [userVote, setUserVote] = useState(null)
  const [showOptions, setShowOptions] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const isOwner = currentUser?.id === post.author?._id

  // ---------------- VOTING ----------------
  const upvote = async () => {
    await API.post(`/posts/${post._id}/upvote`)
    setUserVote(userVote === "up" ? null : "up")
    onUpdate()
  }

  const downvote = async () => {
    await API.post(`/posts/${post._id}/downvote`)
    setUserVote(userVote === "down" ? null : "down")
    onUpdate()
  }

  // ---------------- DELETE ----------------
  const deletePost = async () => {
    if (!window.confirm("Delete this post?")) return
    setIsDeleting(true)
    await API.delete(`/posts/${post._id}`)
    setIsDeleting(false)
    setShowOptions(false)
    onUpdate()
  }

  // ---------------- COMMENT ----------------
  const submitComment = async (e) => {
    e.preventDefault()
    if (!comment.trim()) return

    setIsSubmitting(true)
    await API.post(`/posts/${post._id}/comments`, { text: comment })
    setComment("")
    setIsSubmitting(false)
    onUpdate()
  }

  const totalVotes =
    (post.upvotes?.length || 0) - (post.downvotes?.length || 0)

  return (
    <div className="bg-white rounded-xl border border-gray-200 mb-4">
      <div className="flex">
        {/* Votes */}
        <div className="flex flex-col items-center bg-gray-50 px-4 py-4 rounded-l-xl">
          <button onClick={upvote}>
            <ArrowUp className={`w-6 h-6 ${userVote === "up" ? "text-orange-500" : "text-gray-400"}`} />
          </button>
          <span className="font-bold text-sm">{totalVotes}</span>
          <button onClick={downvote}>
            <ArrowDown className={`w-6 h-6 ${userVote === "down" ? "text-blue-500" : "text-gray-400"}`} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 p-4">
          {/* Header */}
          <div className="flex justify-between mb-2">
            <div className="text-xs text-gray-500">
              <span className="font-medium text-gray-700">
                u/{post.author?.username}
              </span>{" "}
              • {new Date(post.createdAt).toLocaleDateString()}
            </div>

            <div className="relative">
              <button onClick={() => setShowOptions(!showOptions)}>
                <MoreHorizontal className="w-5 h-5" />
              </button>

              {showOptions && (
                <div className="absolute right-0 mt-2 bg-white border rounded-lg shadow z-10">
                  {isOwner && (
                    <button
                      onClick={deletePost}
                      className="flex gap-2 px-4 py-2 text-red-600 hover:bg-red-50 w-full"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  )}
                  <button className="flex gap-2 px-4 py-2 hover:bg-gray-50 w-full">
                    <Flag className="w-4 h-4" />
                    Report
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Title */}
          <h2 className="text-xl font-semibold mb-2">{post.title}</h2>

          {/* Content */}
          {post.content && (
            <p className="text-gray-700 mb-3 whitespace-pre-wrap">
              {post.content}
            </p>
          )}

          {/* Image */}
          {post.image && (
            <img
              src={`${BACKEND_URL}${post.image}`}
              className="rounded-lg mb-3 max-h-96 w-full object-cover"
            />
          )}

          {/* Actions */}
          <div className="flex gap-4 text-gray-500">
            <button
              onClick={() => setShowComments(!showComments)}
              className="flex gap-1 hover:text-orange-500"
            >
              <MessageSquare className="w-5 h-5" />
              {post.comments?.length || 0} Comments
            </button>
            <Share2 className="w-5 h-5" />
            <Bookmark className="w-5 h-5" />
          </div>

          {/* COMMENTS SECTION */}
          {showComments && (
            <div className="mt-4 border-t pt-4 space-y-4">

              {/* Existing Comments */}
              {post.comments?.length > 0 ? (
                post.comments.map((c, i) => (
                  <div key={i} className="bg-gray-50 p-3 rounded-lg">
                    <div className="text-xs text-gray-500 mb-1">
                      u/{c.author?.username || "user"} •{" "}
                      {new Date(c.createdAt).toLocaleString()}
                    </div>
                    <p className="text-sm text-gray-700">{c.text}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-400">
                  No comments yet. Be the first!
                </p>
              )}

              {/* Comment Form */}
              <form onSubmit={submitComment}>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows="3"
                  placeholder="Write a comment..."
                  className="w-full border rounded-lg p-3"
                />
                <div className="flex justify-end mt-2">
                  <button
                    type="submit"
                    disabled={!comment.trim() || isSubmitting}
                    className="bg-orange-500 text-white px-4 py-2 rounded-full"
                  >
                    {isSubmitting ? "Posting..." : "Comment"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
