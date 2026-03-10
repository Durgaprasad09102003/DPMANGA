"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Book, FileText, Download, ArrowRight } from "lucide-react";

export default function Home() {
  const [stories, setStories] = useState([]);
  const [latestStory, setLatestStory] = useState(null);
  const [allVolumes, setAllVolumes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // ==============================
  // FETCH ALL STORIES WITH VOLUMES
  // ==============================
  async function fetchStories() {
    try {
      setIsLoading(true);
      
      // Fetch all stories
      const storiesRes = await fetch("/api/story");
      const storiesData = await storiesRes.json();
      
      if (!storiesRes.ok) {
        throw new Error(storiesData.error || "Failed to fetch stories");
      }

      // Fetch volumes for each story
      const storiesWithVolumes = await Promise.all(
        (storiesData.stories || []).map(async (story) => {
          const volumesRes = await fetch(`/api/volume?storyId=${story.storyId}`);
          const volumesData = await volumesRes.json();
          
          // Format volumes with release date from createdAt
          const formattedVolumes = (volumesData.volumes || []).map(vol => ({
            ...vol,
            volumeNumber: parseInt(vol.volumeId.replace("V", "")),
            type: "Manga",
            release: {
              month: new Date(vol.createdAt).toLocaleString('default', { month: 'short' }).toUpperCase(),
              year: new Date(vol.createdAt).getFullYear()
            },
            pdf: {
              available: !!vol.pdfUrl,
              url: vol.pdfUrl
            }
          }));

          return {
            ...story,
            volumes: formattedVolumes
          };
        })
      );

      setStories(storiesWithVolumes);
      
      // Set latest story (first one or most recent)
      if (storiesWithVolumes.length > 0) {
        setLatestStory(storiesWithVolumes[0]);
      }

      // Collect all volumes for display
      const allVols = storiesWithVolumes.flatMap(story => 
        story.volumes.map(vol => ({
          ...vol,
          storyTitle: story.title,
          storyId: story.storyId
        }))
      ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      
      setAllVolumes(allVols);

    } catch (err) {
      console.error("Error fetching data:", err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchStories();
  }, []);

  // ==============================
  // LOADING STATE
  // ==============================
  if (isLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-black border-t-transparent mb-4"></div>
          <p className="text-xl font-bold">Loading Stories...</p>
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
          <h2 className="text-2xl font-black text-red-600 mb-4">Error Loading Content</h2>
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
          <h2 className="text-2xl font-black mb-4">No Stories Yet</h2>
          <p className="text-gray-600 mb-4">Check back soon for amazing manga content!</p>
        </div>
      </main>
    );
  }

  // Get latest volume for hero section
  const latestVolume = allVolumes.length > 0 ? allVolumes[0] : null;

  return (
    <main className="min-h-screen">
      {/* ==============================
          HERO SECTION
      ============================== */}
      <section className="grid grid-cols-1 lg:grid-cols-2 border-b-4 border-black min-h-[80vh]">
        {/* Left Panel */}
        <div className="p-8 md:p-16 flex flex-col justify-center border-b-4 lg:border-b-0 lg:border-r-4 border-black">
          {latestVolume && (
            <span className="bg-black text-white self-start px-3 py-1 text-xs font-bold uppercase mb-6">
              Latest Edition: {latestVolume.storyTitle} - Vol. {latestVolume.volumeNumber}
            </span>
          )}

          <h2 className="text-6xl md:text-8xl font-black uppercase leading-none tracking-tighter mb-6">
            {latestStory?.title || "MANGA"}
          </h2>

          <p className="text-xl font-medium mb-10 max-w-md leading-relaxed">
            {latestStory?.description || "Experience amazing manga stories with deep world-building and artistic storytelling."}
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            {latestVolume?.pdf?.available && (
              <a 
                href={latestVolume.pdf.url}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-black text-white px-8 py-4 font-black uppercase flex items-center justify-center gap-2 hover:bg-gray-800 transition shadow-[8px_8px_0px_0px_rgba(0,0,0,0.2)]"
              >
                <Book size={20} /> Read Latest
              </a>
            )}

            <Link href="/author">
              <button className="border-4 border-black px-8 py-4 font-black uppercase flex items-center justify-center gap-2 hover:bg-black hover:text-white transition">
                <FileText size={20} /> Author Blog
              </button>
            </Link>
          </div>
        </div>

        {/* Right Panel */}
        <div className="bg-zinc-100 flex items-center justify-center relative overflow-hidden group">
          <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px]" />
          <div className="z-10 text-center group-hover:scale-110 transition-transform duration-500">
            {latestVolume?.coverImage ? (
              <img 
                src={latestVolume.coverImage} 
                alt={latestVolume.title}
                className="w-64 h-80 object-cover border-4 border-black shadow-[15px_15px_0px_0px_rgba(0,0,0,1)]"
              />
            ) : (
              <div className="w-64 h-80 bg-white border-4 border-black shadow-[15px_15px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center">
                <span className="font-black text-8xl italic">巻</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ==============================
          ALL EDITIONS ARCHIVE
      ============================== */}
      {allVolumes.length > 0 && (
        <section className="max-w-7xl mx-auto p-8 md:p-16 border-t-4 border-black">
          <div className="flex items-center mb-16">
            <h3 className="text-4xl font-black uppercase italic shrink-0">
              Complete Archive
            </h3>
            <div className="h-1 bg-black w-full ml-6" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {allVolumes.map((volume) => (
              <div key={volume._id} className="group">
                {/* Cover */}
                <div className="relative aspect-[3/4] bg-zinc-50 border-4 border-black mb-4 overflow-hidden transition-all group-hover:shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] group-hover:-translate-x-1 group-hover:-translate-y-1">
                  
                  {/* Cover Image */}
                  {volume.coverImage ? (
                    <img
                      src={volume.coverImage}
                      alt={volume.title}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gray-200 flex items-center justify-center">
                      <span className="text-gray-400 font-black text-4xl">No Cover</span>
                    </div>
                  )}

                  {/* Volume Number Watermark */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-30">
                    <span className="text-black font-black text-8xl select-none">
                      {volume.volumeNumber}
                    </span>
                  </div>

                  {/* Story ID Badge */}
                  <div className="absolute top-4 left-4 bg-black text-white px-2 py-1 text-[10px] font-bold z-20">
                    {volume.storyId}
                  </div>

                  {/* Footer */}
                  <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center z-20">
                    <span className="bg-white border-2 border-black px-2 py-1 text-[10px] font-black uppercase">
                      {volume.release.month} {volume.release.year}
                    </span>

                    {volume.pdf?.available && (
                      <a
                        href={volume.pdf.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-black text-white p-2 border-2 border-black hover:bg-gray-800 transition"
                      >
                        <Download size={16} />
                      </a>
                    )}
                  </div>
                </div>

                {/* Info */}
                <h5 className="text-lg font-black uppercase mb-1 group-hover:underline line-clamp-2">
                  {volume.title}
                </h5>
                <p className="text-xs font-bold text-gray-600 uppercase">
                  {volume.storyTitle} • Vol {volume.volumeId}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}