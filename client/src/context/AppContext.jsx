import { createContext, useContext, useState } from 'react';

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const [selectedVideoId, setSelectedVideoId] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [theaterMode, setTheaterMode] = useState(false);
  const [chatSessions, setChatSessions] = useState({});
  const [videoSeekTime, setVideoSeekTime] = useState(null);

  // Chat session management
  const addChatMessage = (videoId, role, message) => {
    setChatSessions(prev => ({
      ...prev,
      [videoId]: [...(prev[videoId] || []), { role, message, id: `msg-${Date.now()}-${Math.random()}` }]
    }));
  };

  const clearChatHistory = (videoId) => {
    setChatSessions(prev => ({
      ...prev,
      [videoId]: []
    }));
  };

  const getChatHistory = (videoId) => {
    return chatSessions[videoId] || [];
  };

  const value = {
    selectedVideoId,
    setSelectedVideoId,
    sidebarCollapsed,
    setSidebarCollapsed,
    theaterMode,
    setTheaterMode,
    chatSessions,
    addChatMessage,
    clearChatHistory,
    getChatHistory,
    videoSeekTime,
    setVideoSeekTime,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
