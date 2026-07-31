# Team Availability Management System

## Overview

This is a full-stack web application designed to manage team member availability schedules. It features a React frontend with shadcn/ui components and an Express.js backend with PostgreSQL database support via Drizzle ORM. The application allows users to view, edit, and manage team member schedules in a weekly grid format, with support for CSV imports and avatar uploads.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Bundler**: Vite for development and production builds
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **State Management**: React Query (@tanstack/react-query) for server state
- **Routing**: Wouter for client-side routing
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM
- **File Uploads**: Multer for handling avatar and CSV uploads
- **Session Management**: In-memory storage with fallback to JSON file persistence
- **Development**: Hot reloading with Vite middleware integration

### Database Schema
- **Main Table**: `team_members` with columns for id, name, role, email, avatar, and availability (JSONB)
- **Availability Structure**: Weekly schedule stored as JSON with status (available/partial/unavailable), start/end times, and notes for each day
- **Database Provider**: Configured for PostgreSQL via Neon serverless

## Key Components

### Data Models
- **Team Member**: Core entity with personal info and weekly availability
- **Availability**: Flexible JSON structure supporting different availability states per day
- **Validation**: Zod schemas for type safety and validation across client/server boundary

### Frontend Components
- **WeeklyGrid**: Interactive calendar view for team availability
- **TeamMemberCard**: Individual member display with actions
- **AddMemberModal**: Form for creating new team members
- **CsvUploadModal**: Bulk import functionality
- **AvailabilityEditModal**: Edit individual day availability

### Backend Services
- **Storage Interface**: Abstracted storage layer with in-memory implementation
- **File Upload**: Avatar image and CSV file handling
- **API Routes**: RESTful endpoints for CRUD operations
- **CSV Processing**: Parse and validate CSV data for bulk imports

## Data Flow

1. **Client Requests**: React components use React Query to fetch data
2. **API Layer**: Express routes handle HTTP requests and validation
3. **Storage Layer**: Abstracted storage interface manages data persistence
4. **Database**: Drizzle ORM handles PostgreSQL operations
5. **File System**: Multer manages uploaded files (avatars, CSVs)

### Key Data Flows
- **Availability Updates**: User edits → API validation → Database update → UI refresh
- **CSV Import**: File upload → Parse CSV → Validate data → Bulk database insert
- **Avatar Upload**: File upload → Storage → Database URL update

## External Dependencies

### Production Dependencies
- **UI Components**: Radix UI primitives for accessible components
- **Database**: @neondatabase/serverless for PostgreSQL connection
- **Validation**: Zod for schema validation across the stack
- **File Processing**: Multer for uploads, csv-parse for CSV handling
- **Styling**: Tailwind CSS with class-variance-authority for component variants

### Development Dependencies
- **Build Tools**: Vite for frontend bundling, esbuild for server bundling
- **TypeScript**: Full TypeScript support with strict mode
- **Replit Integration**: Custom plugins for Replit environment support

## Deployment Strategy

### Development Environment
- **Frontend**: Vite dev server with hot module replacement
- **Backend**: tsx for TypeScript execution with auto-restart
- **Database**: Environment variable configured PostgreSQL connection
- **File Storage**: Local file system for uploads

### Production Build
- **Frontend**: Vite builds static assets to `dist/public`
- **Backend**: esbuild bundles server code to `dist/index.js`
- **Database**: Drizzle migrations for schema management
- **Environment**: NODE_ENV-based configuration switching

### Configuration
- **Database**: Drizzle config points to shared schema with PostgreSQL dialect
- **Build Scripts**: Separate dev/build/start scripts for different environments
- **Path Aliases**: Configured for clean imports across client/server/shared code

The application uses a monorepo structure with shared types and schemas, enabling type safety across the full stack while maintaining clear separation of concerns between frontend and backend code.

## Deployment Status

### GitHub Repository Setup
- Project is ready for GitHub deployment
- `.gitignore` configured for Node.js projects
- `README.md` with comprehensive setup instructions
- `deploy.md` with multiple deployment options

### Deployment Options Available
1. **Vercel** (Recommended for full-stack apps)
2. **Netlify** (Good for static sites)
3. **Railway** (Easy Node.js deployment)
4. **Heroku** (Traditional PaaS)

### Pre-Deployment Checklist
- ✓ TypeScript errors resolved
- ✓ Build configuration ready
- ✓ Environment variables documented
- ✓ Sample CSV data provided
- ✓ Documentation complete

### Files Added for Deployment
- `README.md` - Project documentation
- `deploy.md` - Deployment guide
- `sample-team-data.csv` - Test data
- `.gitignore` - Git ignore rules

### Production Considerations
- JSON file storage suitable for MVP
- Consider PostgreSQL for production scale
- File uploads stored locally (consider cloud storage)
- Security headers and rate limiting recommended