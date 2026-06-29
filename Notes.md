# Movie Watchlist API - Complete Project Notes

A beginner-friendly guide to building a full-stack movie watchlist application with Express, Prisma, and PostgreSQL.

---

## Table of Contents

1. [Project Setup](#project-setup)
2. [Folder Structure](#folder-structure)
3. [Database Setup](#database-setup)
4. [Important Learnings](#important-learnings)
5. [Endpoint Controller Pattern](#endpoint-controller-pattern)

---

## Project Setup

### Step 1: Initialize the Project with npm

Start by creating a new Node.js project:

```bash
npm init -y
```

This creates a `package.json` file with default settings. You can customize the name and other fields if needed.

**package.json example:**

```json
{
  "name": "movie-watchlist-api",
  "version": "1.0.0",
  "description": "A movie watchlist management API",
  "main": "src/server.js",
  "type": "module",
  "scripts": {
    "dev": "nodemon src/server.js",
    "seed-movies": "node prisma/seed.js"
  }
}
```

> **Note:** The `"type": "module"` allows us to use ES6 `import/export` syntax instead of `require()`.

---

### Step 2: Install Express

Express is a lightweight web framework for Node.js that makes it easy to build APIs:

```bash
npm install express
```

---

### Step 3: Set Up server.js

Create `src/server.js` - this is your main application file. **Important:** Always load `dotenv` as the very first import to ensure environment variables are available throughout your app.

```javascript
import express from "express";
import "dotenv/config"; // WARNING: ALWAYS LOAD THIS FIRST!
import { connectDB, disconnectDB } from "./config/db.js";

// Route Imports
import movieRouter from "./routes/movieRoutes.js";
import authRouter from "./routes/authRoutes.js";
import watchlistRouter from "./routes/watchlistRoutes.js";

connectDB();

const app = express();

// Body parsing middlewares - allows us to read JSON from request bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Register routes
app.use("/movies", movieRouter);
app.use("/auth", authRouter);
app.use("/watchlist", watchlistRouter);

const PORT = process.env.PORT || 5001;
const server = app.listen(PORT, () => {
  console.log(`Server running on PORT ${PORT}`);
});

// Handle unhandled promise rejections (e.g., database connection errors)
process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err);
  server.close(async () => {
    await disconnectDB();
    process.exit(1);
  });
});

// Handle uncaught exceptions
process.on("uncaughtException", async (err) => {
  console.error("Uncaught Exception:", err);
  await disconnectDB();
  process.exit(1);
});

// Graceful shutdown - clean up when server stops
process.on("SIGTERM", async () => {
  console.log("SIGTERM received, shutting down gracefully");
  server.close(async () => {
    await disconnectDB();
    process.exit(0);
  });
});
```

**Key concepts:**

- `dotenv/config` loads environment variables from a `.env` file
- Express middleware (`express.json()`) parses incoming JSON requests
- Error handlers prevent crashes from unhandled promises
- Graceful shutdown ensures database connections close properly

---

### Step 4: Set Up Environment Variables

Create a `.env` file in your project root:

```env
NODE_ENV=development
PORT=5001
DATABASE_URL=postgresql://user:password@localhost:5432/movie_watchlist
JWT_SECRET=your-super-secret-key-change-this
JWT_EXPIRES_IN=7d
```

> **Security Warning:** Never commit `.env` to Git! Add it to `.gitignore`.

---

## Database Setup with Prisma

Prisma is an ORM (Object-Relational Mapping) tool that makes database queries much easier and type-safe.

### Step 1: Install Prisma

```bash
npm install @prisma/client
npm install --save-dev prisma
```

### Step 2: Initialize Prisma

```bash
npx prisma init
```

This creates a `prisma/schema.prisma` file and updates your `.env` with a `DATABASE_URL`.

### Step 3: Define Your Database Schema

Edit `prisma/schema.prisma` to define your tables:

```prisma
// This tells Prisma to generate the Prisma Client
generator client {
  provider = "prisma-client-js"
}

// PostgreSQL is our database
datasource db {
  provider = "postgresql"
}

// User model - represents a user in our system
model User {
  id String @id @default(uuid())
  name String
  email String @unique
  password String
  createdAt DateTime @default(now())

  // Relations - a user can have many movies and watchlist items
  movies Movie[] @relation("MovieCreator")
  watchlistItems WatchlistItem[]
}

// Movie model - represents a movie
model Movie {
  id String @id @default(uuid())
  title String
  overview String?
  releaseYear Int
  genres String[] @default([])
  runtime Int?
  posterUrl String?
  createdBy String  // foreign key
  createdAt DateTime @default(now())

  // Relations
  creator User @relation("MovieCreator", fields: [createdBy], references: [id], onDelete: Cascade)
  watchlistItems WatchlistItem[]
}

// WatchlistItem model - tracks movies in a user's watchlist
model WatchlistItem {
  id String @id @default(uuid())
  userId String
  movieId String
  status WatchlistStatus @default(PLANNED)
  rating Int?
  notes String?
  createdAt DateTime @default(now())
  updatedAt DateTime @default(now())

  // Relations
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  movie Movie @relation(fields: [movieId], references: [id], onDelete: Cascade)

  // Unique constraint - a user can't add the same movie twice
  @@unique([userId, movieId])
}

// Enum for watchlist statuses
enum WatchlistStatus {
  PLANNED
  WATCHING
  COMPLETED
  DROPPED
}
```

### Step 4: Generate Prisma Client

After defining your schema, generate the Prisma Client:

```bash
npx prisma generate
```

This creates the code Prisma uses to interact with your database.

### Step 5: Create and Run Migrations

Create your database structure:

```bash
npx prisma migrate dev --name init
```

This creates a migration file and applies it to your database. You can then access Prisma Studio to view your data:

```bash
npx prisma studio
```

---

### Set Up Database Configuration

Create `src/config/db.js`:

```javascript
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// PostgreSQL adapter for Prisma
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

// Create Prisma Client instance
const prisma = new PrismaClient({
  adapter,
  log:
    process.env.NODE_ENV === "development"
      ? ["query", "error", "warn"] // Log queries in development
      : ["error"], // Only errors in production
});

// Connect to database
const connectDB = async () => {
  try {
    await prisma.$connect();
    console.log("Database connected successfully");
  } catch (error) {
    console.log(`Error connecting to DB: ${error.message}`);
    process.exit(1);
  }
};

// Disconnect from database
const disconnectDB = async () => {
  await prisma.$disconnect();
};

export { prisma, connectDB, disconnectDB };
```

---

## Folder Structure

A clean folder structure is **crucial** for maintaining your project as it grows. Here's the recommended structure:

```
movie-watchlist-api/
├── src/
│   ├── server.js              // Main application entry point
│   ├── config/
│   │   └── db.js              // Database connection setup
│   ├── controllers/           // Business logic for each feature
│   │   ├── authController.js
│   │   └── watchlistController.js
│   ├── routes/                // API endpoint definitions
│   │   ├── authRoutes.js
│   │   ├── movieRoutes.js
│   │   └── watchlistRoutes.js
│   ├── middleware/            // Custom middleware functions
│   │   ├── authMiddleware.js
│   │   └── validateRequest.js
│   ├── utils/                 // Reusable utility functions
│   │   └── generateJwtToken.js
│   └── validators/            // Data validation schemas (Zod)
│       └── watchlistValidators.js
├── prisma/
│   ├── schema.prisma          // Database schema
│   ├── migrations/            // Database migration files
│   └── seed.js                // Seed data for testing
├── .env                       // Environment variables (DO NOT COMMIT!)
├── .gitignore                 // Git ignore file
├── package.json               // Project dependencies
└── package-lock.json          // Locked dependency versions
```

### Folder Explanations

#### **config/** - Configuration Files

Stores all configuration needed for external services. In this project:

- `db.js` - Prisma client setup and database connection

```javascript
// Example: How to use in other files
import { prisma } from "./config/db.js";
const users = await prisma.user.findMany();
```

#### **controllers/** - Business Logic

Contains the core logic for each feature. Each controller exports functions that handle specific operations.

```javascript
// Example structure: authController.js
export const register = async (req, res) => {
  // 1. Extract data from request
  // 2. Validate the data
  // 3. Execute business logic (check DB, hash password, etc.)
  // 4. Send response
};
```

#### **routes/** - API Endpoints

Maps HTTP methods and paths to controller functions.

```javascript
// Example: authRoutes.js
router.post("/register", register); // POST /auth/register
router.post("/login", login); // POST /auth/login
```

#### **middleware/** - Request Processing

Functions that run before controllers. Used for authentication, validation, logging, etc.

```javascript
// Example: authMiddleware checks if user is logged in
router.post("/", authMiddleware, addToWatchlist);
// authMiddleware runs first, then addToWatchlist
```

#### **utils/** - Reusable Utilities

Functions you use across multiple files.

```javascript
// Example: JWT token generation used in both register and login
const token = generateToken(user.id, res);
```

#### **validators/** - Data Validation

Schemas that define what data should look like (using Zod).

```javascript
// Example: Validate movie data before adding to watchlist
const addToWatchlistSchema = z.object({
  movieId: z.string().uuid(),
  status: z.enum(["PLANNED", "WATCHING", "COMPLETED", "DROPPED"]),
});
```

---

## Important Learnings

### 1. Version Mismatch is Frustrating

**What happened:** Different versions of dependencies can have breaking changes.

**Example:** Prisma versions might have different adapter requirements:

- Prisma v6: `@prisma/adapter-d1` for certain databases
- Prisma v7: `@prisma/adapter-pg` for PostgreSQL

**Solution:**

- Always check the official documentation when updating packages
- Keep a `package-lock.json` to lock versions
- Test thoroughly after updating dependencies

**In your package.json:**

```json
{
  "dependencies": {
    "@prisma/client": "^7.8.0",
    "@prisma/adapter-pg": "^7.8.0",
    "prisma": "^7.8.0"
  }
}
```

**Pro tip:** Use `npm list <package>` to check installed versions:

```bash
npm list prisma
npm list @prisma/client
```

---

### 2. JWT (JSON Web Tokens) are Stored in Cookies

A JWT is a token that proves a user is authenticated. It's commonly stored in cookies for automatic sending with requests.

**How JWT Authentication Works:**

1. **User logs in** → Server creates a JWT token
2. **Token stored in cookie** → Browser automatically sends it with each request
3. **Middleware verifies token** → Server checks if token is valid before allowing access

**Example from your project:**

```javascript
// Generating and storing JWT in a cookie (utils/generateJwtToken.js)
const generateToken = (userId, res) => {
  const payload = { id: userId };
  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN, // e.g., "7d"
  });

  // Store token in HTTP-only cookie
  res.cookie("jwt", token, {
    httpOnly: true, // JS can't access this (prevents XSS)
    secure: process.env.NODE_ENV === "production", // HTTPS only in production
    sameSite: "strict", // Only send to same domain
    maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days in milliseconds
  });

  return token;
};
```

**Authentication Middleware (middleware/authMiddleware.js):**

```javascript
const authMiddleware = async (req, res, next) => {
  let token;

  // Try to get token from Authorization header
  if (req.headers.authorization?.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }
  // Or from the cookie (set by generateToken)
  else if (req.cookies?.jwt) {
    token = req.cookies.jwt;
  }

  if (!token) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
    });

    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    req.user = user; // Attach user to request for use in controllers
    next(); // Proceed to next middleware/controller
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
};
```

**Logout (clearing the cookie):**

```javascript
const logout = async (req, res) => {
  // Set cookie to empty with expiration in the past
  res.cookie("jwt", "", {
    httpOnly: true,
    expires: new Date(0),
  });

  res.status(200).json({
    status: "success",
    message: "Logged out successfully",
  });
};
```

---

### 3. Clean Folder Structure is ESSENTIAL

A well-organized folder structure:

- Makes code easier to find and maintain
- Helps new developers understand the project quickly
- Prevents "spaghetti code" (tangled, hard-to-follow logic)
- Makes testing easier
- Allows the project to scale as it grows

**Bad structure (anti-pattern):**

```
src/
├── server.js
├── auth.js        // Everything mixed together
├── movies.js
├── database.js
└── utils.js
```

**Good structure (what you have):**

```
src/
├── controllers/   # Business logic separated
├── routes/        # Routes separated
├── middleware/    # Middleware separated
├── validators/    # Validation separated
└── utils/         # Utilities separated
```

This organization makes it clear where to find each piece of functionality.

---

## Endpoint Controller Pattern

An endpoint controller should follow this pattern:

### Pattern Overview

```
1. Extract variables from request
2. Validate the request data
3. Check for existing records (if needed)
4. Execute the main business logic
5. Handle errors appropriately
6. Send success response
```

---

### Example 1: Register (Authentication)

**Route Definition** (`routes/authRoutes.js`):

```javascript
router.post("/register", register);
```

**Controller** (`controllers/authController.js`):

```javascript
const register = async (req, res) => {
  // STEP 1: Extract variables from request body
  const { name, email, password } = req.body;

  // STEP 2: Validate the request data
  // In production, you'd use Zod or another validator
  if (!name || !email || !password) {
    return res.status(400).json({
      error: "Name, email, and password are required",
    });
  }

  // STEP 3: Check for existing records (email must be unique)
  const userExists = await prisma.user.findUnique({
    where: { email: email },
  });
  if (userExists) {
    return res.status(400).json({
      error: "This email is already registered",
    });
  }

  // STEP 4: Execute main business logic
  // Hash the password for security
  const salt = await genSalt(10);
  const hashedPassword = await hash(password, salt);

  // Create user in database
  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
    },
  });

  // Generate JWT token and store in cookie
  const token = generateToken(user.id, res);

  // STEP 5: Send success response
  return res.status(201).json({
    status: "success",
    data: {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        // Never send password to client!
      },
      token,
    },
  });
};
```

**What's happening:**

1. Extract `name`, `email`, `password` from request
2. Validate that all fields exist
3. Check if user already exists in database
4. Hash password and create user
5. Generate JWT token
6. Return user data and token

---

### Example 2: Add to Watchlist (with Request Validation)

**Route Definition** (`routes/watchlistRoutes.js`):

```javascript
router.post(
  "/",
  authMiddleware,
  validateRequest(addToWatchlistSchema),
  addToWatchlist,
);
```

Notice the middleware chain:

1. `authMiddleware` - ensures user is logged in
2. `validateRequest(schema)` - validates the request body
3. `addToWatchlist` - the actual controller

**Validation Schema** (`validators/watchlistValidators.js`):

```javascript
import z from "zod";

const addToWatchlistSchema = z.object({
  movieId: z.string().uuid("Movie ID must be a valid UUID"),
  status: z.enum(["PLANNED", "WATCHING", "COMPLETED", "DROPPED"]).optional(),
  rating: z.coerce
    .number()
    .int("Rating must be an integer")
    .min(1)
    .max(10)
    .optional(),
  notes: z.string().optional(),
});
```

**Validation Middleware** (`middleware/validateRequest.js`):

```javascript
export const validateRequest = (schema) => {
  return (req, res, next) => {
    // Try to parse request body with the schema
    const result = schema.safeParse(req.body);

    if (!result.success) {
      // If validation fails, collect error messages
      const errorMessages = result.error.issues.map((err) => err.message);
      return res.status(400).json({
        message: errorMessages.join(", "),
      });
    }

    // If validation passes, proceed to controller
    next();
  };
};
```

**Controller** (`controllers/watchlistController.js`):

```javascript
const addToWatchlist = async (req, res) => {
  // STEP 1: Extract variables from request body
  // (Already validated by middleware, so we trust the data)
  const { movieId, status, rating, notes } = req.body;
  const userId = req.user.id; // From auth middleware

  // STEP 2 & 3: Validate resource existence (check if movie exists)
  const movie = await prisma.movie.findUnique({
    where: { id: movieId },
  });

  if (!movie) {
    return res.status(404).json({
      error: "Movie not found",
    });
  }

  // STEP 3: Check for duplicates (movie already in watchlist)
  const existingInWatchlist = await prisma.watchlistItem.findUnique({
    where: {
      userId_movieId: {
        userId: userId,
        movieId: movieId,
      },
    },
  });

  if (existingInWatchlist) {
    return res.status(400).json({
      error: "Movie already in your watchlist",
    });
  }

  // STEP 4: Execute main business logic (create watchlist item)
  const watchlistItem = await prisma.watchlistItem.create({
    data: {
      userId,
      movieId,
      status: status || "PLANNED",
      rating,
      notes,
    },
  });

  // STEP 5: Send success response
  return res.status(201).json({
    status: "success",
    data: {
      watchlistItem,
    },
  });
};
```

---

### Example 3: Remove from Watchlist (with Authorization Check)

**Controller** (`controllers/watchlistController.js`):

```javascript
const removeWatchlistItem = async (req, res) => {
  // STEP 1: Extract variables
  const watchlistItemId = req.params.id; // From URL parameter
  const userId = req.user.id; // From auth middleware

  // STEP 2 & 3: Check if item exists
  const watchlistItem = await prisma.watchlistItem.findUnique({
    where: { id: watchlistItemId },
  });

  if (!watchlistItem) {
    return res.status(404).json({
      error: "Watchlist item not found",
    });
  }

  // AUTHORIZATION: Check if the watchlist item belongs to the logged-in user
  if (watchlistItem.userId !== userId) {
    return res.status(403).json({
      error: "You are not authorized to delete this item",
    });
  }

  // STEP 4: Execute main business logic (delete)
  await prisma.watchlistItem.delete({
    where: { id: watchlistItemId },
  });

  // STEP 5: Send success response
  return res.status(200).json({
    status: "success",
    message: "Movie removed from watchlist",
  });
};
```

---

### Controller Pattern Checklist

Before submitting a controller, ask yourself:

```
[ ] Did I extract all necessary data from req.body, req.params, etc.?
[ ] Did I validate the input data?
[ ] Did I check if referenced resources exist (e.g., does the movie exist)?
[ ] Did I check for authorization (does the user own this resource)?
[ ] Did I handle duplicates where needed?
[ ] Did I use appropriate HTTP status codes?
[ ] Did I send a consistent response format?
[ ] Did I avoid sending sensitive data (e.g., passwords)?
```

### HTTP Status Codes to Remember

```
200 - OK (request succeeded)
201 - Created (new resource created)
400 - Bad Request (client sent invalid data)
401 - Unauthorized (not authenticated)
403 - Forbidden (authenticated but not authorized)
404 - Not Found (resource doesn't exist)
500 - Internal Server Error (something went wrong on the server)
```

---

## Security Best Practices in Your Project

1. **Hash passwords** using `bcryptjs`:

   ```javascript
   const salt = await genSalt(10);
   const hashedPassword = await hash(password, salt);
   ```

2. **Never send passwords** in responses:

   ```javascript
   // BAD
   res.json(user); // This includes the password!

   // GOOD
   res.json({
     id: user.id,
     email: user.email,
     name: user.name,
     // password is omitted
   });
   ```

3. **Use httpOnly cookies** for JWTs:

   ```javascript
   res.cookie("jwt", token, {
     httpOnly: true, // JS can't access this
     secure: true, // HTTPS only
   });
   ```

4. **Validate all input** with Zod:

   ```javascript
   const schema = z.object({
     email: z.string().email("Invalid email"),
     password: z.string().min(8, "Password must be at least 8 characters"),
   });
   ```

5. **Check authorization** before modifying resources:
   ```javascript
   if (watchlistItem.userId !== req.user.id) {
     return res.status(403).json({ error: "Not authorized" });
   }
   ```

---

## Running Your Project

**Install dependencies:**

```bash
npm install
```

**Set up database:**

```bash
npx prisma migrate dev --name init
```

**Start the development server:**

```bash
npm run dev
```

Your server will run on `http://localhost:5001`

**View database data:**

```bash
npx prisma studio
```

This opens a GUI where you can see and manage your database.

---

## Key Packages Used

| Package          | Purpose                                        |
| ---------------- | ---------------------------------------------- |
| `express`        | Web framework for creating APIs                |
| `@prisma/client` | Database ORM client                            |
| `jsonwebtoken`   | JWT token generation and verification          |
| `bcryptjs`       | Password hashing                               |
| `zod`            | Data validation                                |
| `dotenv`         | Load environment variables                     |
| `nodemon`        | Auto-restart server on file changes (dev only) |

---

## Tips for Future Development

1. **Always validate input** - Never trust client data
2. **Use middleware** - Keep your code DRY (Don't Repeat Yourself)
3. **Check authorization** - Just because a user is logged in doesn't mean they can access everything
4. **Use meaningful variable names** - `userId` is better than `id`
5. **Add error handling** - Anticipate what could go wrong
6. **Test your endpoints** - Use Postman or similar tools to test your API
7. **Keep controllers focused** - One controller function should do one thing
8. **Use enums for fixed values** - Like `WatchlistStatus` in your Prisma schema

---

## Concepts You've Learned

EXPRESS BASICS - Creating a web server with routes  
DATABASES WITH PRISMA - Modern ORM for type-safe queries  
AUTHENTICATION - JWT tokens and passwords  
SECURITY - Password hashing, authorization checks  
VALIDATION - Using Zod to ensure data integrity  
CLEAN ARCHITECTURE - Organized folder structure and separation of concerns  
MIDDLEWARE - Processing requests before they reach controllers  
ERROR HANDLING - Returning appropriate HTTP status codes

Congratulations! You've built a solid foundation for backend development!

---

_Last Updated: June 30, 2026_
