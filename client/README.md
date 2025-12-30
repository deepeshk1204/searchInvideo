# WhisperX React Client

Modern React frontend for the WhisperX video transcription service.

## Features

- **Modern React Stack**: Built with React 18, Vite, and Tailwind CSS
- **State Management**: React Context API for global state
- **Data Fetching**: React Query for server state management
- **Glassmorphism UI**: Beautiful, modern design with backdrop blur effects
- **Resizable Split Pane**: Drag to resize the video player and controls
- **Chat Interface**: Per-video chat sessions with AI Q&A
- **Search**: Real-time transcript search with highlighting
- **YouTube & Upload**: Support for both YouTube URLs and local video files

## Getting Started

### Prerequisites

Make sure the backend server is running on port 3000:

```bash
# From the project root directory
npm start
```

### Running the React App

```bash
# Navigate to the client directory
cd client

# Install dependencies (if not already done)
npm install

# Start the development server
npm run dev
```

The React app will be available at [http://localhost:5173](http://localhost:5173)

## Project Structure

```
client/
├── src/
│   ├── components/
│   │   ├── Layout.jsx              # Main layout wrapper
│   │   ├── Sidebar.jsx             # Video list and actions
│   │   ├── MainContent.jsx         # Content area router
│   │   ├── EmptyState.jsx          # Empty state placeholder
│   │   ├── SplitPane.jsx           # Resizable split view
│   │   ├── VideoPlayer.jsx         # Video display with controls
│   │   ├── ControlsPane.jsx        # Right pane container
│   │   ├── ChatInterface.jsx       # AI chat component
│   │   └── SearchInterface.jsx     # Transcript search
│   ├── context/
│   │   └── AppContext.jsx          # Global state management
│   ├── services/
│   │   └── api.js                  # API client functions
│   ├── App.jsx                     # Root component
│   ├── main.jsx                    # Entry point
│   └── index.css                   # Global styles
├── public/                         # Static assets
├── index.html                      # HTML template
├── tailwind.config.js              # Tailwind configuration
├── postcss.config.js               # PostCSS configuration
└── vite.config.js                  # Vite configuration
```

## API Proxy

The Vite dev server is configured to proxy all API requests to the backend server:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3000`

All requests to `/api/*`, `/transcribe-*`, `/ask`, `/search`, `/uploads/*`, and `/video/*` are automatically forwarded to the backend.

## Component Architecture

### State Management

- **AppContext**: Manages global state including selected video, sidebar state, theater mode, and chat sessions
- **React Query**: Handles server state, caching, and automatic refetching

### Key Components

1. **Sidebar**:
   - Displays video list with thumbnails
   - YouTube URL input
   - File upload
   - Delete actions
   - Auto-refreshes every 2 seconds to show processing status

2. **SplitPane**:
   - Resizable layout (300-800px width constraint)
   - Drag divider to adjust sizes
   - Smooth mouse tracking

3. **VideoPlayer**:
   - YouTube iframe or local video element
   - Theater mode toggle
   - Dropdown menu for actions

4. **ChatInterface**:
   - Per-video chat sessions
   - Persistent chat history
   - Auto-scroll to latest message
   - Clear chat functionality

5. **SearchInterface**:
   - Real-time search with debouncing
   - Keyword highlighting
   - Clickable timestamps

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

### Styling

The app uses Tailwind CSS with custom utilities:

- `.glass` - Glassmorphism effect (backdrop blur + transparency)
- `.hover-lift` - Subtle lift animation on hover
- Custom gradient backgrounds
- Smooth transitions throughout

## Building for Production

```bash
# Build the app
npm run build

# The output will be in the dist/ directory
```

To serve the built React app from the Express backend, update [server.js](../server.js) to serve the `dist/` folder.

## Differences from Vanilla JS Version

### Improvements

1. **Better State Management**: React Context + React Query vs. global variables
2. **Component Reusability**: Modular components vs. monolithic HTML
3. **Type Safety**: Easier to add TypeScript if needed
4. **Performance**: Virtual DOM and automatic optimizations
5. **Developer Experience**: Hot Module Replacement (HMR), better debugging
6. **Maintainability**: Clear separation of concerns

### Feature Parity

All features from the vanilla JS version have been migrated:
- ✅ YouTube URL transcription
- ✅ Video file upload
- ✅ Chat interface with sessions
- ✅ Transcript search
- ✅ Resizable split pane
- ✅ Theater mode
- ✅ Video thumbnails
- ✅ Status tracking
- ✅ Delete videos

## Testing Both Versions

You can run both versions simultaneously:

- **React version**: [http://localhost:5173](http://localhost:5173)
- **Vanilla JS version**: [http://localhost:3000](http://localhost:3000)

Both connect to the same backend and database, so you can compare functionality side-by-side.

## Next Steps

### Potential Enhancements

1. **TypeScript**: Add type safety
2. **Tests**: Jest + React Testing Library
3. **PWA**: Add service worker for offline support
4. **Keyboard Shortcuts**: Implement keyboard navigation
5. **Export**: Download transcripts as SRT, VTT, or TXT
6. **Share**: Generate shareable links
7. **Themes**: Dark mode support
8. **Analytics**: Track usage patterns

## Troubleshooting

### Port Already in Use

If port 5173 is already in use, Vite will automatically try the next available port.

### API Requests Failing

Make sure the backend server is running on port 3000. Check the terminal for errors.

### Styles Not Loading

If Tailwind styles aren't applying, try:
```bash
rm -rf node_modules
npm install
npm run dev
```

## License

MIT
