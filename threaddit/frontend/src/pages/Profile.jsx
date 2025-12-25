import React, { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import API from "../api"
import PostCard from "../components/PostCard"

export default function Profile() {
  const { username } = useParams()
  const [user, setUser] = useState(null)
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await API.get(`/users/${username}`)
        setUser(res.data.user)
        setPosts(res.data.posts)
      } catch (err) {
        console.error("Profile load failed", err)
      } finally {
        setLoading(false)
      }
    }
    loadProfile()
  }, [username])

  if (loading) return <p className="text-center mt-10">Loading profile...</p>

  if (!user) return <p className="text-center mt-10">User not found</p>

  return (
    <div className="max-w-4xl mx-auto px-4">
      <div className="bg-white rounded-lg p-6 mb-6 border">
        <h1 className="text-2xl font-bold">u/{user.username}</h1>
        <p className="text-gray-500">{user.email}</p>
      </div>

      <div>
        {posts.length === 0 ? (
          <p className="text-gray-500 text-center">No posts yet</p>
        ) : (
          posts.map((post) => (
            <PostCard key={post._id} post={post} />
          ))
        )}
      </div>
    </div>
  )
}
