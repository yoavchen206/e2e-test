# ResumeApp Mobile — React Native (Expo SDK 55)

A cross-platform iOS + Android AI-powered resume builder built with Expo Router, Zustand, TanStack Query, and NativeWind.

## Tech Stack

| Layer | Package |
|---|---|
| Framework | React Native 0.77 + Expo SDK 55 |
| Routing | Expo Router v55 (file-based) |
| Styling | NativeWind v4 (Tailwind CSS) |
| State | Zustand v5 |
| Server State | TanStack Query v5 |
| Forms | React Hook Form v7 |
| Auth | Supabase Auth + expo-secure-store |
| Bottom Sheets | @gorhom/bottom-sheet v5 |
| Animations | React Native Reanimated v3 |
| Offline Storage | react-native-mmkv |

## Directory Structure

```
apps/mobile/
├── app/                    # Expo Router file-based routes
│   ├── _layout.tsx         # Root layout (QueryClient, GestureHandler)
│   ├── index.tsx           # Auth guard redirect
│   ├── (auth)/             # Auth screens (welcome, sign-in, sign-up, forgot-password)
│   ├── (tabs)/             # Tab screens (home, inspiration, profile)
│   └── editor/[id].tsx     # Resume editor (dynamic route)
├── components/
│   ├── ui/                 # Reusable UI atoms (Button, TextInput, Card, etc.)
│   ├── resume/             # Resume-specific components (sections, cards)
│   ├── ai/                 # AI chat panel with SSE streaming
│   ├── export/             # Export sheet with polling
│   └── inspiration/        # Inspiration board components
├── stores/                 # Zustand stores (auth, resume, aiChat)
├── hooks/                  # Custom hooks (useAutoSave, useAIChat, useExportPolling)
├── lib/                    # API client, Supabase client
├── constants/              # Design tokens, API config
└── global.css              # NativeWind/Tailwind entry point
```

## Key Features

### Auth Screens
- **Welcome** — Hero, feature bullets, CTA
- **Sign In / Sign Up** — React Hook Form with validation
- **Forgot Password** — Supabase password reset flow

### Home (Resumes Tab)
- 2-column resume card grid with pull-to-refresh
- Create, rename, duplicate, soft-delete resumes
- Dynamic time-ago labels

### Resume Editor
- All 6 section accordions: Contact, Summary, Experience, Education, Skills, Projects
- 3-second debounced auto-save with MMKV offline queue
- SaveIndicator shows saving / saved / offline / conflict states
- Per-section AI suggestion button opens AIChatPanel

### AI Chat Panel
- @gorhom/bottom-sheet with snap points 50%/85%
- SSE streaming token-by-token rendering
- Quick-start prompt chips
- Thumbs up/down feedback (fire-and-forget)
- Rate limit warning banner

### Export Sheet
- PDF and PNG format selection
- 2-second polling on job status (up to 60s)
- Native Share sheet integration
- Success animation, error state, retry

### Inspiration Board
- Infinite scroll masonry-style grid
- Category filter chips (tech, design, business, healthcare, creative, finance)
- Bookmark toggle with optimistic update
- Full-detail modal with large image view

### Profile Screen
- User stats row (exports, resumes, AI usage)
- Pro upgrade CTA
- AI data opt-out toggle
- Sign out + account deletion with confirmation dialogs

## Environment Variables

Copy `.env.example` to `.env.local`:

```bash
EXPO_PUBLIC_API_URL=https://api.resumeapp.com/v1
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

## Development

```bash
# From workspace root:
npm install --legacy-peer-deps

# Start Expo dev server:
cd apps/mobile && npx expo start
```

## Build (EAS)

```bash
# Install EAS CLI:
npm install -g eas-cli

# Build for iOS/Android:
eas build --platform all
```
