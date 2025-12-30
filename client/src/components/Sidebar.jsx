import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useApp } from '../context/AppContext';
import { videoApi } from '../services/api';

const Sidebar = () => {
  const { sidebarCollapsed, setSidebarCollapsed, selectedVideoId, setSelectedVideoId } = useApp();
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const fileInputRef = useRef(null);
  const queryClient = useQueryClient();

  // Fetch videos
  const { data: videos = [], isLoading } = useQuery({
    queryKey: ['videos'],
    queryFn: videoApi.getVideos,
    refetchInterval: 2000, // Poll every 2 seconds to update status
  });

  // Transcribe YouTube video mutation
  const transcribeYouTubeMutation = useMutation({
    mutationFn: videoApi.transcribeYouTube,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['videos'] });
      setYoutubeUrl('');
      setShowUrlInput(false);
    },
  });

  // Transcribe upload mutation
  const transcribeUploadMutation = useMutation({
    mutationFn: videoApi.transcribeUpload,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['videos'] });
    },
  });

  // Delete video mutation
  const deleteVideoMutation = useMutation({
    mutationFn: videoApi.deleteVideo,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['videos'] });
      if (selectedVideoId) {
        setSelectedVideoId(null);
      }
    },
  });

  // Delete all videos mutation
  const deleteAllVideosMutation = useMutation({
    mutationFn: videoApi.deleteAllVideos,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['videos'] });
      setSelectedVideoId(null);
    },
  });

  const handleYouTubeSubmit = (e) => {
    e.preventDefault();
    if (youtubeUrl.trim()) {
      transcribeYouTubeMutation.mutate(youtubeUrl);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const formData = new FormData();
      formData.append('video', file);
      transcribeUploadMutation.mutate(formData);
    }
  };

  const handleDeleteVideo = (e, id) => {
    e.stopPropagation();
    if (confirm('Delete this video?')) {
      deleteVideoMutation.mutate(id);
    }
  };

  const handleClearAll = () => {
    if (confirm('Delete all videos?')) {
      deleteAllVideosMutation.mutate();
    }
  };

  const getStatusBadge = (status, stage) => {
    if (status === 'ready') {
      return (
        <span className="flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-medium">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
          </span>
          Ready
        </span>
      );
    }
    if (status === 'error') {
      return <span className="px-3 py-1 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-full font-medium">Error</span>;
    }
    return (
      <div className="flex items-center gap-1.5">
        <div className="w-3 h-3 border-2 border-[#7c4dff] border-t-transparent rounded-full animate-spin"></div>
        <span className="text-xs text-[#7c4dff] font-medium">{stage || 'Processing'}</span>
      </div>
    );
  };

  return (
    <div className={`${sidebarCollapsed ? 'w-16' : 'w-[280px]'} transition-all duration-300 flex-shrink-0 bg-whisper-dark border-r border-whisper-border flex flex-col`}>
      {/* Header */}
      <div className="p-4 border-b border-whisper-border flex items-center justify-between">
        {!sidebarCollapsed && (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#7c4dff] to-[#448aff] flex items-center justify-center shadow-lg shadow-[#7c4dff]/30">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-[#7c4dff] to-[#448aff] bg-clip-text text-transparent">
                WhisperX
              </h1>
              <p className="text-xs text-gray-400">Video Transcription</p>
            </div>
          </div>
        )}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="p-2 hover:bg-whisper-surface rounded-lg transition-colors"
        >
          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={sidebarCollapsed ? "M9 5l7 7-7 7" : "M15 19l-7-7 7-7"} />
          </svg>
        </button>
      </div>

      {/* Actions */}
      {!sidebarCollapsed && (
        <div className="p-4 space-y-3 border-b border-whisper-border">
          <button
            onClick={() => setShowUrlInput(!showUrlInput)}
            className="w-full px-4 py-3 bg-gradient-to-r from-[#7c4dff] to-[#448aff] hover:shadow-[0_0_20px_rgba(124,77,255,0.4)] text-white rounded-xl font-semibold transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            YouTube URL
          </button>

          {showUrlInput && (
            <form onSubmit={handleYouTubeSubmit} className="animate-slide-in">
              <input
                type="text"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="Paste YouTube URL..."
                className="w-full px-4 py-2 bg-whisper-surface border border-whisper-border rounded-lg text-sm placeholder-gray-500 text-gray-200 focus:outline-none focus:ring-2 focus:ring-[#7c4dff] focus:border-transparent"
              />
              <div className="flex gap-2 mt-2">
                <button
                  type="submit"
                  disabled={transcribeYouTubeMutation.isPending}
                  className="flex-1 px-3 py-2 bg-gradient-to-r from-[#7c4dff] to-[#448aff] hover:shadow-[0_0_20px_rgba(124,77,255,0.4)] text-white rounded-lg text-sm font-medium transition-all disabled:opacity-50"
                >
                  {transcribeYouTubeMutation.isPending ? 'Adding...' : 'Add'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowUrlInput(false)}
                  className="px-3 py-2 bg-whisper-surface hover:bg-whisper-border text-gray-300 rounded-lg text-sm font-medium transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full px-4 py-3 bg-whisper-surface border-2 border-whisper-border hover:border-[#7c4dff] text-gray-200 rounded-xl font-semibold transition-all hover:shadow-lg flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            Upload Video
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            onChange={handleFileUpload}
            className="hidden"
          />

          {videos.length > 0 && (
            <button
              onClick={handleClearAll}
              className="w-full px-4 py-2 text-red-400 hover:bg-red-500/10 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Clear All
            </button>
          )}
        </div>
      )}

      {/* Video List */}
      {!sidebarCollapsed && (
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {isLoading ? (
            <div className="text-center text-gray-400 py-8">
              <div className="w-8 h-8 border-2 border-[#7c4dff] border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-sm mt-2">Loading videos...</p>
            </div>
          ) : videos.length === 0 ? (
            <div className="text-center text-gray-400 py-8">
              <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              <p className="text-sm">No videos yet</p>
              <p className="text-xs text-gray-500 mt-1">Add a YouTube URL or upload a video</p>
            </div>
          ) : (
            videos.map((video) => (
              <div
                key={video.id}
                onClick={() => video.status === 'ready' && setSelectedVideoId(video.id)}
                className={`p-4 rounded-xl border-2 transition-all cursor-pointer group ${
                  selectedVideoId === video.id
                    ? 'border-[#7c4dff] bg-whisper-surface'
                    : 'border-whisper-border hover:border-[#7c4dff]/50 bg-whisper-surface'
                }`}
              >
                <div className="flex items-start gap-3">
                  {/* Thumbnail */}
                  <div className="w-16 h-12 rounded-lg bg-gradient-to-br from-gray-700 to-gray-800 flex-shrink-0 overflow-hidden">
                    {video.type === 'youtube' && video.youtubeId ? (
                      <img
                        src={`https://i.ytimg.com/vi/${video.youtubeId}/default.jpg`}
                        alt={video.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <svg className="w-full h-full text-gray-500 p-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                      </svg>
                    )}
                  </div>

                  {/* Video Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm text-gray-200 truncate">{video.title}</h3>
                    <div className="mt-1">{getStatusBadge(video.status, video.stage)}</div>
                  </div>

                  {/* Delete Button */}
                  {video.status === 'ready' && (
                    <button
                      onClick={(e) => handleDeleteVideo(e, video.id)}
                      className="p-1.5 hover:bg-red-500/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <svg className="w-4 h-4 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Sidebar;
