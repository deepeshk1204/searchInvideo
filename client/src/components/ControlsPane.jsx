import ChatInterface from './ChatInterface';
import SearchInterface from './SearchInterface';
import SummarySection from './SummarySection';

const ControlsPane = ({ video }) => {
  return (
    <div className="h-full flex gap-4 p-4 overflow-hidden bg-gradient-to-r from-gray-50/50 to-white/50">
      <div className="flex-1 overflow-y-auto">
        <SummarySection video={video} />
      </div>
      <div className="flex-1 overflow-y-auto">
        <SearchInterface video={video} />
      </div>
      <div className="flex-1 overflow-y-auto">
        <ChatInterface video={video} />
      </div>
    </div>
  );
};

export default ControlsPane;
