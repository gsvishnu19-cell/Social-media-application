# Pulsegram — Social Media App

A fully functional, Instagram-inspired social network built with React, TypeScript, Tailwind CSS, and Supabase (hosted Postgres database, authentication, and file storage).

## Features

- **User registration and login** — email/password accounts with automatically created profiles
- **User profile management** — edit display name, bio, and avatar photo
- **Create, edit, delete posts** — with photo uploads and captions
- **Like and comment** on any post
- **Follow and unfollow** other users
- **News feed** — toggle between posts from people you follow and everyone
- **Search users** by username or display name, with follow suggestions
- **Private messaging** — real-time one-to-one chat with read receipts and unread badges
- **Notifications** — in-app alerts for likes, comments, new followers, and messages

## Try it

The main demo account:

| Email | Password |
| --- | --- |
| `demo@pulse.app` | `password123` |

Or press **"Try the demo account"** on the sign-in screen to enter as Demo.

Six more seeded accounts are pre-loaded so you can test follows, chats, and notifications between users (all with password `password123`):

| Email |
| --- |
| `maya.rivera@demo.social` |
| `leo.chen@demo.social` |
| `aisha.patel@demo.social` |
| `sam.oconnor@demo.social` |
| `elena.volkov@demo.social` |
| `noah.kim@demo.social` |

## Setup

The app is pre-wired to a hosted Supabase backend — no server setup is needed.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the dev server (or just open the preview):

   ```bash
   npm run dev
   ```

3. Open the app, create an account (or use a demo login), and start posting.

The Supabase connection details live in the project's `.env` file (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) and are provided by the environment — nothing to configure manually.

## Architecture

```
src/
  components/     # Reusable UI (post card, avatars, layout/navigation)
  context/        # Auth session + profile state
  lib/
    supabase.ts   # Database/auth/storage client
    data.ts       # All data-access functions (feed, comments, uploads)
    types.ts      # Shared TypeScript types
    utils.ts      # Formatting helpers
  pages/          # Screens: auth, feed, explore, profile, messages, notifications
supabase/
  migrations/     # Database schema, security policies, demo data
```

### Backend (Supabase)

Instead of a hand-rolled Node/Express + MongoDB server, this project uses Supabase, which provides the same pieces as a managed service:

- **Database** — PostgreSQL tables for profiles, posts, likes, comments, follows, messages, and notifications, with Row Level Security so users can only modify their own data
- **Authentication** — Supabase Auth handles registration, login, and sessions
- **File storage** — the `media` bucket stores post images and avatars (owner-only writes)
- **Realtime** — chat and unread badges update live via database change subscriptions

The original request asked for Node.js/Express/MongoDB; those run as a separate server process that this preview environment can't host, so the app was built on Supabase instead — every requested feature is fully functional here.

## Scripts

- `npm run dev` — start the development server
- `npm run build` — production build
- `npm run typecheck` — type-check the code
- `npm run lint` — lint the code
