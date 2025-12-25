import React, { useState, useContext } from "react"
import { useNavigate } from "react-router-dom"
import API from "../api"
import { AuthContext } from "../context/authContext"

export default function Login() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const { setUser } = useContext(AuthContext)
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const res = await API.post("/auth/login", { email, password })

      
      localStorage.setItem("threaddit_token", res.data.token)
      localStorage.setItem(
        "threaddit_user",
        JSON.stringify(res.data.user)
      )

      
      setUser(res.data.user)

      
      window.dispatchEvent(new Event("auth-change"))

      navigate("/")
    } catch (err) {
      setError(err.response?.data?.message || "Login failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto mt-16 px-4">
      <h2 className="text-3xl font-bold mb-6 text-center">
        Login to Threaddit
      </h2>

      <form
        onSubmit={submit}
        className="bg-white p-6 rounded-lg shadow space-y-4"
      >
        {error && (
          <p className="text-sm text-red-600 text-center">{error}</p>
        )}

        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
          className="w-full border p-3 rounded focus:outline-none focus:ring-2 focus:ring-orange-500"
          placeholder="Email"
          required
        />

        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          type="password"
          className="w-full border p-3 rounded focus:outline-none focus:ring-2 focus:ring-orange-500"
          placeholder="Password"
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-orange-500 text-white rounded-lg
                     hover:bg-orange-600 disabled:opacity-50 transition"
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  )
}
