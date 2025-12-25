import React, { useState, useRef, useContext } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Search, Bell, User, LogOut, Menu, X } from "lucide-react"
import { AuthContext } from "../context/authContext"

export default function Navbar() {
  const { user, logout } = useContext(AuthContext)
  const [searchQuery, setSearchQuery] = useState("")
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const navigate = useNavigate()
  const menuRef = useRef(null)

  // Close dropdown on outside click
  React.useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowUserMenu(false)
      }
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    if (!searchQuery.trim()) return
    navigate(`/?q=${encodeURIComponent(searchQuery.trim())}`)
    setMobileMenuOpen(false)
  }

  const handleLogout = () => {
    logout()
    navigate("/login")
  }

  return (
    <nav className="bg-white border-b sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16 gap-4">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 bg-orange-500 rounded-full text-white flex items-center justify-center font-bold">
              T
            </div>
            <span className="font-bold text-lg hidden sm:block">
              Threaddit
            </span>
          </Link>

          {/* Search */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex items-center relative w-full max-w-sm"
          >
            <Search className="absolute left-3 w-4 h-4 text-gray-400" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search threads..."
              className="w-full pl-9 pr-4 py-2 text-sm border rounded-full bg-gray-50
                         focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </form>

          {/* Right side */}
          <div className="flex items-center gap-2 shrink-0">
            {user ? (
              <>
                <button className="p-2 hover:bg-gray-100 rounded-full">
                  <Bell className="w-5 h-5 text-gray-600" />
                </button>

                {/* Profile menu */}
                <div className="relative" ref={menuRef}>
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="p-2 rounded-full hover:bg-gray-100"
                  >
                    <User className="w-5 h-5" />
                  </button>

                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-52 bg-white border rounded-lg shadow-lg overflow-hidden">
                      <div className="px-4 py-3 border-b">
                        <p className="font-medium text-sm">
                          u/{user.username}
                        </p>
                        <p className="text-xs text-gray-500">
                          {user.email}
                        </p>
                      </div>

                      <Link
                        to={`/profile/${user.username}`}
                        onClick={() => setShowUserMenu(false)}
                        className="block px-4 py-2 text-sm hover:bg-gray-50"
                      >
                        View Profile
                      </Link>

                      <button
                        onClick={handleLogout}
                        className="w-full px-4 py-2 text-sm flex items-center gap-2
                                   text-red-600 hover:bg-gray-50"
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-full text-sm hover:bg-gray-100"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-full text-sm
                             bg-orange-500 text-white hover:bg-orange-600"
                >
                  Sign Up
                </Link>
              </>
            )}

            {/* Mobile menu */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-full hover:bg-gray-100"
            >
              {mobileMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>

        {/* Mobile Search */}
        {mobileMenuOpen && (
          <form onSubmit={handleSearch} className="md:hidden pb-4 relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search threads..."
              className="w-full pl-9 pr-4 py-2 text-sm border rounded-full"
            />
          </form>
        )}
      </div>
    </nav>
  )
}
