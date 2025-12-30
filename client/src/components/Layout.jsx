import { useState } from 'react';
import { useApp } from '../context/AppContext';
import Sidebar from './Sidebar';
import MainContent from './MainContent';
import ChatInterface from './ChatInterface';
import { useQuery } from '@tanstack/react-query';
import { videoApi } from '../services/api';

const Layout = () => {
  const { selectedVideoId } = useApp();
  const [chatPanelOpen, setChatPanelOpen] = useState(false);

  const { data: videos = [] } = useQuery({
    queryKey: ['videos'],
    queryFn: videoApi.getVideos,
  });

  const selectedVideo = videos.find(v => v.id === selectedVideoId);

  return (
    <div className="flex h-screen overflow-hidden bg-whisper-dark">
      {/* Column 1: Sidebar (Fixed 280px on desktop, hidden on mobile unless collapsed) */}
      <Sidebar />

      {/* Column 2: Video & Content Workspace (Flexible) */}
      <MainContent />

      {/* Column 3: AI Co-pilot Chat (Fixed 350px on desktop, overlay on mobile/tablet) */}
      {selectedVideo && (
        <>
          {/* Desktop: Fixed column */}
          <div className="hidden xl:flex w-[350px] flex-shrink-0 border-l border-whisper-border flex-col">
            <ChatInterface video={selectedVideo} />
          </div>

          {/* Mobile/Tablet: Floating button to open chat */}
          <button
            onClick={() => setChatPanelOpen(!chatPanelOpen)}
            className="xl:hidden fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-[#7c4dff] to-[#448aff] rounded-full shadow-lg shadow-[#7c4dff]/50 flex items-center justify-center z-50 hover:shadow-[0_0_20px_rgba(124,77,255,0.6)] transition-all active:scale-95"
          >
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </button>

          {/* Mobile/Tablet: Overlay panel */}
          {chatPanelOpen && (
            <>
              {/* Backdrop */}
              <div
                className="xl:hidden fixed inset-0 bg-black/50 z-40"
                onClick={() => setChatPanelOpen(false)}
              />

              {/* Chat panel */}
              <div className="xl:hidden fixed right-0 top-0 bottom-0 w-full sm:w-96 bg-whisper-dark border-l border-whisper-border z-50 flex flex-col animate-slide-in">
                <ChatInterface video={selectedVideo} />
                <button
                  onClick={() => setChatPanelOpen(false)}
                  className="absolute top-4 left-4 p-2 bg-whisper-surface rounded-lg hover:bg-whisper-border transition-colors"
                >
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default Layout;
