# React Migration Plan

## Project Structure
```
client/
├── src/
│   ├── components/
│   │   ├── Sidebar/
│   │   │   ├── Sidebar.jsx
│   │   │   ├── VideoList.jsx
│   │   │   └── AddVideoForm.jsx
│   │   ├── VideoPlayer/
│   │   │   ├── VideoPlayer.jsx
│   │   │   └── VideoTitleBar.jsx
│   │   ├── Controls/
│   │   │   ├── ChatInterface.jsx
│   │   │   ├── SearchTranscript.jsx
│   │   │   └── Summary.jsx
│   │   ├── SplitPane/
│   │   │   ├── SplitPane.jsx
│   │   │   └── ResizeDivider.jsx
│   │   └── EmptyState.jsx
│   ├── hooks/
│   │   ├── useVideos.js
│   │   ├── useChat.js
│   │   ├── useSearch.js
│   │   └── useResizable.js
│   ├── context/
│   │   └── AppContext.jsx
│   ├── services/
│   │   └── api.js
│   ├── App.jsx
│   └── main.jsx
├── package.json
└── vite.config.js
```

## Migration Steps

### Phase 1: Setup ✓
- [x] Create Vite React project
- [x] Install dependencies (axios, react-query)
- [ ] Configure Tailwind CSS
- [ ] Setup API proxy in vite.config.js

### Phase 2: Core Components
- [ ] Create AppContext for global state
- [ ] Implement API service layer
- [ ] Build Sidebar component
- [ ] Build VideoPlayer component
- [ ] Build SplitPane with resize functionality

### Phase 3: Features
- [ ] Implement Chat interface with session management
- [ ] Implement Search functionality
- [ ] Add theater mode
- [ ] Add keyboard shortcuts

### Phase 4: Polish
- [ ] Add loading states
- [ ] Add error boundaries
- [ ] Optimize re-renders
- [ ] Add animations

### Phase 5: Production
- [ ] Build for production
- [ ] Update server to serve React build
- [ ] Test all functionality

## Key Improvements in React Version
1. **Better State Management**: React Query for server state, Context for UI state
2. **Component Reusability**: Modular components
3. **Type Safety**: Can add TypeScript later
4. **Better Performance**: Optimized re-renders with React.memo and useMemo
5. **Easier Testing**: Component-based testing
6. **Hot Module Replacement**: Faster development
