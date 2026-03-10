import React from "react";
import { X, AlertTriangle } from "lucide-react";

export default function DeleteModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title,
  message 
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white border-4 border-black max-w-md w-full p-6 relative">
        
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 hover:bg-gray-100"
        >
          <X size={20} />
        </button>

        <div className="text-center mb-6">
          <AlertTriangle size={48} className="mx-auto text-red-600 mb-4" />
          <h2 className="text-2xl font-black uppercase">{title}</h2>
          <p className="text-gray-600 mt-2">{message}</p>
        </div>

        <div className="flex gap-4">
          <button
            onClick={onClose}
            className="flex-1 py-3 border-2 border-black font-black uppercase hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 bg-red-600 text-white py-3 font-black uppercase hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}