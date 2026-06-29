# Movie Watchlist API

A full-stack backend API for managing a movie watchlist with user authentication, built as a learning project to master Express, Prisma, and PostgreSQL.

## Features

- User registration and authentication with JWT tokens
- Add, remove, and manage movies in your watchlist
- Track movie status (Planned, Watching, Completed, Dropped)
- Rate movies and add personal notes
- Secure password hashing with bcryptjs
- Request validation with Zod
- Clean, organized folder structure

## Tech Stack

- **Backend:** Express.js
- **Database:** PostgreSQL with Prisma ORM
- **Authentication:** JWT with httpOnly cookies
- **Validation:** Zod
- **Security:** bcryptjs for password hashing
- **Development:** Node.js, npm

## Quick Start

### Prerequisites

- Node.js installed
- PostgreSQL database running
- npm or yarn

### Installation

1. Clone the repository

```bash
git clone <your-repo-url>
cd movie-watchlist-api
```

2. Install dependencies

```bash
npm install
```

3. Set up environment variables

```bash
cp .env.example .env
# Edit .env with your database URL and JWT secret
```

4. Set up the database

```bash
npx prisma migrate dev --name init
```

5. Start the development server

```bash
npm run dev
```

Server runs on `http://localhost:5001`

## API Endpoints

### Authentication

- `POST /auth/register` - Register a new user
- `POST /auth/login` - Login user
- `POST /auth/logout` - Logout user

### Watchlist

- `POST /watchlist` - Add movie to watchlist
- `DELETE /watchlist/:id` - Remove movie from watchlist

## Project Structure

```
src/
├── config/        # Database configuration
├── controllers/   # Business logic
├── routes/        # API routes
├── middleware/    # Auth & validation middleware
├── utils/         # Utilities like JWT generation
└── validators/    # Data validation schemas
```

## Learning Resources

Check out [Notes.md](./Notes.md) for detailed explanations of:

- Project setup from scratch
- Database schema design
- Authentication flow with JWT
- Clean code architecture
- Best practices for building APIs

## Database Schema

- **Users** - Store user credentials
- **Movies** - Movie information (title, overview, genres, etc.)
- **WatchlistItems** - Track movies in user's watchlist with status and ratings

## View Database

```bash
npx prisma studio
```

Opens Prisma Studio GUI at `http://localhost:5555`

## Built in Public

This is a learning project built to master backend development concepts. Documentation and notes are included in [Notes.md](./Notes.md).

## License

MIT

---
