import { useApp } from '../context/AppContext';
import { useQuery } from '@tanstack/react-query';
import { videoApi } from '../services/api';
import EmptyState from './EmptyState';
import VideoWorkspace from './VideoWorkspace';

const MainContent = () => {
  const { selectedVideoId } = useApp();
  const { data: videos = [] } = useQuery({
    queryKey: ['videos'],
    queryFn: videoApi.getVideos,
  });

  const selectedVideo = videos.find(v => v.id === selectedVideoId);

  if (!selectedVideo) {
    return <EmptyState />;
  }

  return <VideoWorkspace video={selectedVideo} />;
};

export default MainContent;
