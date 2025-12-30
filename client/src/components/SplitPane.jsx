import { useState, useEffect, useRef } from 'react';
import VideoPlayer from './VideoPlayer';
import ControlsPane from './ControlsPane';

const SplitPane = ({ video }) => {
  const [videoHeight, setVideoHeight] = useState(350);
  const [isResizing, setIsResizing] = useState(false);
  const startYRef = useRef(0);
  const startHeightRef = useRef(0);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isResizing) return;

      const diff = e.clientY - startYRef.current;
      const newHeight = startHeightRef.current + diff;
      const constrainedHeight = Math.max(200, Math.min(600, newHeight));
      setVideoHeight(constrainedHeight);
    };

    const handleMouseUp = () => {
      if (isResizing) {
        setIsResizing(false);
        document.body.classList.remove('select-none', 'cursor-row-resize');
      }
    };

    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.classList.add('select-none', 'cursor-row-resize');
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  const handleMouseDown = (e) => {
    setIsResizing(true);
    startYRef.current = e.clientY;
    startHeightRef.current = videoHeight;
    e.preventDefault();
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Video Pane */}
      <div
        style={{ height: `${videoHeight}px` }}
        className="flex-shrink-0 overflow-hidden"
      >
        <VideoPlayer video={video} />
      </div>

      {/* Resize Divider */}
      <div
        onMouseDown={handleMouseDown}
        className={`h-1.5 cursor-row-resize flex items-center justify-center transition-colors ${
          isResizing ? 'bg-blue-500/20' : 'bg-transparent hover:bg-blue-500/10'
        }`}
      >
        <div className={`h-0.5 w-12 rounded-full transition-all ${
          isResizing ? 'bg-blue-500 w-16' : 'bg-gray-300 hover:bg-blue-500 hover:w-16'
        }`} />
      </div>

      {/* Controls Pane - Takes remaining space */}
      <div className="flex-1 overflow-hidden">
        <ControlsPane video={video} />
      </div>
    </div>
  );
};

export default SplitPane;
