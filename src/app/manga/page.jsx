"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { BookOpen, User, Calendar, ArrowRight } from "lucide-react";

export default function AllMangaPage() {
  const [stories, setStories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // ==============================
  // FETCH ALL STORIES WITH LATEST VOLUME
  // ==============================
  async function fetchAllStories() {
    try {
      setIsLoading(true);
      
      // Fetch all stories
      const storiesRes = await fetch("/api/story");
      const storiesData = await storiesRes.json();
      
      if (!storiesRes.ok) {
        throw new Error(storiesData.error || "Failed to fetch stories");
      }

      // Fetch latest volume for each story
      const storiesWithDetails = await Promise.all(
        (storiesData.stories || []).map(async (story) => {
          const volumesRes = await fetch(`/api/volume?storyId=${story.storyId}`);
          const volumesData = await volumesRes.json();
          
          // Get the latest volume (highest order)
          const volumes = volumesData.volumes || [];
          const latestVolume = volumes.sort((a, b) => b.order - a.order)[0];
          
          // Get total volumes count
          const totalVolumes = volumes.length;
          
          // Get latest release date
          const latestRelease = latestVolume?.createdAt 
            ? new Date(latestVolume.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short'
              })
            : 'No releases';

          return {
            ...story,
            coverImage: latestVolume?.coverImage || null,
            latestVolume: latestVolume?.volumeId || 'No volumes',
            totalVolumes,
            latestRelease,
            hasVolumes: volumes.length > 0
          };
        })
      );

      // Sort by latest release or creation date
      const sortedStories = storiesWithDetails.sort((a, b) => {
        if (a.latestRelease === 'No releases') return 1;
        if (b.latestRelease === 'No releases') return -1;
        return new Date(b.createdAt) - new Date(a.createdAt);
      });

      setStories(sortedStories);

    } catch (err) {
      console.error("Error fetching stories:", err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchAllStories();
  }, []);

  // ==============================
  // LOADING STATE
  // ==============================
  if (isLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-black border-t-transparent mb-4"></div>
          <p className="text-xl font-bold">Loading Manga Library...</p>
        </div>
      </main>
    );
  }

  // ==============================
  // ERROR STATE
  // ==============================
  if (error) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center border-4 border-red-600 p-8 max-w-md">
          <h2 className="text-2xl font-black text-red-600 mb-4">Error Loading Library</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="bg-black text-white px-6 py-3 font-bold uppercase"
          >
            Try Again
          </button>
        </div>
      </main>
    );
  }

  // ==============================
  // EMPTY STATE
  // ==============================
  if (stories.length === 0) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center border-4 border-black p-8 max-w-md">
          <h2 className="text-2xl font-black mb-4">No Manga Yet</h2>
          <p className="text-gray-600 mb-4">Check back soon for amazing stories!</p>
          <Link href="/">
            <button className="bg-black text-white px-6 py-3 font-bold uppercase">
              Back to Home
            </button>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white">
      {/* Header */}
      <section className="bg-black text-white py-16">
        <div className="max-w-7xl mx-auto px-8">
          <h1 className="text-5xl md:text-7xl font-black uppercase mb-4">
            Manga Library
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl">
            Explore our complete collection of manga stories
          </p>
        </div>
      </section>

      {/* Stories Grid */}
      <section className="max-w-7xl mx-auto px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {stories.map((story) => (
            <Link 
              href={`/manga/${story.storyId}`} 
              key={story._id}
              className="group"
            >
              <div className="border-4 border-black bg-white hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] transition-all">
                
                {/* Cover Image */}
                <div className="relative aspect-[3/4] border-b-4 border-black overflow-hidden bg-gray-100">
                  {story.coverImage ? (
                    <img
                      src={story.coverImage}
                      alt={story.title}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <BookOpen size={48} className="text-gray-400" />
                    </div>
                  )}
                  
                  {/* Volume Count Badge */}
                  <div className="absolute top-4 right-4 bg-black text-white px-3 py-1 text-sm font-bold">
                    {story.totalVolumes} {story.totalVolumes === 1 ? 'Vol' : 'Vols'}
                  </div>

                  {/* Status Badge */}
                  <div className={`absolute bottom-4 left-4 px-3 py-1 text-xs font-bold uppercase border-2 border-black ${
                    story.status === 'ongoing' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {story.status}
                  </div>
                </div>

                {/* Story Info */}
                <div className="p-5 space-y-3">
                  <h2 className="text-xl font-black uppercase leading-tight group-hover:underline">
                    {story.title}
                  </h2>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <User size={14} />
                      <span className="font-bold">{story.author}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-gray-600">
                      <Calendar size={14} />
                      <span className="font-bold">Latest: {story.latestRelease}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-gray-600">
                      <BookOpen size={14} />
                      <span className="font-bold">Latest Vol: {story.latestVolume}</span>
                    </div>
                  </div>

                  {story.description && (
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {story.description}
                    </p>
                  )}

                  {/* View Details Button */}
                  <div className="pt-2">
                    <div className="inline-flex items-center gap-1 text-sm font-bold uppercase border-b-2 border-black group-hover:border-b-4 transition-all">
                      View Details <ArrowRight size={14} />
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Library Stats */}
        <div className="mt-16 pt-8 border-t-4 border-black">
          <div className="flex flex-wrap gap-8 justify-between items-center">
            <div>
              <p className="text-3xl font-black">{stories.length}</p>
              <p className="text-sm font-bold text-gray-600">Total Stories</p>
            </div>
            <div>
              <p className="text-3xl font-black">
                {stories.reduce((acc, story) => acc + story.totalVolumes, 0)}
              </p>
              <p className="text-sm font-bold text-gray-600">Total Volumes</p>
            </div>
            <div>
              <p className="text-3xl font-black">
                {stories.filter(s => s.status === 'ongoing').length}
              </p>
              <p className="text-sm font-bold text-gray-600">Ongoing Series</p>
            </div>
            <div>
              <p className="text-3xl font-black">
                {stories.filter(s => s.status === 'completed').length}
              </p>
              <p className="text-sm font-bold text-gray-600">Completed</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}