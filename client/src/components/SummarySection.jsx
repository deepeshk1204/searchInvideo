const SummarySection = ({ video }) => {
  return (
    <div className="h-full bg-whisper-surface rounded-xl border border-whisper-border overflow-hidden flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-whisper-border flex-shrink-0">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#7c4dff] to-[#448aff] flex items-center justify-center shadow-lg shadow-[#7c4dff]/30">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-200">Video Summary</h3>
          <p className="text-sm text-gray-400">AI-generated overview</p>
        </div>
      </div>

      {/* Summary Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {video.summary ? (
          <div className="prose prose-sm max-w-none">
            <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{video.summary}</p>
          </div>
        ) : (
          <div className="text-center text-gray-400 py-8">
            <svg className="w-12 h-12 mx-auto mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-sm font-medium mb-2">No summary available</p>
            <p className="text-xs text-gray-500">Summary will be generated automatically</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SummarySection;
