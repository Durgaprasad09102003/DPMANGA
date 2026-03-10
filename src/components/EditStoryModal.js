import React, { useState } from "react";
import { X } from "lucide-react";

export default function EditStoryModal({ story, onClose, onSave }) {
  const [title, setTitle] = useState(story.title);
  const [author, setAuthor] = useState(story.author);
  const [description, setDescription] = useState(story.description || "");
  const [status, setStatus] = useState(story.status);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      await onSave({
        storyId: story.storyId,
        title,
        author,
        description,
        status
      });
      onClose();
    } catch (error) {
      console.error("Error updating story:", error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white border-4 border-black max-w-md w-full p-6 relative">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 hover:bg-gray-100"
        >
          <X size={20} />
        </button>

        <h2 className="text-2xl font-black uppercase mb-6">Edit Story</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div>
            <label className="block text-sm font-bold uppercase mb-1">
              Story ID
            </label>
            <input
              value={story.storyId}
              readOnly
              className="w-full border-2 border-black p-3 bg-gray-100"
            />
          </div>

          <div>
            <label className="block text-sm font-bold uppercase mb-1">
              Title *
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border-2 border-black p-3"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold uppercase mb-1">
              Author *
            </label>
            <input
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="w-full border-2 border-black p-3"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold uppercase mb-1">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border-2 border-black p-3"
              rows="4"
            />
          </div>

          <div>
            <label className="block text-sm font-bold uppercase mb-1">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full border-2 border-black p-3"
            >
              <option value="ongoing">Ongoing</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 border-2 border-black font-black uppercase hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-black text-white py-3 font-black uppercase hover:bg-gray-800 disabled:bg-gray-400"
            >
              {isLoading ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}