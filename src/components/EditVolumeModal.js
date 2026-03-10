import React, { useState } from "react";
import { X, Upload, Trash2 } from "lucide-react";

export default function EditVolumeModal({ volume, onClose, onSave }) {
  const [title, setTitle] = useState(volume.title);
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState(volume.coverImage);
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfName, setPdfName] = useState(volume.pdfUrl ? 'Current PDF' : '');
  const [removePdf, setRemovePdf] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Handle cover image selection
  function handleCoverSelect(e) {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error("Please select an image file");
        return;
      }
      setCoverFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setCoverPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  }

  // Handle PDF selection
  function handlePdfSelect(e) {
    const file = e.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        toast.error("Please select a PDF file");
        return;
      }
      setPdfFile(file);
      setPdfName(file.name);
      setRemovePdf(false);
    }
  }

  // Remove PDF
  function handleRemovePdf() {
    setPdfFile(null);
    setPdfName('');
    setRemovePdf(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      await onSave({
        _id: volume._id,
        title,
        coverFile, // New cover file (if any)
        pdfFile,   // New PDF file (if any)
        removePdf, // Flag to remove existing PDF
        existingCover: volume.coverImage, // Existing cover URL
        existingPdf: volume.pdfUrl // Existing PDF URL
      });
      onClose();
    } catch (error) {
      console.error("Error updating volume:", error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white border-4 border-black max-w-2xl w-full p-6 relative">
        
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 hover:bg-gray-100"
        >
          <X size={20} />
        </button>

        <h2 className="text-2xl font-black uppercase mb-6">Edit Volume</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Volume ID (Read Only) */}
          <div>
            <label className="block text-sm font-bold uppercase mb-1">
              Volume ID
            </label>
            <input
              value={volume.volumeId}
              readOnly
              className="w-full border-2 border-black p-3 bg-gray-100"
            />
          </div>

          {/* Title */}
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

          {/* Cover Image Edit */}
          <div>
            <label className="block text-sm font-bold uppercase mb-1">
              Cover Image
            </label>
            
            {/* Current Cover Preview */}
            <div className="mb-4">
              <p className="text-xs font-bold mb-2">Current Cover:</p>
              <img 
                src={coverPreview} 
                alt="Current cover" 
                className="max-h-40 border-2 border-black"
              />
            </div>

            {/* Upload New Cover */}
            <div className="border-2 border-dashed border-black p-4">
              <p className="text-sm font-bold mb-2">Upload New Cover (Optional)</p>
              <input
                type="file"
                accept="image/*"
                onChange={handleCoverSelect}
                className="w-full p-2 border-2 border-black file:mr-4 file:py-2 file:px-4 file:border-0 file:bg-black file:text-white file:font-bold hover:file:bg-gray-800"
              />
              {coverFile && (
                <p className="text-sm mt-2 text-green-600">
                  New cover selected: {coverFile.name}
                </p>
              )}
            </div>
          </div>

          {/* PDF Edit */}
          <div>
            <label className="block text-sm font-bold uppercase mb-1">
              PDF File
            </label>

            {/* Current PDF Info */}
            {volume.pdfUrl && !removePdf && (
              <div className="mb-4 p-3 bg-gray-100 border-2 border-black flex justify-between items-center">
                <div>
                  <p className="text-xs font-bold">Current PDF:</p>
                  <a 
                    href={volume.pdfUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:underline"
                  >
                    View Current PDF
                  </a>
                </div>
                <button
                  type="button"
                  onClick={handleRemovePdf}
                  className="p-2 border-2 border-red-600 text-red-600 hover:bg-red-600 hover:text-white"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            )}

            {/* Remove PDF Message */}
            {removePdf && (
              <div className="mb-4 p-3 bg-red-100 border-2 border-red-600">
                <p className="text-sm font-bold text-red-600">
                  PDF will be removed
                </p>
              </div>
            )}

            {/* Upload New PDF */}
            <div className="border-2 border-dashed border-black p-4">
              <p className="text-sm font-bold mb-2">
                {removePdf ? 'Upload New PDF' : 'Upload New PDF (Optional)'}
              </p>
              <input
                type="file"
                accept="application/pdf"
                onChange={handlePdfSelect}
                disabled={removePdf}
                className="w-full p-2 border-2 border-black file:mr-4 file:py-2 file:px-4 file:border-0 file:bg-black file:text-white file:font-bold hover:file:bg-gray-800 disabled:opacity-50"
              />
              {pdfFile && (
                <p className="text-sm mt-2 text-green-600">
                  New PDF selected: {pdfName}
                </p>
              )}
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex gap-4 pt-4 border-t-2 border-black">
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
              {isLoading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}