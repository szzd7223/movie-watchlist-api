import { prisma } from "../config/db.js";

const addToWatchlist = async (req, res) => {
  const { movieId, status, rating, notes } = req.body;
  const userId = req.user.id;

  // Verify that movie exists in the movie table
  const movie = await prisma.movie.findUnique({
    where: { id: movieId },
  });

  if (!movie) {
    return res.status(404).json({
      error: "Movie not found",
    });
  }

  // Check if movie is already added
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
      error: "Movie already in the watchlist",
    });
  }

  // Create watchlist item
  const watchlistItem = await prisma.watchlistItem.create({
    data: {
      userId,
      movieId,
      status: status || "PLANNED",
      rating,
      notes,
    },
  });

  return res.status(201).json({
    status: "success",
    data: {
      watchlistItem,
    },
  });
};

const removeWatchlistItem = async (req, res) => {
  const watchlistItem = await prisma.watchlistItem.findUnique({
    where: { id: req.params.id },
  });

  if (!watchlistItem) {
    return res.status(404).json({
      error: "Watchlist item does not exist",
    });
  }

  if (watchlistItem.userId !== req.user.id) {
    return res.status(404).json({
      error: "Not authorized",
    });
  }

  await prisma.watchlistItem.delete({
    where: { id: req.params.id },
  });

  res.status(200).json({
    status: "success",
    message: "movie removed from watchlist",
  });
};

export { addToWatchlist, removeWatchlistItem };
