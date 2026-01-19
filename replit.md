# M-etod Financial Portal

## Overview

M-etod is a comprehensive Russian-language financial portal built with a React frontend and Express backend. The platform provides financial product comparison (offers), CMS-powered articles, community forums, currency rate tracking, and AI-powered content generation. It targets users seeking credit cards, loans, and mortgages while providing educational financial content.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript, using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state, with custom hooks per domain (offers, articles, forum, auth)
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens (CSS variables for theming)
- **Animations**: Framer Motion for page transitions and micro-interactions

### Backend Architecture
- **Framework**: Express 5 on Node.js with TypeScript
- **API Design**: RESTful endpoints defined in `@shared/routes.ts` with Zod schemas for validation
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Authentication**: Passport.js with local strategy, session-based auth using `connect-pg-simple` for session storage
- **Password Security**: scrypt hashing with timing-safe comparison

### Data Storage
- **Database**: PostgreSQL (connection via `DATABASE_URL` environment variable)
- **Schema Location**: `shared/schema.ts` using Drizzle table definitions
- **Migrations**: Drizzle Kit with migrations output to `./migrations`

### Key Data Models
- **Users**: Authentication with role-based access (admin/user)
- **Offers**: Financial products with categories, rates, and promotional flags
- **Articles**: CMS content with slugs, categories, and author relationships
- **News**: Separate news content type with similar structure to articles
- **Forum**: Categories → Topics → Posts hierarchy with view tracking
- **Currency Rates**: Key-value pairs for exchange rates
- **Conversations/Messages**: AI chat integration storage

### AI Integrations
The project includes pre-built Replit AI integrations in `server/replit_integrations/`:
- **Chat**: OpenAI-compatible chat completions with conversation persistence
- **Image**: Image generation via `gpt-image-1` model
- **Audio**: Voice chat with speech-to-text, text-to-speech, and WebM-to-WAV conversion
- **Batch**: Rate-limited batch processing utilities for bulk AI operations

### Build System
- **Development**: `tsx` for TypeScript execution with hot reload
- **Production Build**: Custom build script using esbuild for server, Vite for client
- **Output**: Server bundle to `dist/index.cjs`, client assets to `dist/public`

## External Dependencies

### Database
- **PostgreSQL**: Primary database via `DATABASE_URL` environment variable
- **connect-pg-simple**: Session storage in PostgreSQL

### AI Services
- **OpenAI API**: Used via Replit AI Integrations for:
  - Chat completions (article generation, content rewriting)
  - Image generation
  - Speech-to-text and text-to-speech
- **Environment Variables**:
  - `AI_INTEGRATIONS_OPENAI_API_KEY`
  - `AI_INTEGRATIONS_OPENAI_BASE_URL`

### Authentication
- **Passport.js**: Local authentication strategy
- **express-session**: Session management with PostgreSQL store

### Third-Party Libraries
- **Drizzle ORM**: Type-safe database queries with PostgreSQL
- **Zod**: Runtime schema validation for API inputs/outputs
- **TanStack Query**: Client-side data fetching and caching
- **Radix UI**: Accessible headless UI components
- **Framer Motion**: Animation library
- **date-fns**: Date formatting utilities

### Development Tools
- **Vite**: Frontend build tool with HMR
- **esbuild**: Server bundling for production
- **Drizzle Kit**: Database migration tooling