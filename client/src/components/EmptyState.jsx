const EmptyState = () => {
  return (
    <div className="flex-1 flex items-center justify-center p-8 bg-whisper-dark">
      <div className="text-center max-w-md">
        <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-[#7c4dff] to-[#448aff] flex items-center justify-center shadow-xl shadow-[#7c4dff]/30">
          <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="text-3xl font-bold text-gray-200 mb-3">Welcome to WhisperX</h2>
        <p className="text-gray-400 mb-8">
          Start by adding a YouTube video URL or uploading a video file from the sidebar.
          We'll transcribe it for you and make it searchable.
        </p>
        <div className="grid grid-cols-2 gap-4 text-left">
          <div className="p-4 rounded-xl bg-whisper-surface border border-whisper-border">
            <div className="w-10 h-10 rounded-lg bg-[#7c4dff]/20 flex items-center justify-center mb-3">
              <svg className="w-5 h-5 text-[#7c4dff]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-200 mb-1">Search</h3>
            <p className="text-sm text-gray-400">Find any moment in your videos</p>
          </div>
          <div className="p-4 rounded-xl bg-whisper-surface border border-whisper-border">
            <div className="w-10 h-10 rounded-lg bg-[#448aff]/20 flex items-center justify-center mb-3">
              <svg className="w-5 h-5 text-[#448aff]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-200 mb-1">Ask AI</h3>
            <p className="text-sm text-gray-400">Get answers about the content</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmptyState;
