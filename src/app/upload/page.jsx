"use client";

import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import StoryCard from "../../components/StoryCard";
import VolumeCard from "../../components/VolumeCard";
import EditStoryModal from "../../components/EditStoryModal";
import EditVolumeModal from "../../components/EditVolumeModal";
import DeleteModal from "../../components/DeleteModal";
import { Plus } from "lucide-react";

export default function UploadPage() {

  // ======================
  // LOGIN
  // ======================
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // ======================
  // STORY MODE
  // ======================
  const [mode, setMode] = useState("newStory");

  // ======================
  // STORY
  // ======================
  const [storyId, setStoryId] = useState("");
  const [stories, setStories] = useState([]);
  const [selectedStory, setSelectedStory] = useState(null);
  const [storyTitle, setStoryTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("ongoing");

  // ======================
  // VOLUME
  // ======================
  const [volumeId, setVolumeId] = useState("");
  const [volumeTitle, setVolumeTitle] = useState("");
  const [cover, setCover] = useState(null);
  const [coverPreview, setCoverPreview] = useState("");
  const [pdf, setPdf] = useState(null);
  const [pdfName, setPdfName] = useState("");
  const [selectedStoryForVolume, setSelectedStoryForVolume] = useState("");
  const [volumes, setVolumes] = useState([]);
  const [selectedVolume, setSelectedVolume] = useState(null);

  // ======================
  // MODAL STATES
  // ======================
  const [showEditStory, setShowEditStory] = useState(false);
  const [showEditVolume, setShowEditVolume] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteType, setDeleteType] = useState(null);

  // ======================
  // LOADING STATES
  // ======================
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [expandedStory, setExpandedStory] = useState(null);

  // ======================
  // GENERATE UNIQUE ID
  // ======================
  function generateUniqueId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  // ======================
  // FETCH STORIES WITH VOLUMES
  // ======================
  async function fetchStories() {
    try {
      setIsLoading(true);
      const res = await fetch("/api/story");
      const data = await res.json();
      
      // Fetch volumes for each story
      const storiesWithVolumes = await Promise.all(
        (data.stories || []).map(async (story) => {
          const volRes = await fetch(`/api/volume?storyId=${story.storyId}`);
          const volData = await volRes.json();
          return {
            ...story,
            volumes: volData.volumes || []
          };
        })
      );
      
      setStories(storiesWithVolumes);
    } catch (error) {
      toast.error("Failed to fetch stories");
    } finally {
      setIsLoading(false);
    }
  }

  // ======================
  // FETCH VOLUMES FOR A STORY
  // ======================
  async function fetchVolumes(storyId) {
    try {
      const res = await fetch(`/api/volume?storyId=${storyId}`);
      const data = await res.json();
      setVolumes(data.volumes || []);
    } catch (error) {
      toast.error("Failed to fetch volumes");
    }
  }

  // ======================
  // NEXT STORY ID
  // ======================
  async function getNextStoryId() {
    try {
      const res = await fetch("/api/story?next=true");
      const data = await res.json();
      setStoryId(data.nextId);
    } catch (error) {
      toast.error("Failed to generate story ID");
    }
  }

  // ======================
  // NEXT VOLUME ID
  // ======================
  async function getNextVolumeId(storyCustomId) {
    if (!storyCustomId) return;

    try {
      const res = await fetch(`/api/volume?next=true&storyId=${storyCustomId}`);
      const data = await res.json();
      setVolumeId(data.nextId);
    } catch (error) {
      toast.error("Failed to generate volume ID");
    }
  }

  // ======================
  // EFFECT
  // ======================
  useEffect(() => {
    if (!isLoggedIn) return;

    const loadData = async () => {
      await fetchStories();

      if (mode === "newStory") {
        await getNextStoryId();
      }

      if (mode === "newVolume" && selectedStoryForVolume) {
        await getNextVolumeId(selectedStoryForVolume);
        await fetchVolumes(selectedStoryForVolume);
      }
    };

    loadData();
  }, [isLoggedIn, mode, selectedStoryForVolume]);

  // ======================
  // HANDLE COVER PREVIEW
  // ======================
  useEffect(() => {
    if (cover) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCoverPreview(reader.result);
      };
      reader.readAsDataURL(cover);
    } else {
      setCoverPreview("");
    }
  }, [cover]);

  // ======================
  // LOGIN
  // ======================
  function handleLogin() {
    if (
      username === process.env.NEXT_PUBLIC_ADMIN_USERNAME &&
      password === process.env.NEXT_PUBLIC_ADMIN_PASSWORD
    ) {
      toast.success("Login successful");
      setIsLoggedIn(true);
    } else {
      toast.error("Invalid login");
    }
  }

  // ======================
  // LOGOUT
  // ======================
  function handleLogout() {
    setIsLoggedIn(false);
    setUsername("");
    setPassword("");
    setMode("newStory");
    resetForms();
    toast.success("Logged out");
  }

  // ======================
  // RESET FORMS
  // ======================
  function resetForms() {
    setStoryId("");
    setStoryTitle("");
    setAuthor("");
    setDescription("");
    setStatus("ongoing");
    setVolumeId("");
    setVolumeTitle("");
    setCover(null);
    setCoverPreview("");
    setPdf(null);
    setPdfName("");
    setSelectedStoryForVolume("");
  }

  // ======================
  // CLOUDINARY UPLOAD
  // ======================
  async function uploadFile(file, storyId, volumeId, fileType) {
    const formData = new FormData();
    const uniqueId = generateUniqueId();
    const publicId = `${storyId}/${volumeId}/${fileType}-${uniqueId}`;
    
    formData.append("file", file);
    formData.append("publicId", publicId);

    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.error || "File upload failed");
    }
    
    const data = await res.json();
    return data.url;
  }

  // ======================
  // CREATE STORY
  // ======================
  async function handleNewStoryUpload() {
    if (!storyTitle || !author) {
      throw new Error("Story title and author are required");
    }

    setIsUploading(true);

    try {
      const res = await fetch("/api/story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: storyTitle,
          author,
          description: description || "",
          status
        })
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Story creation failed");
      }

      await fetchStories();
      await getNextStoryId();
      
      setStoryTitle("");
      setAuthor("");
      setDescription("");
      setStatus("ongoing");
      
      toast.success("Story created successfully");
      
    } catch (error) {
      throw error;
    } finally {
      setIsUploading(false);
    }
  }

  // ======================
  // CREATE VOLUME
  // ======================
  async function handleNewVolumeUpload() {
    if (!selectedStoryForVolume) {
      throw new Error("Please select a story");
    }

    if (!volumeTitle) {
      throw new Error("Volume title is required");
    }

    if (!cover) {
      throw new Error("Cover image is required");
    }

    setIsUploading(true);

    try {
      const selectedStory = stories.find(s => s.storyId === selectedStoryForVolume);
      if (!selectedStory) {
        throw new Error("Selected story not found");
      }

      const coverUrl = await uploadFile(
        cover,
        selectedStoryForVolume,
        volumeId,
        'cover'
      );

      const pdfUrl = pdf
        ? await uploadFile(
            pdf,
            selectedStoryForVolume,
            volumeId,
            'pdf'
          )
        : "";

      const volRes = await fetch("/api/volume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storyObjectId: selectedStory._id,
          title: volumeTitle,
          coverImage: coverUrl,
          pdfUrl
        })
      });

      if (!volRes.ok) {
        const error = await volRes.json();
        throw new Error(error.error || "Volume creation failed");
      }

      await fetchStories();
      await getNextVolumeId(selectedStoryForVolume);
      await fetchVolumes(selectedStoryForVolume);
      
      setVolumeTitle("");
      setCover(null);
      setCoverPreview("");
      setPdf(null);
      setPdfName("");
      
      toast.success("Volume uploaded successfully");
      
    } catch (error) {
      throw error;
    } finally {
      setIsUploading(false);
    }
  }

  // ======================
  // UPDATE STORY
  // ======================
  async function handleUpdateStory(updatedStory) {
    try {
      const res = await fetch("/api/story", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedStory)
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to update story");
      }

      await fetchStories();
      toast.success("Story updated successfully");
      setShowEditStory(false);
      
    } catch (error) {
      toast.error(error.message);
    }
  }

  // ======================
  // UPDATE VOLUME
  // ======================

async function handleUpdateVolume(updatedData) {
  try {
    setIsUploading(true);

    // Create FormData for file uploads
    const formData = new FormData();
    formData.append("_id", updatedData._id);
    formData.append("title", updatedData.title);
    formData.append("removePdf", updatedData.removePdf);

    // Add files if they exist
    if (updatedData.coverFile) {
      formData.append("coverFile", updatedData.coverFile);
    }
    
    if (updatedData.pdfFile) {
      formData.append("pdfFile", updatedData.pdfFile);
    }

    // Send request
    const res = await fetch("/api/volume", {
      method: "PUT",
      body: formData // Using FormData for file upload
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.error || "Failed to update volume");
    }

    // Refresh data
    await fetchStories();
    if (selectedStoryForVolume) {
      await fetchVolumes(selectedStoryForVolume);
    }
    
    toast.success("Volume updated successfully");
    setShowEditVolume(false);
    
  } catch (error) {
    toast.error(error.message);
  } finally {
    setIsUploading(false);
  }
}

  // ======================
  // DELETE STORY
  // ======================
  async function handleDeleteStory() {
    try {
      const res = await fetch(`/api/story?storyId=${deleteTarget.storyId}`, {
        method: "DELETE"
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to delete story");
      }

      await fetchStories();
      toast.success("Story deleted successfully");
      
    } catch (error) {
      toast.error(error.message);
    } finally {
      setShowDeleteModal(false);
      setDeleteTarget(null);
      setDeleteType(null);
    }
  }

  // ======================
  // DELETE VOLUME
  // ======================
  async function handleDeleteVolume() {
    try {
      const res = await fetch(`/api/volume?id=${deleteTarget._id}`, {
        method: "DELETE"
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to delete volume");
      }

      await fetchStories();
      if (selectedStoryForVolume) {
        await fetchVolumes(selectedStoryForVolume);
      }
      
      toast.success("Volume deleted successfully");
      
    } catch (error) {
      toast.error(error.message);
    } finally {
      setShowDeleteModal(false);
      setDeleteTarget(null);
      setDeleteType(null);
    }
  }

  // ======================
  // HANDLE DELETE CONFIRMATION
  // ======================
  function confirmDelete(type, target) {
    setDeleteType(type);
    setDeleteTarget(target);
    setShowDeleteModal(true);
  }

  // ======================
  // HANDLE FILE SELECT
  // ======================
  function handleCoverSelect(e) {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error("Please select an image file");
        return;
      }
      setCover(file);
    }
  }

  function handlePdfSelect(e) {
    const file = e.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        toast.error("Please select a PDF file");
        return;
      }
      setPdf(file);
      setPdfName(file.name);
    }
  }

  // ======================
  // MAIN UPLOAD HANDLER
  // ======================
  async function handleUpload() {
    const uploadProcess = mode === "newStory"
      ? handleNewStoryUpload
      : handleNewVolumeUpload;

    toast.promise(uploadProcess(), {
      loading: "Uploading...",
      success: mode === "newStory" ? "Story created successfully!" : "Volume uploaded successfully!",
      error: (err) => err.message
    });
  }

  // ======================
  // TOGGLE STORY EXPANSION
  // ======================
  function toggleStoryExpansion(story) {
    if (expandedStory?._id === story._id) {
      setExpandedStory(null);
    } else {
      setExpandedStory(story);
      fetchVolumes(story.storyId);
    }
  }

  // ======================
  // UI
  // ======================
  return (
    <main className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-7xl mx-auto px-4">
        
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-black uppercase tracking-tight">
            Manga Upload Dashboard
          </h1>
          <p className="text-gray-600 mt-2">Admin Panel</p>
        </div>

        {!isLoggedIn ? (
          // Login Form
          <div className="max-w-md mx-auto bg-white border-4 border-black p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            <h2 className="text-2xl font-black uppercase mb-6">
              Admin Login
            </h2>
            
            <div className="space-y-4">
              <input
                placeholder="Username"
                className="w-full border-2 border-black p-3"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              <input
                type="password"
                placeholder="Password"
                className="w-full border-2 border-black p-3"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
              />
              <button
                onClick={handleLogin}
                className="w-full bg-black text-white py-4 font-black uppercase text-lg hover:bg-gray-800"
              >
                Login
              </button>
            </div>
          </div>
        ) : (
          // Main Dashboard
          <div className="space-y-8">
            
            {/* Logout Button */}
            <div className="flex justify-end">
              <button
                onClick={handleLogout}
                className="px-4 py-2 border-2 border-black font-bold uppercase text-sm hover:bg-black hover:text-white"
              >
                Logout
              </button>
            </div>

            {/* Upload Section */}
            <div className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
              
              {/* Mode Selection */}
              <div className="flex gap-4 mb-6">
                <button
                  onClick={() => {
                    setMode("newStory");
                    setSelectedStoryForVolume("");
                    resetForms();
                  }}
                  className={`flex-1 py-4 border-2 border-black font-black uppercase text-lg ${
                    mode === "newStory" 
                      ? "bg-black text-white" 
                      : "bg-white text-black hover:bg-gray-100"
                  }`}
                >
                  New Story
                </button>
                <button
                  onClick={() => {
                    setMode("newVolume");
                    resetForms();
                  }}
                  className={`flex-1 py-4 border-2 border-black font-black uppercase text-lg ${
                    mode === "newVolume" 
                      ? "bg-black text-white" 
                      : "bg-white text-black hover:bg-gray-100"
                  }`}
                >
                  New Volume
                </button>
              </div>

              {/* New Story Form */}
              {mode === "newStory" && (
                <div className="space-y-4">
                  <h3 className="text-xl font-black uppercase">Create New Story</h3>
                  
                  <input
                    value={storyId}
                    readOnly
                    className="w-full border-2 border-black p-3 bg-gray-100"
                  />
                  
                  <input
                    placeholder="Title *"
                    className="w-full border-2 border-black p-3"
                    value={storyTitle}
                    onChange={(e) => setStoryTitle(e.target.value)}
                  />
                  
                  <input
                    placeholder="Author *"
                    className="w-full border-2 border-black p-3"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                  />
                  
                  <textarea
                    placeholder="Description"
                    className="w-full border-2 border-black p-3"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows="4"
                  />
                  
                  <select
                    className="w-full border-2 border-black p-3"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                  </select>
                  
                  <button
                    onClick={handleUpload}
                    disabled={isUploading}
                    className="w-full bg-black text-white py-4 font-black uppercase text-lg hover:bg-gray-800 disabled:bg-gray-400"
                  >
                    {isUploading ? "Creating..." : "Create Story"}
                  </button>
                </div>
              )}

              {/* New Volume Form */}
              {mode === "newVolume" && (
                <div className="space-y-4">
                  <h3 className="text-xl font-black uppercase">Add Volume to Story</h3>
                  
                  <select
                    value={selectedStoryForVolume}
                    onChange={(e) => setSelectedStoryForVolume(e.target.value)}
                    className="w-full border-2 border-black p-3"
                  >
                    <option value="">Select a story...</option>
                    {stories.map(story => (
                      <option key={story._id} value={story.storyId}>
                        {story.storyId} - {story.title}
                      </option>
                    ))}
                  </select>

                  {selectedStoryForVolume && (
                    <>
                      <input
                        value={volumeId}
                        readOnly
                        className="w-full border-2 border-black p-3 bg-gray-100"
                      />

                      <input
                        placeholder="Volume Title *"
                        className="w-full border-2 border-black p-3"
                        value={volumeTitle}
                        onChange={(e) => setVolumeTitle(e.target.value)}
                      />

                      <div>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleCoverSelect}
                          className="w-full border-2 border-black p-2"
                        />
                        {coverPreview && (
                          <img 
                            src={coverPreview} 
                            alt="Preview" 
                            className="mt-2 max-h-40 border-2 border-black"
                          />
                        )}
                      </div>

                      <div>
                        <input
                          type="file"
                          accept="application/pdf"
                          onChange={handlePdfSelect}
                          className="w-full border-2 border-black p-2"
                        />
                        {pdfName && (
                          <p className="text-sm mt-1">Selected: {pdfName}</p>
                        )}
                      </div>

                      <button
                        onClick={handleUpload}
                        disabled={isUploading}
                        className="w-full bg-black text-white py-4 font-black uppercase text-lg hover:bg-gray-800 disabled:bg-gray-400"
                      >
                        {isUploading ? "Uploading..." : "Upload Volume"}
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Stories Grid */}
            <div>
              <h2 className="text-3xl font-black uppercase mb-6 flex items-center gap-2">
                <span>All Stories</span>
                <span className="bg-black text-white px-3 py-1 text-sm">
                  {stories.length} Total
                </span>
              </h2>

              {isLoading ? (
                <div className="text-center py-12">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-black border-t-transparent"></div>
                  <p className="mt-4 font-bold">Loading stories...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {stories.map(story => (
                    <div key={story._id} className="space-y-2">
                      <StoryCard
                        story={story}
                        onEdit={() => {
                          setSelectedStory(story);
                          setShowEditStory(true);
                        }}
                        onDelete={() => confirmDelete('story', story)}
                        onAddVolume={(story) => {
                          setMode("newVolume");
                          setSelectedStoryForVolume(story.storyId);
                        }}
                      />
                      
                      {/* Expand/Collapse Button */}
                      <button
                        onClick={() => toggleStoryExpansion(story)}
                        className="w-full text-sm font-bold uppercase border-2 border-black py-2 hover:bg-black hover:text-white"
                      >
                        {expandedStory?._id === story._id ? 'Hide Volumes' : 'Show Volumes'}
                      </button>

                      {/* Volumes List */}
                      {expandedStory?._id === story._id && (
                        <div className="mt-2 space-y-2 border-2 border-black p-3 bg-gray-50">
                          <h4 className="font-black uppercase text-sm mb-2">
                            Volumes ({volumes.length})
                          </h4>
                          {volumes.length > 0 ? (
                            volumes.map(volume => (
                              <VolumeCard
                                key={volume._id}
                                volume={volume}
                                onEdit={() => {
                                  setSelectedVolume(volume);
                                  setShowEditVolume(true);
                                }}
                                onDelete={() => confirmDelete('volume', volume)}
                              />
                            ))
                          ) : (
                            <p className="text-sm text-gray-500 text-center py-2">
                              No volumes yet
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {showEditStory && selectedStory && (
        <EditStoryModal
          story={selectedStory}
          onClose={() => setShowEditStory(false)}
          onSave={handleUpdateStory}
        />
      )}

      {showEditVolume && selectedVolume && (
        <EditVolumeModal
          volume={selectedVolume}
          onClose={() => setShowEditVolume(false)}
          onSave={handleUpdateVolume}
        />
      )}

      <DeleteModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setDeleteTarget(null);
          setDeleteType(null);
        }}
        onConfirm={deleteType === 'story' ? handleDeleteStory : handleDeleteVolume}
        title={`Delete ${deleteType}`}
        message={`Are you sure you want to delete this ${deleteType}? This action cannot be undone.${
          deleteType === 'story' ? ' All volumes will also be deleted.' : ''
        }`}
      />
    </main>
  );
}