import React from "react";
import Link from "next/link";
import { Download, Edit, Trash2, Plus } from "lucide-react";
import Image from "next/image";

export default function StoryCard({ story, onEdit, onDelete, onAddVolume }) {
  
  // Get the latest volume or placeholder
  const latestVolume = story.volumes && story.volumes.length > 0 
    ? story.volumes.sort((a, b) => b.order - a.order)[0] 
    : null;

  // Format date
  const uploadDate = story.createdAt 
    ? new Date(story.createdAt).toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      })
    : 'N/A';

  return (
    <div className="group border-4 border-black bg-white hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transition-all">
      
      {/* Cover Image */}
      <div className="relative aspect-[3/4] border-b-4 border-black overflow-hidden">
        {latestVolume?.coverImage ? (
          <img
            src={latestVolume.coverImage}
            alt={story.title}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-gray-200 flex items-center justify-center">
            <span className="text-gray-400 font-black text-6xl">?</span>
          </div>
        )}
        
        {/* Volume Number Badge */}
        {latestVolume && (
          <div className="absolute top-2 left-2 bg-black text-white px-2 py-1 text-xs font-black">
            Vol. {latestVolume.volumeId}
          </div>
        )}
        
        {/* Upload Date Badge */}
        <div className="absolute top-2 right-2 bg-white border-2 border-black px-2 py-1 text-[10px] font-black">
          {uploadDate}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        {/* Title and Author */}
        <div>
          <h3 className="text-xl font-black uppercase leading-tight">
            {story.title}
          </h3>
          <p className="text-sm font-bold text-gray-600">
            by {story.author}
          </p>
        </div>

        {/* Story ID and Status */}
        <div className="flex justify-between items-center text-xs font-bold">
          <span className="bg-gray-100 px-2 py-1 border border-black">
            {story.storyId}
          </span>
          <span className={`px-2 py-1 border border-black ${
            story.status === 'ongoing' 
              ? 'bg-green-100 text-green-800' 
              : 'bg-blue-100 text-blue-800'
          }`}>
            {story.status}
          </span>
        </div>

        {/* Description (truncated) */}
        {story.description && (
          <p className="text-sm text-gray-600 line-clamp-2">
            {story.description}
          </p>
        )}

        {/* Volume Info */}
        <div className="text-sm font-bold">
          <span className="text-gray-600">Volumes: </span>
          <span className="font-black">{story.volumes?.length || 0}</span>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2 border-t-2 border-black">
          <button
            onClick={() => onAddVolume(story)}
            className="flex-1 bg-black text-white py-2 font-black text-xs uppercase flex items-center justify-center gap-1 hover:bg-gray-800 transition"
          >
            <Plus size={14} /> Add Volume
          </button>
          
          <button
            onClick={() => onEdit(story)}
            className="px-3 py-2 border-2 border-black font-black hover:bg-black hover:text-white transition"
          >
            <Edit size={14} />
          </button>
          
          <button
            onClick={() => onDelete(story)}
            className="px-3 py-2 border-2 border-red-600 text-red-600 font-black hover:bg-red-600 hover:text-white transition"
          >
            <Trash2 size={14} />
          </button>
        </div>

        {/* PDF Download if available */}
        {latestVolume?.pdfUrl && (
          <a
            href={latestVolume.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1 text-xs font-bold text-blue-600 hover:underline"
          >
            <Download size={12} /> Download Latest PDF
          </a>
        )}
      </div>
    </div>
  );
}