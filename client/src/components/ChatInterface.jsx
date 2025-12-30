import { useState, useEffect, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useApp } from '../context/AppContext';
import { transcriptApi } from '../services/api';

const ChatInterface = ({ video }) => {
  const { getChatHistory, addChatMessage, clearChatHistory } = useApp();
  const [question, setQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatMessagesRef = useRef(null);

  const chatHistory = getChatHistory(video.id);

  const askMutation = useMutation({
    mutationFn: ({ videoId, question }) => transcriptApi.ask(videoId, question),
    onSuccess: (data) => {
      addChatMessage(video.id, 'ai', data.answer || "I don't know.");
      setIsLoading(false);
    },
    onError: () => {
      addChatMessage(video.id, 'ai', "Failed to get response. Please try again.");
      setIsLoading(false);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!question.trim() || isLoading) return;

    addChatMessage(video.id, 'user', question);
    setQuestion('');
    setIsLoading(true);
    askMutation.mutate({ videoId: video.id, question });
  };

  const handleClear = () => {
    if (confirm('Clear chat history for this video?')) {
      clearChatHistory(video.id);
    }
  };

  useEffect(() => {
    // Auto-scroll to bottom
    if (chatMessagesRef.current) {
      chatMessagesRef.current.scrollTop = chatMessagesRef.current.scrollHeight;
    }
  }, [chatHistory, isLoading]);

  return (
    <div className="h-full bg-whisper-dark flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-whisper-border flex-shrink-0">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#7c4dff] to-[#448aff] flex items-center justify-center shadow-lg shadow-[#7c4dff]/30">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-200">AI Co-pilot</h3>
          <p className="text-sm text-gray-400">Ask questions about the video</p>
        </div>
        <button
          onClick={handleClear}
          className="p-2 hover:bg-whisper-surface rounded-lg transition-colors group"
          title="Clear chat"
        >
          <svg className="w-5 h-5 text-gray-400 group-hover:text-gray-200 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>

      {/* Chat Messages */}
      <div
        ref={chatMessagesRef}
        className="flex-1 overflow-y-auto p-6 space-y-4"
      >
        {chatHistory.length === 0 && !isLoading ? (
          <div className="text-center text-gray-400 text-sm py-8">
            <svg className="w-12 h-12 mx-auto mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <p>Start a conversation by asking a question</p>
          </div>
        ) : (
          <>
            {chatHistory.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 animate-slide-in ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'ai' && (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#7c4dff] to-[#448aff] flex items-center justify-center flex-shrink-0 shadow-md">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                )}
                <div className={`max-w-[80%] px-4 py-3 rounded-2xl shadow-md ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-[#7c4dff] to-[#448aff] text-white rounded-tr-sm'
                    : 'bg-whisper-surface border border-whisper-border rounded-tl-sm'
                }`}>
                  <p className={`text-sm leading-relaxed ${msg.role === 'user' ? 'text-white' : 'text-gray-300'}`}>
                    {msg.message}
                  </p>
                </div>
                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#448aff] to-[#7c4dff] flex items-center justify-center flex-shrink-0 shadow-md">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-3 justify-start animate-slide-in">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#7c4dff] to-[#448aff] flex items-center justify-center flex-shrink-0 shadow-md">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <div className="max-w-[80%] bg-whisper-surface border border-whisper-border px-4 py-3 rounded-2xl rounded-tl-sm shadow-md">
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 border-2 border-[#7c4dff] border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-sm text-[#7c4dff] font-medium">AI is thinking...</span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Chat Input - Glassmorphism Footer */}
      <div className="p-4 border-t border-whisper-border backdrop-blur-md bg-whisper-surface/80 flex-shrink-0">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question..."
            disabled={isLoading}
            className="flex-1 px-4 py-3 bg-whisper-dark border border-whisper-border rounded-xl text-sm placeholder-gray-500 text-gray-200 focus:outline-none focus:ring-2 focus:ring-[#7c4dff] focus:border-transparent transition-all disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isLoading || !question.trim()}
            className="px-4 py-3 bg-gradient-to-r from-[#7c4dff] to-[#448aff] hover:shadow-[0_0_20px_rgba(124,77,255,0.4)] text-white rounded-xl font-semibold transition-all active:scale-95 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatInterface;
