# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

Start development server:
```bash
WATCHPACK_POLLING=true npm run dev
```

Build the application:
```bash
npm run build
```

Linting:
```bash
npm run lint
```

Database operations:
- Uses **Supabase** as Backend-as-a-Service
- Database schema managed through Supabase Dashboard
- See `supabase-setup.sql` for initial table creation scripts

## Architecture Overview

This is an AI-powered interview application built with Next.js, tRPC, Supabase, and Tailwind CSS. The application supports both App Router (`src/app/`) and Pages Router (`src/pages/`) patterns.

### Key Technologies
- **Next.js 14** with hybrid routing (App + Pages Router)
- **Clerk** for authentication
- **Supabase** for database and authentication
- **HeyGen Streaming Avatar** for AI avatar interactions
- **Deepgram** for speech-to-text
- **Google Gemini Flash** for chat completions and interview analysis
- **Hume AI** for emotion detection
- **Three.js/React Three Fiber** for 3D rendering

### Core Components

**Interview Flow:**
- `StreamingAvatar.tsx` - Main interview component with HeyGen avatar integration
- `ResumeUploader.tsx` - Resume upload and processing
- `FaceTrackedVideo.tsx` - Real-time face tracking and emotion analysis
- `Controls.tsx` - Interview controls (start/stop, camera, microphone)

**Emotion Analysis:**
- `lib/data/emotion.ts` - Emotion data structures
- `lib/utilities/emotionUtilities.ts` - Emotion processing utilities
- `FaceWidgets.tsx` - Real-time emotion display
- `TopEmotions.tsx` - Emotion analytics

**Authentication & Data:**
- Uses Clerk for user authentication
- Supabase database with User, Account, Session, and Interview tables
- Database managed through Supabase Dashboard with Row Level Security (RLS) policies

### API Structure

**Pages Router APIs** (`src/pages/api/`):
- `save-interview.ts` - Save interview data to Supabase
- `get-interviews.ts` - Fetch user's interview history
- `get-interview/[id].ts` - Fetch specific interview details
- `analyze-interview.ts` - Interview analysis
- `generate-transcript.ts` - Transcript generation
- `get-report.ts` - Interview reports
- `start-stream.ts` - Initialize avatar streaming
- `log-emotion.ts` - Emotion logging

**App Router APIs** (`src/app/api/`):
- `chat/route.ts` - Chat completions
- `deepgram-auth/route.ts` - Deepgram authentication
- `get-access-token/route.ts` - Token management

### Environment Variables

Required environment variables (see `src/env.js` for validation):
- `NEXT_PUBLIC_SUPABASE_URL` - Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase anonymous/public API key
- `SUPABASE_SERVICE_ROLE_KEY` - Supabase service role key for server-side operations
- `NEXTAUTH_SECRET`, `NEXTAUTH_URL` - NextAuth configuration
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` - Google OAuth
- `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET` - Discord OAuth
- `DEEPGRAM_API_KEY` - Deepgram speech-to-text API key
- `DEEPGRAM_ENV` - Environment setting ("development" or "production")
- `GEMINI_API_KEY` - Google Gemini API key for AI completions

### Context Providers

- `DeepgramContextProvider.tsx` - Speech-to-text state management
- `MicrophoneContextProvider.tsx` - Microphone access and controls
- `store/store.ts` - Zustand global state management

### File Processing

The application handles:
- Resume uploads and parsing
- Video recording and processing (`lib/media/videoRecorder.ts`)
- Real-time audio processing (`components/MicFFT.tsx`)
- Transcript generation and storage (`public/transcripts/`)

### Database Setup

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Copy your project URL and API keys to `.env` file
3. Run the SQL scripts from `supabase-setup.sql` in your Supabase SQL Editor
4. Configure Row Level Security (RLS) policies as defined in the setup script
5. The application will automatically connect using the environment variables

## Known Issues & Maintenance

### Deprecated Dependencies (to address before production)

The following deprecated packages should be updated or replaced:
- `inflight@1.0.6` - Memory leak issues, consider `lru-cache` alternative
- `rimraf@3.0.2` - Upgrade to v4+
- `@humanwhocodes/object-schema@2.0.3` - Replace with `@eslint/object-schema`
- `@humanwhocodes/config-array@0.11.14` - Replace with `@eslint/config-array`
- `glob@7.2.3` - Upgrade to v9+
- `uuid@3.4.0` - Upgrade to v7+ (security issue with Math.random())
- `request@2.88.2` - Package deprecated, find alternative HTTP client
- Legacy npm packages: `npmlog`, `har-validator`, `gauge`, `are-we-there-yet`

### Security Vulnerabilities

Current audit shows **37 vulnerabilities** (6 low, 23 moderate, 4 high, 4 critical):
- Run `npm audit` for detailed vulnerability report
- Use `npm audit fix` for non-breaking fixes
- Use `npm audit fix --force` for all fixes (may introduce breaking changes)

**Important:** Address critical and high vulnerabilities before production deployment.