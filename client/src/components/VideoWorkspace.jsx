import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { transcriptApi } from '../services/api';
import VideoPlayer from './VideoPlayer';
import InteractiveTranscript from './InteractiveTranscript';
import SummarySection from './SummarySection';
import SearchInterface from './SearchInterface';

const VideoWorkspace = ({ video }) => {
  const [activeTab, setActiveTab] = useState('transcript'); // 'transcript', 'summary', or 'search'
  const queryClient = useQueryClient();

  const generateSummaryMutation = useMutation({
    mutationFn: () => transcriptApi.generateSummary(video.id),
    onSuccess: (data) => {
      // Invalidate and refetch videos to get the updated summary
      queryClient.invalidateQueries(['videos']);
      // Switch to summary tab to show the result
      setActiveTab('summary');
    },
  });

  return (
    <div className="flex-1 flex flex-col bg-whisper-dark overflow-hidden">
      {/* Video Player */}
      <div className="flex-shrink-0">
        <VideoPlayer video={video} />
      </div>

      {/* Action Bar */}
      <div className="flex-shrink-0 px-6 py-4 border-b border-whisper-border">
        <div className="flex items-center gap-4">
          {/* Generate Summary Button */}
          <button
            onClick={() => generateSummaryMutation.mutate()}
            disabled={generateSummaryMutation.isPending}
            className="px-6 py-3 bg-gradient-to-r from-[#7c4dff] to-[#448aff] hover:shadow-[0_0_20px_rgba(124,77,255,0.4)] text-white rounded-xl font-semibold transition-all active:scale-95 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {generateSummaryMutation.isPending ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Generating...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Generate Summary
              </>
            )}
          </button>

          {/* Tabs */}
          <div className="flex-1 flex gap-2">
            <button
              onClick={() => setActiveTab('transcript')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                activeTab === 'transcript'
                  ? 'bg-whisper-surface text-gray-200 border border-whisper-border'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-whisper-surface/50'
              }`}
            >
              Transcript
            </button>
            <button
              onClick={() => setActiveTab('search')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                activeTab === 'search'
                  ? 'bg-whisper-surface text-gray-200 border border-whisper-border'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-whisper-surface/50'
              }`}
            >
              Search
            </button>
            <button
              onClick={() => setActiveTab('summary')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                activeTab === 'summary'
                  ? 'bg-whisper-surface text-gray-200 border border-whisper-border'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-whisper-surface/50'
              }`}
            >
              Summary
            </button>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden p-6">
        {activeTab === 'transcript' ? (
          <InteractiveTranscript video={video} />
        ) : activeTab === 'search' ? (
          <SearchInterface video={video} />
        ) : (
          <SummarySection video={video} />
        )}
      </div>
    </div>
  );
};

export default VideoWorkspace;
