# UmmahConnect

## Overview

UmmahConnect is a professional networking platform designed for the Muslim community. It combines LinkedIn-style professional networking with community features specific to mosques, Islamic institutions, and Muslim professionals. The platform enables users to connect with professionals, find jobs, participate in fundraising campaigns, engage with mosque communities, and communicate through real-time messaging.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript, using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state, React Context for auth and chat state
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS v4 with custom theme variables and CSS custom properties
- **Fonts**: Outfit (display) and Plus Jakarta Sans (body) from Google Fonts

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript compiled with tsx for development, esbuild for production
- **API Design**: RESTful JSON API with `/api` prefix
- **Real-time**: WebSocket server for live messaging and typing indicators
- **Authentication**: Passport.js with local strategy, session-based auth using express-session with memory store

### Data Storage
- **Database**: PostgreSQL via Drizzle ORM
- **Schema Location**: `shared/schema.ts` contains all table definitions
- **Migrations**: Drizzle Kit for schema push (`npm run db:push`)
- **Key Tables**: users, posts, comments, reactions, jobs, jobApplications, savedJobs, conversations, messages, liveStreams, advertisers, adCampaigns, adCreatives, mosques, mosqueMemberships, fundraisingCampaigns, donations

### Authentication Flow
- Password hashing using Node.js crypto module (scrypt with random salt)
- Session management with express-session and memorystore
- Protected routes require authentication via `requireAuth` middleware
- Frontend auth context provides user state and login/logout methods

### Key Features Architecture
- **Feed System**: Posts with comments, reactions, and author information
- **Messaging**: Real-time WebSocket-based conversations between users
- **Jobs Board**: Job postings with applications and saved jobs functionality
- **Mosque Integration**: Mosque profiles, memberships, and fundraising campaigns
- **Advertising**: Ad campaigns with creatives, impressions, and click tracking

### Project Structure
```
client/           # React frontend application
  src/
    components/   # Reusable UI components
    pages/        # Route page components
    lib/          # Utilities, contexts, API helpers
    hooks/        # Custom React hooks
server/           # Express backend
  index.ts        # Server entry point
  routes.ts       # API route definitions
  storage.ts      # Database operations interface
  auth.ts         # Authentication setup
  websocket.ts    # WebSocket handler
shared/           # Shared code between client/server
  schema.ts       # Drizzle database schema
```

## External Dependencies

### Database
- **PostgreSQL**: Primary database, connection via `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe database queries and schema management

### Authentication
- **Passport.js**: Authentication middleware with local strategy
- **express-session**: Session management with memorystore for development

### Real-time Communication
- **ws**: WebSocket library for real-time messaging

### UI Framework
- **Radix UI**: Accessible component primitives (dialog, dropdown, tabs, etc.)
- **Tailwind CSS**: Utility-first styling
- **Lucide React**: Icon library

### Build Tools
- **Vite**: Frontend development server and bundler
- **esbuild**: Server bundling for production
- **tsx**: TypeScript execution for development

### Form Handling
- **React Hook Form**: Form state management
- **Zod**: Schema validation with drizzle-zod integration