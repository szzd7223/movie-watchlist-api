import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
});

const userId = "069b31a2-bdbd-4e78-ac8a-f1f843132222";

const movies = [
  {
    title: "The Matrix",
    overview:
      "A computer hacker learns about the true nature of reality and his role in the war against intelligent machines.",
    releaseYear: 1999,
    genres: ["Action", "Sci-Fi"],
    runtime: 136,
    posterUrl: "https://example.com/matrix.jpg",
    createdBy: userId,
  },
  {
    title: "Inception",
    overview:
      "A skilled thief enters people's dreams to steal secrets but is tasked with planting an idea instead.",
    releaseYear: 2010,
    genres: ["Action", "Sci-Fi", "Thriller"],
    runtime: 148,
    posterUrl: "https://example.com/inception.jpg",
    createdBy: userId,
  },
  {
    title: "Interstellar",
    overview:
      "A team of astronauts travels through a wormhole in search of a new home for humanity.",
    releaseYear: 2014,
    genres: ["Adventure", "Drama", "Sci-Fi"],
    runtime: 169,
    posterUrl: "https://example.com/interstellar.jpg",
    createdBy: userId,
  },
  {
    title: "The Dark Knight",
    overview:
      "Batman faces the Joker, a criminal mastermind determined to plunge Gotham into chaos.",
    releaseYear: 2008,
    genres: ["Action", "Crime", "Drama"],
    runtime: 152,
    posterUrl: "https://example.com/dark-knight.jpg",
    createdBy: userId,
  },
  {
    title: "Parasite",
    overview:
      "A poor family gradually infiltrates the lives of a wealthy household with unexpected consequences.",
    releaseYear: 2019,
    genres: ["Drama", "Thriller"],
    runtime: 132,
    posterUrl: "https://example.com/parasite.jpg",
    createdBy: userId,
  },
  {
    title: "The Shawshank Redemption",
    overview:
      "Two imprisoned men form a lasting friendship while finding hope behind bars.",
    releaseYear: 1994,
    genres: ["Drama"],
    runtime: 142,
    posterUrl: "https://example.com/shawshank.jpg",
    createdBy: userId,
  },
  {
    title: "Fight Club",
    overview:
      "An office worker and a soap salesman create an underground fight club that evolves into something much bigger.",
    releaseYear: 1999,
    genres: ["Drama"],
    runtime: 139,
    posterUrl: "https://example.com/fight-club.jpg",
    createdBy: userId,
  },
  {
    title: "Avengers: Endgame",
    overview:
      "The Avengers unite for one final battle to reverse the devastation caused by Thanos.",
    releaseYear: 2019,
    genres: ["Action", "Adventure", "Sci-Fi"],
    runtime: 181,
    posterUrl: "https://example.com/endgame.jpg",
    createdBy: userId,
  },
  {
    title: "The Lord of the Rings: The Return of the King",
    overview:
      "The final battle for Middle-earth begins as Frodo and Sam approach Mount Doom.",
    releaseYear: 2003,
    genres: ["Adventure", "Fantasy"],
    runtime: 201,
    posterUrl: "https://example.com/lotr-return.jpg",
    createdBy: userId,
  },
  {
    title: "Whiplash",
    overview:
      "A young drummer pushes himself to the limit under the guidance of a ruthless music instructor.",
    releaseYear: 2014,
    genres: ["Drama", "Music"],
    runtime: 106,
    posterUrl: "https://example.com/whiplash.jpg",
    createdBy: userId,
  },
];

const main = async () => {
  console.log("Seeding movies...");

  for (const movie of movies) {
    await prisma.movie.create({
      data: movie,
    });
    console.log(`Created movie: ${movie.title}`);
  }

  console.log("Seeding completed");
};

main()
  .catch((err) => {
    (console.error(err), process.exit(1));
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
