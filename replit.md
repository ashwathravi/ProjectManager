# Project Management Application

## Overview

This is a modern project management application built with Next.js 14, TypeScript, and Prisma ORM. The application provides comprehensive project tracking, task management, document handling, and real-time collaboration features through WebSocket integration. It offers multiple visualization modes including Kanban boards, timeline views, and statistical overviews to help teams organize and track their work effectively.

## Recent Changes

**October 3, 2025 - Vercel to Replit Migration**
- Migrated from Next.js 15 to Next.js 14.2.5 (resolved bus error compatibility issues on Replit)
- Migrated database from SQLite to PostgreSQL using Replit's built-in database
- Configured server to bind to 0.0.0.0:5000 for Replit proxy compatibility
- Downgraded ESLint from v9 to v8.57.0 and eslint-config-next to 14.2.5 for compatibility
- Replaced Geist fonts with Inter font (Next.js 14 compatible)
- Converted next.config.ts to next.config.js
- Added .gitignore file for proper version control

**October 3, 2025 - Authentication Integration**
- Integrated Replit Auth with support for Google Sign-in, GitHub, Apple, and email/password
- Converted server from custom HTTP to Express.js for authentication middleware
- Added Passport.js with OpenID Connect strategy for secure authentication
- Created User and Session tables in PostgreSQL for user management
- Protected all API routes (/api/projects, /api/tasks, /api/documents) with authentication
- Implemented landing page for logged-out users with secure sign-in flow
- Added logout functionality to authenticated app
- Configured React Query for client-side authentication state management

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Routing**
- Next.js 14.2.5 with App Router for server-side rendering and client-side navigation
- TypeScript 5 for type safety throughout the application
- React 18.3.1 with client components for interactive features

**UI Component System**
- shadcn/ui component library built on Radix UI primitives for accessible, unstyled components
- Tailwind CSS 4 with custom theme configuration using CSS variables
- Custom design tokens defined in `globals.css` for consistent theming
- Dark mode support through CSS class-based theming

**State Management**
- React Hook Form with Zod validation for form handling
- Custom event system (CustomEvents) for cross-component communication (add-task, edit-task events)
- Local component state using React hooks
- localStorage for data persistence and export/import functionality

**Data Visualization**
- Recharts for statistical charts (pie charts, bar charts)
- Multiple view modes: Kanban, Timeline, Task Groups, Overview dashboards
- Drag-and-drop functionality using @dnd-kit for task and project reordering

**Real-time Features**
- Socket.IO client integration for WebSocket communication
- Echo server pattern for real-time messaging

### Backend Architecture

**Server Setup**
- Custom Node.js HTTP server wrapping Next.js for Socket.IO integration
- Server binds to 0.0.0.0:5000 for Replit environment compatibility
- Separate handling of Next.js requests and WebSocket connections
- Development mode with nodemon for hot reloading
- Production-ready standalone server configuration

**API Structure**
- RESTful API routes under `/api` directory:
  - `/api/projects` - Project CRUD operations
  - `/api/tasks` - Task management
  - `/api/documents` - File upload and retrieval
  - `/api/health` - Server health checks
  - `/api/socketio` - WebSocket endpoint
- Server Actions enabled for form submissions

**File Handling**
- Multipart form data processing for document uploads
- File storage in local `uploads` directory
- Unique filename generation with timestamps and random strings

### Data Storage

**ORM Configuration**
- Prisma Client for database access with query logging in development
- Singleton pattern for Prisma client to prevent connection pool exhaustion
- Database schema includes:
  - Projects (with status, time allocation, display order)
  - Tasks (with priority, status, assignee, due dates, estimated hours)
  - Documents (with file metadata and project relationships)

**Data Models**
- Enum types for Project Status (PLANNING, ACTIVE, ON_HOLD, COMPLETED, CANCELLED)
- Enum types for Task Priority (URGENT, HIGH, MEDIUM, LOW)
- Enum types for Task Status (TODO, IN_PROGRESS, COMPLETED, BLOCKED)
- Relational structure: Projects → Tasks (one-to-many), Projects → Documents (one-to-many)

**Data Persistence Strategy**
- Primary storage through Prisma/database
- Export/import functionality using JSON serialization
- localStorage backup for client-side data retention
- Weekly capacity management stored in localStorage

### External Dependencies

**Database**
- Prisma ORM (@prisma/client v6.11.1) configured for database operations
- Database provider: PostgreSQL with Neon hosting via Replit's built-in database

**UI Libraries**
- Radix UI component primitives for accessible UI elements
- Lucide React for icon library
- Framer Motion for animations (referenced in README but not heavily used in code)
- date-fns for date manipulation
- cmdk for command palette functionality

**File Processing**
- Native Node.js fs/promises for file system operations
- Sharp (referenced in package.json) for image processing

**Development Tools**
- tsx for TypeScript execution in development and production
- nodemon for development server auto-restart
- ESLint and TypeScript compiler with relaxed settings for rapid development

**WebSocket Communication**
- Socket.IO server and client for real-time bidirectional communication
- Custom Socket.IO path (`/api/socketio`) to avoid conflicts with Next.js routing

**Form Validation**
- Zod for schema validation
- @hookform/resolvers for React Hook Form integration

**Drag and Drop**
- @dnd-kit/core, @dnd-kit/sortable, @dnd-kit/utilities for drag-and-drop interfaces

**Rich Text Editing**
- @mdxeditor/editor for document editing capabilities

**Styling**
- class-variance-authority (cva) for component variant management
- clsx and tailwind-merge for conditional class composition
- tw-animate-css for animation utilities