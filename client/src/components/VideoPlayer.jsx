import { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { useQuery } from '@tanstack/react-query';
import { videoApi } from '../services/api';

const VideoPlayer = ({ video }) => {
  const { theaterMode, setTheaterMode, videoSeekTime, setVideoSeekTime } = useApp();
  const [showDropdown, setShowDropdown] = useState(false);
  const videoRef = useRef(null);
  const iframeRef = useRef(null);

  const { data: videoFile } = useQuery({
    queryKey: ['videoFile', video.id],
    queryFn: () => videoApi.getVideoFile(video.id),
    enabled: video.type === 'upload',
  });

  // Handle video seeking
  useEffect(() => {
    if (videoSeekTime !== null) {
      if (video.type === 'youtube' && iframeRef.current) {
        // For YouTube videos, use postMessage to control the iframe
        iframeRef.current.contentWindow.postMessage(
          JSON.stringify({
            event: 'command',
            func: 'seekTo',
            args: [videoSeekTime, true]
          }),
          '*'
        );
      } else if (video.type === 'upload' && videoRef.current) {
        // For uploaded videos, use the HTML5 video API
        videoRef.current.currentTime = videoSeekTime;
      }
      // Reset seek time after seeking
      setVideoSeekTime(null);
    }
  }, [videoSeekTime, video.type, setVideoSeekTime]);

  const getVideoSrc = () => {
    if (video.type === 'youtube' && video.youtubeId) {
      return `https://www.youtube.com/embed/${video.youtubeId}?enablejsapi=1`;
    }
    if (video.type === 'upload' && videoFile?.path) {
      return `/${videoFile.path}`;
    }
    return null;
  };

  const videoSrc = getVideoSrc();

  return (
    <div className="h-full flex flex-col bg-whisper-dark">
      {/* Title Bar */}
      <div className="px-6 py-4 border-b border-whisper-border flex items-center justify-between flex-shrink-0">
        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-bold text-gray-200 truncate">{video.title}</h2>
          <p className="text-sm text-gray-400">{video.type === 'youtube' ? 'YouTube Video' : 'Uploaded Video'}</p>
        </div>
        <div className="flex items-center gap-2 relative">
          <button
            onClick={() => setTheaterMode(!theaterMode)}
            className="p-2 hover:bg-whisper-surface rounded-lg transition-colors group"
            title={theaterMode ? 'Exit Theater Mode' : 'Theater Mode'}
          >
            <svg className="w-5 h-5 text-gray-400 group-hover:text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {theaterMode ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
              )}
            </svg>
          </button>
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="p-2 hover:bg-whisper-surface rounded-lg transition-colors"
          >
            <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
            </svg>
          </button>
          {showDropdown && (
            <div className="absolute top-full right-0 mt-2 w-48 bg-whisper-surface rounded-xl border border-whisper-border shadow-xl overflow-hidden z-10">
              <button className="w-full px-4 py-3 text-left hover:bg-whisper-dark transition-colors flex items-center gap-3 text-sm text-gray-300">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download Transcript
              </button>
              <button className="w-full px-4 py-3 text-left hover:bg-whisper-dark transition-colors flex items-center gap-3 text-sm text-gray-300">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
                Share
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Video Container - Centered with rounded corners */}
      <div className="flex-1 flex items-center justify-center p-6 overflow-hidden">
        <div className="w-full h-full max-w-5xl mx-auto flex items-center">
          <div className="aspect-video w-full rounded-2xl overflow-hidden shadow-2xl bg-black">
            {videoSrc ? (
              video.type === 'youtube' ? (
                <iframe
                  ref={iframeRef}
                  src={videoSrc}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video
                  ref={videoRef}
                  src={videoSrc}
                  controls
                  className="w-full h-full"
                />
              )
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white">
                <div className="text-center">
                  <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  </svg>
                  <p>Video not available</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
