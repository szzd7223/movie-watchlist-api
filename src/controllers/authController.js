import { prisma } from "../config/db.js";
import { genSalt, hash, compare } from "bcryptjs";

const register = async (req, res) => {
  const { name, email, password } = req.body;

  // Check if user already exists
  const userExists = await prisma.user.findUnique({
    where: { email: email },
  });
  if (userExists) {
    return res.status(400).json({
      error: "This user already exists.",
    });
  }

  // Hash password
  const salt = await genSalt(10);
  const hashedPassword = await hash(password, salt);

  //Create user
  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
    },
  });

  return res.status(201).json({
    status: "success",
    data: {
      user: {
        id: user.id,
        name: name,
        email: email,
      },
    },
  });
};

const login = async (req, res) => {
  const { email, password } = req.body;

  // Check if user exists in table
  const user = await prisma.user.findUnique({
    where: { email: email },
  });

  if (!user) {
    return res.status(400).json({
      error: "Invalid credentials",
    });
  }

  // Verify password
  const isPassMatch = await compare(password, user.password);

  if (!isPassMatch) {
    return res.status(400).json({
      error: "Invalid credentials",
    });
  }

  return res.status(201).json({
    status: "login successful",
    data: {
      user: {
        id: user.id,
        email: email,
      },
    },
  });
};

export { register, login };
