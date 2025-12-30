import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.DEV ? '' : '', // Proxy handles this in dev, same origin in prod
});

export const videoApi = {
  // Get all videos
  getVideos: () => api.get('/api/videos').then(res => res.data),

  // Get video file path
  getVideoFile: (id) => api.get(`/api/video-file/${id}`).then(res => res.data),

  // Transcribe YouTube video
  transcribeYouTube: (url) => api.post('/transcribe-youtube', { url }).then(res => res.data),

  // Transcribe uploaded video
  transcribeUpload: (formData) => api.post('/transcribe-upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }).then(res => res.data),

  // Delete single video
  deleteVideo: (id) => api.delete(`/api/videos/${id}`).then(res => res.data),

  // Delete all videos
  deleteAllVideos: () => api.delete('/api/videos').then(res => res.data),
};

export const transcriptApi = {
  // Get full transcript
  getTranscript: (videoId) => api.get(`/api/transcript/${videoId}`).then(res => res.data),

  // Search transcript
  search: (videoId, query) => api.get('/search', {
    params: { videoId, q: query }
  }).then(res => res.data),

  // Ask AI question
  ask: (videoId, question) => api.post('/ask', { videoId, question }).then(res => res.data),

  // Generate summary
  generateSummary: (videoId) => api.post('/api/generate-summary', { videoId }).then(res => res.data),
};

export default api;
