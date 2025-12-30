import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { transcriptApi } from '../services/api';
import { useApp } from '../context/AppContext';

const SearchInterface = ({ video }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const { setVideoSeekTime } = useApp();

  const { data: searchResults = [], isLoading } = useQuery({
    queryKey: ['search', video.id, searchQuery],
    queryFn: () => transcriptApi.search(video.id, searchQuery),
    enabled: searchQuery.length > 0,
  });

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleResultClick = (timestamp) => {
    setVideoSeekTime(timestamp);
  };

  const highlightText = (text, query) => {
    if (!query) return text;
    const regex = new RegExp(`(${query})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, i) =>
      regex.test(part) ? (
        <mark key={i} className="bg-[#7c4dff]/30 text-[#7c4dff] rounded px-0.5">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  return (
    <div className="h-full bg-whisper-surface rounded-xl border border-whisper-border overflow-hidden flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-whisper-border">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#7c4dff] to-[#448aff] flex items-center justify-center shadow-lg shadow-[#7c4dff]/30">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-200">Search Transcript</h3>
          <p className="text-sm text-gray-400">Find moments in the video</p>
        </div>
      </div>

      {/* Search Input */}
      <div className="p-4 border-b border-whisper-border">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for keywords..."
            className="w-full px-4 py-3 pl-11 bg-whisper-dark border border-whisper-border rounded-xl text-sm placeholder-gray-500 text-gray-200 focus:outline-none focus:ring-2 focus:ring-[#7c4dff] focus:border-transparent transition-all"
          />
          <svg className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {/* Search Results */}
      <div className="flex-1 overflow-y-auto p-4">
        {!searchQuery ? (
          <div className="text-center text-gray-400 text-sm py-8">
            <svg className="w-12 h-12 mx-auto mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <p>Enter a search term to find moments</p>
          </div>
        ) : isLoading ? (
          <div className="text-center text-gray-400 py-8">
            <div className="w-8 h-8 border-2 border-[#7c4dff] border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-sm mt-2">Searching...</p>
          </div>
        ) : searchResults.length === 0 ? (
          <div className="text-center text-gray-400 text-sm py-8">
            <svg className="w-12 h-12 mx-auto mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M12 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p>No results found for "{searchQuery}"</p>
          </div>
        ) : (
          <div className="space-y-2">
            {searchResults.map((result, index) => (
              <div
                key={index}
                onClick={() => handleResultClick(result.start)}
                className="p-3 bg-whisper-dark border border-whisper-border rounded-xl hover:border-[#7c4dff] hover:shadow-md transition-all cursor-pointer group"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 px-2 py-1 bg-[#7c4dff]/10 border border-[#7c4dff]/20 text-[#7c4dff] rounded-lg text-xs font-semibold">
                    {formatTime(result.start)}
                  </div>
                  <p className="flex-1 text-sm text-gray-300 leading-relaxed">
                    {highlightText(result.text, searchQuery)}
                  </p>
                  <svg className="w-4 h-4 text-gray-400 group-hover:text-[#7c4dff] transition-colors flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  </svg>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchInterface;
