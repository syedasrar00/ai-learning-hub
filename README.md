# [AI Learning Hub - Personal AI/ML Roadmap Tracker](https://ailearninhub.netlify.app/)

A sophisticated React application for tracking your four-week AI/ML and Generative AI learning journey. Built with modern tooling and a premium SaaS dashboard aesthetic.

**Status**: ✅ Fully functional - builds and runs successfully

## Features

### 🎯 Learning Roadmap
- **Four-week structured curriculum** with 22 carefully curated resources
- **Interactive roadmap visualization** with progress tracking per week
- **Capstone project tracker** with 10-milestone checklist

### 📺 Embedded Learning Experience
- **YouTube player integration** using privacy-enhanced domains (`youtube-nocookie.com`)
- **YouTube IFrame API** for playback position tracking and resume capability
- **iframe support** for interactive courses (Kaggle, Google, Hugging Face, Elements of AI, etc.)
- **Graceful fallbacks** for resources that block embedding (Coursera, GitHub, DeepLearning.AI)
- **External link handling** with proper attribution

### 📊 Progress Tracking
- **Multi-level progress**: resource, topic, week, and overall roadmap
- **Visual charts** with Recharts (circular progress, bar charts, heatmaps, area charts)
- **Learning streak** calculation (current and longest) with daily goal tracking
- **Manual session recording** with duration and optional notes
- **Auto-calculation** of progress percentages across all levels

### 📝 Notes & Bookmarks
- **Per-resource notes** with Markdown-style text area support
- **Bookmark system** for important resources (persisted)
- **Search and filter** across all notes by resource, provider, or content
- **Export/import** functionality (JSON backup/restore)

### 📈 Activity Analytics
- **365-day activity heatmap** (GitHub-style contribution graph)
- **Weekly/Monthly learning time charts** with bar/area visualizations
- **Streak tracking** (current streak, longest streak)
- **Recent activity feed** with timestamps and activity types
- **Session history** with resource context

### ⚙️ Settings & Data Management
- **Light/Dark/System theme** with persistence and OS preference detection
- **Daily learning goal** configuration (15-480 minutes, with presets)
- **View preferences** (grid/list for lesson views)
- **Notification preferences** (UI settings for daily reminders, streak alerts, weekly reports)
- **Full data export/import** as JSON (complete backup including progress, notes, sessions, project)
- **Progress reset** with confirmation dialog
- **Privacy-first**: all data stored locally, no external API calls, no tracking

## Tech Stack

- **React 19** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS v4** for styling (with custom theme utilities)
- **Radix UI primitives** for accessible, unstyled components (shadcn/ui pattern)
- **Zustand** for state management with LocalStorage persistence (via `zustand/middleware/persist`)
- **React Router v7** for navigation
- **Recharts** for data visualizations
- **Framer Motion** for animations
- **Lucide React** for icons
- **date-fns** for date utilities
- **TypeScript strict mode** (with relaxed linting for development)

## Getting Started

### Prerequisites
- Node.js 18+
- npm 9+

### Installation

```bash
# Navigate to the project
cd D:\syed\carrer-app-v11

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The production build will be in the `dist` folder (ready for static hosting).

### Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run oxlint (if configured) |

## Project Structure

```
src/
├── components/
│   ├── common/           # 20+ reusable UI components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Dialog.tsx
│   │   ├── AlertDialog.tsx
│   │   ├── DropdownMenu.tsx
│   │   ├── Tooltip.tsx
│   │   ├── Tabs.tsx
│   │   ├── Select.tsx
│   │   ├── Switch.tsx
│   │   ├── Progress.tsx
│   │   ├── Badge.tsx
│   │   ├── Input.tsx
│   │   ├── Textarea.tsx
│   │   ├── Label.tsx
│   │   ├── Avatar.tsx
│   │   ├── Separator.tsx
│   │   ├── ScrollArea.tsx
│   │   ├── Collapsible.tsx
│   │   ├── Popover.tsx
│   │   └── HoverCard.tsx
│   ├── layout/
│   │   ├── Sidebar.tsx   # Collapsible navigation with progress
│   │   ├── Header.tsx    # Top bar with search, theme, user menu
│   │   └── Layout.tsx    # Main layout wrapper
│   └── ...
├── pages/                # 9 page components
│   ├── Dashboard.tsx     # Overview, stats, charts, continue learning, daily goal
│   ├── Roadmap.tsx       # 4-week interactive timeline with filters
│   ├── AllLessons.tsx    # Searchable/filterable lesson library (grid/list)
│   ├── VideoLibrary.tsx  # Video/playlist browser with embedded previews
│   ├── LearningRoom.tsx  # Embedded player, notes, navigation sidebar
│   ├── Notes.tsx         # Notes manager with search, export/import
│   ├── Projects.tsx      # Capstone project with checklist & links
│   ├── Activity.tsx      # Heatmap, streak, charts, session history
│   └── Settings.tsx      # Theme, goals, data management, app info
├── data/
│   └── roadmap.ts        # Curriculum data (22 resources + capstone)
├── store/
│   └── index.ts          # Zustand store with LocalStorage persistence
├── types/
│   └── index.ts          # TypeScript type definitions
├── utils/
│   └── cn.ts             # Class name utility (clsx + tailwind-merge)
└── services/             # Reserved for external integrations
```

## Data Persistence

All data is stored in **LocalStorage** under the key `ai-learning-hub-v1`. This includes:

- Resource completion status and progress
- Notes and bookmarks
- Learning sessions and activity history
- Project checklist and metadata
- User settings (theme, daily goal, preferences)

Data survives browser refreshes and closures. Use the **Export** feature in Settings to create a backup JSON file.

### Storage Schema Versioning
- Version 1: Initial schema
- Automatic migration on schema changes
- Graceful handling of corrupted/missing data

## Roadmap Curriculum

### Week 1: Foundations (6 resources)
- Andrew Ng - AI for Everyone (Coursera/DeepLearning.AI)
- 3Blue1Brown - Neural Networks (YouTube Playlist) 🎬 **Embedded**
- Elements of AI (University of Helsinki) 🖥️ **Interactive**
- Google ML Crash Course 🖥️ **Interactive**
- Kaggle Learn - Python 🖥️ **Interactive**
- Kaggle Learn - Intro to ML 🖥️ **Interactive**

### Week 2: Large Language Models (5 resources)
- Andrej Karpathy - Intro to LLMs (YouTube) 🎬 **Embedded**
- Andrej Karpathy - Neural Networks: Zero to Hero (GitHub) 📁 **GitHub**
- DeepLearning.AI - ChatGPT Prompt Engineering 📚 **Course**
- Hugging Face - LLM Course 🖥️ **Interactive**
- Anthropic - Prompt Engineering Tutorial 📁 **GitHub**

### Week 3: RAG & AI Agents (6 resources)
- DeepLearning.AI - LangChain for LLM Apps 📚 **Course**
- DeepLearning.AI - Advanced RAG 📚 **Course**
- DeepLearning.AI - AI Agents in LangGraph 📚 **Course**
- Hugging Face - AI Agents Course 🖥️ **Interactive**
- DeepLearning.AI - MCP with Anthropic 📚 **Course**
- Microsoft - AI Agents for Beginners (GitHub) 📁 **GitHub**

### Week 4: Build & Ship (5 resources)
- Full Stack Deep Learning - LLM Bootcamp 📚 **Course**
- DeepLearning.AI - Evaluating AI Agents 📚 **Course**
- Made With ML - MLOps 🖥️ **Interactive**
- Microsoft - Generative AI for Beginners (GitHub) 📁 **GitHub**
- DataTalksClub - LLM Zoomcamp (GitHub) 📁 **GitHub**

### Capstone Project
Build and deploy an end-to-end AI application with 10 milestones:
1. Identify a real-world problem
2. Define project requirements
3. Select AI/LLM approach
4. Build the application
5. Implement RAG/agents/AI capabilities
6. Add evaluation and testing
7. Build API or application interface
8. Deploy the application
9. Document architecture
10. Publish final project

## Keyboard Shortcuts

- `Tab` / `Shift+Tab` - Navigate focusable elements
- `Enter` / `Space` - Activate buttons
- `Escape` - Close modals/dropdowns/tooltips
- `⌘K` - Search (planned for future)

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Privacy

- **No external API calls** for core functionality
- **No analytics or tracking** (no Google Analytics, Mixpanel, etc.)
- **All data stays in your browser** (LocalStorage only)
- **No account required** - start learning immediately
- **No cookies** - uses LocalStorage exclusively
- **Open source** - audit the code yourself

## License

MIT License - Feel free to use and modify for your own learning journey.

## Acknowledgments

Curriculum resources sourced from:
- Andrew Ng / DeepLearning.AI / Coursera
- 3Blue1Brown (Grant Sanderson)
- University of Helsinki (Elements of AI)
- Google Developers
- Kaggle
- Andrej Karpathy
- Hugging Face
- Anthropic
- Microsoft
- Full Stack Deep Learning
- Made With ML
- DataTalksClub

---

**Built with ❤️ for AI/ML learners everywhere**

*Track your progress, stay consistent, and ship your capstone project!*
