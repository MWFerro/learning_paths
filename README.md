# Learning Path Management System

A full-stack application for managing learning paths with prerequisites and progress tracking.

## Features

- View learning paths with module progress
- Track completion status of learning modules
- Prerequisite-based module unlocking
- Visual progress indicators
- Filter modules by status
- Simple view mode that displays only the essential information: path title, description, and progress summary
- Disabled buttons for locked modules with helpful tooltips explaining why the module is locked

## Tech Stack

- **Backend**: Node.js, NestJS, TypeScript, PostgreSQL
- **Frontend**: Angular, TypeScript, SCSS
- **Database**: PostgreSQL (via Docker)

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- Docker and Docker Compose
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:

```bash
npm run setup
```

3. Start the PostgreSQL database:

```bash
docker-compose up -d
```

4. Start the backend server:

```bash
cd backend
npm run start:dev
```

5. In a new terminal, start the frontend:

```bash
cd frontend
npm start
```

### Alternative: Run both services at once

After installing dependencies:

```bash
npm run start
```

This will start both the backend and frontend concurrently.

### Easy startup script

For a complete setup with a single command, use the startup script:

```bash
node start-all.js
```

This script will:
- Check if Docker is running
- Start the PostgreSQL database container if not already running
- Install dependencies if not already installed
- Start both backend and frontend servers
- Monitor the servers and handle shutdown gracefully

## API Endpoints

- `GET /api/paths/:id` - Get a learning path with progress
- `POST /api/paths/:pathId/modules/:moduleId/complete` - Mark a module as completed
- `GET /api/paths` - Get all learning paths with basic stats

## Frontend Routes

- `http://localhost:4200/path/path-1` - Full learning path view for "Smart Architecture for Teams"
- `http://localhost:4200/path/path-2` - Full learning path view for "AI-Driven German Mastery"
- `http://localhost:4200/simple/path-1` - Simplified learning path view for "Smart Architecture for Teams" showing only title, description, and progress summary
- `http://localhost:4200/simple/path-2` - Simplified learning path view for "AI-Driven German Mastery" showing only title, description, and progress summary

The backend API runs on `http://localhost:3000` by default. The API endpoints are available under the `/api/paths` route as shown above. The root route `/` is not defined, which is expected behavior for an API server.

## Assumptions

- Single user system (no authentication required)
- Sample data is hardcoded in the backend service
- Progress is stored in memory (will reset on server restart) or when the Reset Progress is clicked

## Running Tests

To run the unit tests for the backend:

```bash
cd backend
npm run test
```

Or to run tests in watch mode:

```bash
npm run test:watch
```

To run the full test suite including coverage:

```bash
npm run test:cov
```

## What I Would Improve With More Time

- Add proper authentication and user management
- Implement proper database persistence with TypeORM entities
- Add input validation and error handling middleware
- Implement caching for better performance
- Add more comprehensive UI for managing learning paths
- Add module content display functionality
- Add more test coverage
