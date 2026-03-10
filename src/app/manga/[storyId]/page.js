"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { 
  Download, 
  ArrowLeft, 
  Calendar, 
  User, 
  BookOpen, 
  FileText,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

export default function MangaDetailPage() {
  const { storyId } = useParams();
  const [story, setStory] = useState(null);
  const [volumes, setVolumes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedVolume, setSelectedVolume] = useState(null);

  // ==============================
  // FETCH STORY DETAILS
  // ==============================
  async function fetchStoryDetails() {
    try {
      setIsLoading(true);
      
      // Fetch story details
      const storyRes = await fetch(`/api/story?storyId=${storyId}`);
      const storyData = await storyRes.json();
      
      if (!storyRes.ok) {
        throw new Error(storyData.error || "Failed to fetch story");
      }

      setStory(storyData.story);

      // Fetch volumes for this story
      const volumesRes = await fetch(`/api/volume?storyId=${storyId}`);
      const volumesData = await volumesRes.json();
      
      // Format volumes with release info
      const formattedVolumes = (volumesData.volumes || [])
        .map(vol => ({
          ...vol,
          volumeNumber: parseInt(vol.volumeId.replace("V", "")),
          releaseDate: new Date(vol.createdAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          }),
          releaseYear: new Date(vol.createdAt).getFullYear(),
          releaseMonth: new Date(vol.createdAt).toLocaleString('default', { month: 'short' }).toUpperCase(),
          pdfAvailable: !!vol.pdfUrl
        }))
        .sort((a, b) => a.order - b.order); // Sort by volume order

      setVolumes(formattedVolumes);
      
      // Select the latest volume by default
      if (formattedVolumes.length > 0) {
        setSelectedVolume(formattedVolumes[formattedVolumes.length - 1]);
      }

    } catch (err) {
      console.error("Error fetching story details:", err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (storyId) {
      fetchStoryDetails();
    }
  }, [storyId]);

  // ==============================
  // LOADING STATE
  // ==============================
  if (isLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-black border-t-transparent mb-4"></div>
          <p className="text-xl font-bold">Loading Story...</p>
        </div>
      </main>
    );
  }

  // ==============================
  // ERROR STATE
  // ==============================
  if (error || !story) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center border-4 border-red-600 p-8 max-w-md">
          <h2 className="text-2xl font-black text-red-600 mb-4">Error Loading Story</h2>
          <p className="text-gray-600 mb-4">{error || "Story not found"}</p>
          <Link href="/manga">
            <button className="bg-black text-white px-6 py-3 font-bold uppercase">
              Back to Library
            </button>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white">
      
      {/* ==============================
          BACK NAVIGATION
      ============================== */}
      <div className="border-b-4 border-black bg-gray-50">
        <div className="max-w-7xl mx-auto px-8 py-4">
          <Link 
            href="/manga" 
            className="inline-flex items-center gap-2 font-bold hover:underline"
          >
            <ChevronLeft size={20} />
            Back to Manga Library
          </Link>
        </div>
      </div>

      {/* ==============================
          STORY HEADER
      ============================== */}
      <section className="border-b-4 border-black">
        <div className="max-w-7xl mx-auto px-8 py-12">
          
          {/* Title and Status */}
          <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
            <div>
              <h1 className="text-5xl md:text-7xl font-black uppercase leading-tight">
                {story.title}
              </h1>
              <div className="flex items-center gap-4 mt-4">
                <div className="flex items-center gap-2 text-gray-600">
                  <User size={18} />
                  <span className="font-bold text-lg">{story.author}</span>
                </div>
                <span className={`px-3 py-1 border-2 border-black text-sm font-bold ${
                  story.status === 'ongoing' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-blue-100 text-blue-800'
                }`}>
                  {story.status}
                </span>
                <span className="text-sm font-bold text-gray-500">
                  {story.storyId}
                </span>
              </div>
            </div>
            
            {/* Stats */}
            <div className="bg-black text-white p-4 text-center">
              <div className="text-3xl font-black">{volumes.length}</div>
              <div className="text-xs font-bold uppercase">Total Volumes</div>
            </div>
          </div>

          {/* Description */}
          {story.description && (
            <p className="text-lg text-gray-700 max-w-3xl border-l-4 border-black pl-6 py-2">
              {story.description}
            </p>
          )}
        </div>
      </section>

      {/* ==============================
          VOLUMES GRID
      ============================== */}
      <section className="max-w-7xl mx-auto px-8 py-16">
        
        {/* Section Title */}
        <div className="flex items-center mb-12">
          <h2 className="text-3xl font-black uppercase italic shrink-0">
            All Volumes
          </h2>
          <div className="h-1 bg-black w-full ml-6" />
        </div>

        {volumes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {volumes.map((volume) => (
              <div 
                key={volume._id} 
                className={`group cursor-pointer transition-all ${
                  selectedVolume?._id === volume._id ? 'scale-105' : ''
                }`}
                onClick={() => setSelectedVolume(volume)}
              >
                {/* Cover Image */}
                <div className={`relative aspect-[3/4] border-4 border-black mb-4 overflow-hidden transition-all ${
                  selectedVolume?._id === volume._id 
                    ? 'shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]' 
                    : 'group-hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]'
                }`}>
                  
                  {volume.coverImage ? (
                    <img
                      src={volume.coverImage}
                      alt={volume.title}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gray-200 flex items-center justify-center">
                      <BookOpen size={48} className="text-gray-400" />
                    </div>
                  )}

                  {/* Volume Number Badge */}
                  <div className="absolute top-4 left-4 bg-black text-white px-3 py-1 text-sm font-bold">
                    Vol. {volume.volumeId}
                  </div>

                  {/* Release Date Badge */}
                  <div className="absolute bottom-4 right-4 bg-white border-2 border-black px-2 py-1 text-xs font-black">
                    {volume.releaseMonth} {volume.releaseYear}
                  </div>

                  {/* PDF Available Badge */}
                  {volume.pdfAvailable && (
                    <div className="absolute top-4 right-4 bg-green-500 text-white p-2 rounded-full">
                      <FileText size={14} />
                    </div>
                  )}
                </div>

                {/* Volume Info */}
                <div className="space-y-1">
                  <h3 className="text-lg font-black uppercase leading-tight group-hover:underline line-clamp-2">
                    {volume.title}
                  </h3>
                  <p className="text-xs font-bold text-gray-500">
                    Released: {volume.releaseDate}
                  </p>
                  {volume.order === 1 && (
                    <p className="text-xs font-bold text-green-600 uppercase">
                      First Volume
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 border-4 border-dashed border-gray-300">
            <BookOpen size={64} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-2xl font-black mb-2">No Volumes Yet</h3>
            <p className="text-gray-600">Check back soon for new releases!</p>
          </div>
        )}
      </section>

      {/* ==============================
          SELECTED VOLUME DETAILS
      ============================== */}
      {selectedVolume && (
        <section className="border-t-4 border-black bg-gray-50 py-16">
          <div className="max-w-7xl mx-auto px-8">
            
            <h2 className="text-3xl font-black uppercase mb-8">
              Now Viewing: <span className="italic">{selectedVolume.title}</span>
            </h2>

            <div className="grid md:grid-cols-2 gap-12">
              
              {/* Left Column - Cover */}
              <div>
                <div className="relative aspect-[3/4] border-4 border-black overflow-hidden shadow-[15px_15px_0px_0px_rgba(0,0,0,1)]">
                  {selectedVolume.coverImage ? (
                    <img
                      src={selectedVolume.coverImage}
                      alt={selectedVolume.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                      <BookOpen size={64} className="text-gray-400" />
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column - Details */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-2xl font-black uppercase mb-2">
                    {selectedVolume.title}
                  </h3>
                  <p className="text-gray-600">
                    Volume {selectedVolume.volumeId} of {story.title}
                  </p>
                </div>

                <div className="space-y-3 border-y-2 border-black py-4">
                  <div className="flex items-center gap-3">
                    <Calendar size={18} />
                    <span className="font-bold">Release Date:</span>
                    <span>{selectedVolume.releaseDate}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <BookOpen size={18} />
                    <span className="font-bold">Volume Number:</span>
                    <span>{selectedVolume.volumeNumber}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <FileText size={18} />
                    <span className="font-bold">PDF Available:</span>
                    <span className={selectedVolume.pdfAvailable ? 'text-green-600' : 'text-red-600'}>
                      {selectedVolume.pdfAvailable ? 'Yes' : 'No'}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  {selectedVolume.pdfAvailable && (
                    <a
                      href={selectedVolume.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 bg-black text-white py-4 font-black uppercase flex items-center justify-center gap-2 hover:bg-gray-800 transition"
                    >
                      <Download size={20} /> Download PDF
                    </a>
                  )}
                  
                  <Link href="/manga" className="flex-1">
                    <button className="w-full border-4 border-black py-4 font-black uppercase hover:bg-black hover:text-white transition">
                      Browse More
                    </button>
                  </Link>
                </div>

                {/* Navigation between volumes */}
                <div className="flex justify-between pt-6">
                  <button
                    onClick={() => {
                      const currentIndex = volumes.findIndex(v => v._id === selectedVolume._id);
                      if (currentIndex > 0) {
                        setSelectedVolume(volumes[currentIndex - 1]);
                      }
                    }}
                    disabled={volumes.findIndex(v => v._id === selectedVolume._id) === 0}
                    className="flex items-center gap-2 font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:underline"
                  >
                    <ChevronLeft size={20} /> Previous Volume
                  </button>
                  
                  <button
                    onClick={() => {
                      const currentIndex = volumes.findIndex(v => v._id === selectedVolume._id);
                      if (currentIndex < volumes.length - 1) {
                        setSelectedVolume(volumes[currentIndex + 1]);
                      }
                    }}
                    disabled={volumes.findIndex(v => v._id === selectedVolume._id) === volumes.length - 1}
                    className="flex items-center gap-2 font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:underline"
                  >
                    Next Volume <ChevronRight size={20} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ==============================
          STORY STATISTICS
      ============================== */}
      <section className="max-w-7xl mx-auto px-8 py-12 border-t-4 border-black">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <p className="text-3xl font-black">{volumes.length}</p>
            <p className="text-sm font-bold text-gray-600">Total Volumes</p>
          </div>
          <div>
            <p className="text-3xl font-black">
              {volumes.length > 0 ? volumes[volumes.length - 1].volumeNumber : 0}
            </p>
            <p className="text-sm font-bold text-gray-600">Latest Volume</p>
          </div>
          <div>
            <p className="text-3xl font-black">
              {volumes.length > 0 
                ? new Date(volumes[volumes.length - 1].createdAt).toLocaleDateString('en-US', { year: 'numeric' })
                : 'N/A'
              }
            </p>
            <p className="text-sm font-bold text-gray-600">Latest Release</p>
          </div>
          <div>
            <p className="text-3xl font-black">
              {volumes.filter(v => v.pdfAvailable).length}
            </p>
            <p className="text-sm font-bold text-gray-600">PDF Available</p>
          </div>
        </div>
      </section>
    </main>
  );
}