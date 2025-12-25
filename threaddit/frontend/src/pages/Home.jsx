import React, { useEffect, useState, useContext, useCallback } from "react"
import { useLocation } from "react-router-dom"
import {
  Plus,
  Flame,
  Sparkles,
  TrendingUp,
  Clock,
  Filter,
  Users,
  AlertCircle,
} from "lucide-react"
import API from "../api"
import PostCard from "../components/PostCard"
import PostForm from "../components/PostForm"
import { AuthContext } from "../context/authContext"

export default function Home() {
  const { user } = useContext(AuthContext)

  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState("hot")
  const [showCreatePost, setShowCreatePost] = useState(false)
  const [filterTag, setFilterTag] = useState(null)
  const [error, setError] = useState(null)

  const location = useLocation()
  const searchQuery = new URLSearchParams(location.search).get("q")

  // ✅ FIX: memoized function
  const loadPosts = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const res = await API.get("/posts", {
        params: {
          sort: sortBy,
          tag: filterTag,
          q: searchQuery || "",
        },
      })

      setPosts(res.data)
    } catch (err) {
      setError("Failed to load posts")
    } finally {
      setLoading(false)
    }
  }, [sortBy, filterTag, searchQuery])

  // ✅ FIXED useEffect
  useEffect(() => {
    loadPosts()
  }, [loadPosts])

  const popularTags = ["javascript", "react", "python", "web-dev", "tech"]

  return (
    <div className="bg-gradient-to-br from-gray-50 via-orange-50/20 to-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* FEED */}
        <main className="lg:col-span-8 space-y-4">

          {user && (
            <div
              onClick={() => setShowCreatePost(true)}
              className="bg-gradient-to-r from-white to-orange-50/50
                         border-2 border-orange-200 rounded-xl p-5
                         flex items-center gap-4 cursor-pointer
                         hover:shadow-lg hover:border-orange-300 transition-all"
            >
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600
                              text-white rounded-full flex items-center justify-center
                              font-bold text-lg shadow-md">
                {user.username?.[0]?.toUpperCase()}
              </div>

              <div className="flex-1 bg-white border border-gray-200 rounded-full
                              px-5 py-3 text-gray-500 shadow-sm">
                Create a post…
              </div>

              <div className="bg-orange-500 p-2 rounded-full text-white shadow-md">
                <Plus className="w-5 h-5" />
              </div>
            </div>
          )}

          {showCreatePost && (
            <PostForm
              onCreate={() => {
                setShowCreatePost(false)
                loadPosts()
              }}
              onClose={() => setShowCreatePost(false)}
            />
          )}

          {/* SORT BAR */}
          <div className="bg-white rounded-xl border-2 border-gray-200
                          p-3 flex justify-between items-center shadow-sm">
            <div className="flex gap-2">
              {[
                ["hot", "Hot", Flame],
                ["new", "New", Sparkles],
                ["top", "Top", TrendingUp],
                ["trending", "Trending", Clock],
              ].map(([key, label, Icon]) => (
                <button
                  key={key}
                  onClick={() => setSortBy(key)}
                  className={`px-5 py-2.5 rounded-lg flex items-center gap-2
                              font-medium transition-all ${
                                sortBy === key
                                  ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-md"
                                  : "hover:bg-gray-100 text-gray-700"
                              }`}
                >
                  <Icon className="w-4 h-4" /> {label}
                </button>
              ))}
            </div>

            <button className="p-2 hover:bg-gray-100 rounded-lg">
              <Filter className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 p-4 rounded-lg flex gap-2 text-red-700">
              <AlertCircle />
              {error}
            </div>
          )}

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-40 bg-white rounded-xl animate-pulse" />
              ))}
            </div>
          ) : posts.length > 0 ? (
            posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                currentUser={user}
                onUpdate={loadPosts}
              />
            ))
          ) : (
            <div className="bg-white rounded-xl p-12 text-center text-gray-500">
              No posts found
            </div>
          )}
        </main>

        {/* SIDEBAR */}
        <aside className="lg:col-span-4 hidden lg:block space-y-6 sticky top-20">
          <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white">
            <h3 className="font-bold text-xl mb-3">Welcome to Threaddit</h3>
            <p className="text-orange-50 mb-5">
              Join millions sharing ideas, asking questions, and exploring communities worldwide.
            </p>
            {user && (
              <button
                onClick={() => setShowCreatePost(true)}
                className="w-full bg-white text-orange-600 py-3 rounded-full font-semibold hover:bg-orange-50"
              >
                Create Post
              </button>
            )}
          </div>

          <div className="bg-white rounded-xl border-2 border-gray-200 shadow-sm p-5">
            <h3 className="font-bold text-lg mb-4">Popular Tags</h3>
            <div className="flex flex-wrap gap-2">
              {popularTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setFilterTag(tag)}
                  className="px-4 py-2 rounded-full bg-gray-100 hover:bg-orange-100"
                >
                  #{tag}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border-2 border-gray-200 shadow-sm p-5">
            <h3 className="font-bold text-lg mb-4">Trending Communities</h3>
            <ul className="space-y-3">
              {[
                { name: "t/Technology", members: "2.4M" },
                { name: "t/Programming", members: "1.8M" },
                { name: "t/Science", members: "3.1M" },
                { name: "t/Gaming", members: "4.2M" },
              ].map((c) => (
                <li key={c.name} className="flex justify-between hover:bg-gray-50 p-2 rounded">
                  <div>
                    <div className="font-semibold">{c.name}</div>
                    <div className="text-xs text-gray-500">{c.members} members</div>
                  </div>
                  <TrendingUp className="w-4 h-4 text-orange-500" />
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  )
}
