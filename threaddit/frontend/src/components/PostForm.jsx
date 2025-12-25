import React, { useState, useRef } from "react"
import {
  X,
  Image,
  Link,
  Hash,
  Send,
  Trash2,
  AlertCircle,
} from "lucide-react"
import API from "../api"

export default function PostForm({ onCreate, onClose }) {
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [tags, setTags] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [showImageInput, setShowImageInput] = useState(false)

  const fileInputRef = useRef(null)

  // ---------- IMAGE FILE ----------
  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be less than 5MB")
      return
    }

    setImageFile(file)
    setImageUrl("")
    setError(null)

    const reader = new FileReader()
    reader.onloadend = () => setImagePreview(reader.result)
    reader.readAsDataURL(file)
  }

  // ---------- IMAGE URL ----------
  const handleImageUrlChange = (url) => {
    setImageUrl(url)
    setImageFile(null)
    setImagePreview(url)
    setError(null)
  }

  // ---------- REMOVE IMAGE ----------
  const removeImage = () => {
    setImageFile(null)
    setImagePreview(null)
    setImageUrl("")
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  // ---------- SUBMIT ----------
  const handleSubmit = async () => {
    if (!title.trim()) {
      setError("Title is required")
      return
    }

    setLoading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append("title", title.trim())
      formData.append("content", content.trim())

      if (tags) {
        formData.append(
          "tags",
          JSON.stringify(tags.split(",").map(t => t.trim()).filter(Boolean))
        )
      }

      if (imageFile) {
        formData.append("image", imageFile)
      } else if (imageUrl) {
        formData.append("imageUrl", imageUrl)
      }

      // 🔥 CORRECT AXIOS CALL
      await API.post("/posts", formData)

      // Reset
      setTitle("")
      setContent("")
      setTags("")
      removeImage()

      onCreate()
    } catch (err) {
      console.error(err)
      setError(err.response?.data?.message || "Failed to create post")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-red-500 px-6 py-4 flex justify-between">
        <h2 className="text-xl font-bold text-white">Create a Post</h2>
        <button onClick={onClose} className="p-1.5 hover:bg-white/20 rounded-full">
          <X className="w-5 h-5 text-white" />
        </button>
      </div>

      <div className="p-6 space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex gap-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Title */}
        <div>
          <label className="text-sm font-semibold">Title *</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={300}
            placeholder="Enter post title"
            className="w-full px-4 py-3 border-2 rounded-lg focus:border-orange-500 outline-none"
          />
          <p className="text-xs text-gray-500">{title.length}/300</p>
        </div>

        {/* Content */}
        <div>
          <label className="text-sm font-semibold">Content</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={6}
            placeholder="Write something..."
            className="w-full px-4 py-3 border-2 rounded-lg resize-none focus:border-orange-500 outline-none"
          />
        </div>

        {/* Image */}
        <div>
          <button
            onClick={() => setShowImageInput(!showImageInput)}
            className="flex items-center gap-2 text-sm font-medium"
          >
            <Image className="w-4 h-4" />
            {showImageInput ? "Hide Image Options" : "Add Image"}
          </button>

          {showImageInput && (
            <div className="mt-3 space-y-3 p-4 bg-gray-50 rounded-lg border">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageFileChange}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full border rounded-lg py-2 hover:border-orange-500"
              >
                Upload from device
              </button>

              <div className="flex gap-2">
                <Link className="w-5 h-5 text-gray-400" />
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => handleImageUrlChange(e.target.value)}
                  placeholder="Paste image URL"
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
            </div>
          )}

          {imagePreview && (
            <div className="relative mt-3">
              <img
                src={imagePreview}
                alt="preview"
                className="w-full h-64 object-cover rounded-lg"
              />
              <button
                onClick={removeImage}
                className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Tags */}
        <div>
          <label className="text-sm font-semibold">Tags</label>
          <div className="flex gap-2">
            <Hash className="w-5 h-5 text-gray-400" />
            <input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="react, mern, web"
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <button onClick={onClose} className="px-5 py-2 border rounded-lg">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || !title.trim()}
            className="flex items-center gap-2 px-6 py-2 bg-orange-500 text-white rounded-lg disabled:opacity-50"
          >
            {loading ? "Posting..." : (<><Send className="w-4 h-4" /> Post</>)}
          </button>
        </div>
      </div>
    </div>
  )
}
