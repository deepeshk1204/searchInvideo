import { useQuery } from '@tanstack/react-query';
import { transcriptApi } from '../services/api';
import { useApp } from '../context/AppContext';

const InteractiveTranscript = ({ video }) => {
  const { setVideoSeekTime } = useApp();
  const { data: transcript = [], isLoading } = useQuery({
    queryKey: ['transcript', video.id],
    queryFn: () => transcriptApi.getTranscript(video.id),
  });

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleTimestampClick = (timestamp) => {
    setVideoSeekTime(timestamp);
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center text-gray-400">
          <div className="w-8 h-8 border-2 border-[#7c4dff] border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-sm mt-2">Loading transcript...</p>
        </div>
      </div>
    );
  }

  if (!transcript || transcript.length === 0) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center text-gray-400">
          <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-sm">No transcript available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full bg-whisper-surface rounded-xl border border-whisper-border overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-6 py-4 border-b border-whisper-border">
        <h3 className="text-lg font-semibold text-gray-200">Transcript</h3>
        <p className="text-sm text-gray-400">Click on timestamps to navigate</p>
      </div>

      {/* Transcript Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {transcript.map((segment, index) => (
          <div
            key={index}
            className="group flex gap-4 hover:bg-whisper-dark/50 p-3 rounded-lg transition-all cursor-pointer"
            onClick={() => handleTimestampClick(segment.start)}
          >
            {/* Timestamp */}
            <button className="flex-shrink-0 px-3 py-1 bg-[#7c4dff]/10 border border-[#7c4dff]/20 text-[#7c4dff] rounded-lg text-sm font-semibold hover:bg-[#7c4dff]/20 transition-all">
              {formatTime(segment.start)}
            </button>

            {/* Text */}
            <p className="flex-1 text-gray-300 leading-relaxed">
              {segment.text}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default InteractiveTranscript;
