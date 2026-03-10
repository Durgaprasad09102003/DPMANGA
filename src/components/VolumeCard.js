import React from "react";
import { Download, Edit, Trash2, FileText } from "lucide-react";

export default function VolumeCard({ volume, onEdit, onDelete }) {
  
  // Format date
  const uploadDate = volume.createdAt 
    ? new Date(volume.createdAt).toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      })
    : 'N/A';

  return (
    <div className="border-2 border-black p-4 bg-white hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all">
      
      <div className="flex gap-4">
        {/* Cover Image Thumbnail */}
        <div className="w-20 h-24 border-2 border-black overflow-hidden flex-shrink-0">
          {volume.coverImage ? (
            <img
              src={volume.coverImage}
              alt={volume.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gray-200 flex items-center justify-center">
              <FileText size={24} className="text-gray-400" />
            </div>
          )}
        </div>

        {/* Volume Info */}
        <div className="flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <span className="bg-black text-white px-2 py-0.5 text-xs font-bold">
              {volume.volumeId}
            </span>
            <span className="text-xs font-bold text-gray-600">
              {uploadDate}
            </span>
          </div>
          
          <h4 className="font-black uppercase text-sm leading-tight">
            {volume.title}
          </h4>
          
          <p className="text-xs font-bold text-gray-600">
            Order: #{volume.order}
          </p>

          {/* Action Buttons */}
          <div className="flex gap-1 pt-1">
            {volume.pdfUrl && (
              <a
                href={volume.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1 border border-black hover:bg-black hover:text-white transition"
              >
                <Download size={12} />
              </a>
            )}
            
            <button
              onClick={() => onEdit(volume)}
              className="p-1 border border-black hover:bg-black hover:text-white transition"
            >
              <Edit size={12} />
            </button>
            
            <button
              onClick={() => onDelete(volume)}
              className="p-1 border border-red-600 text-red-600 hover:bg-red-600 hover:text-white transition"
            >
              <Trash2 size={12} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}