import { prisma } from "../config/db.js";
import { genSalt, hash, compare } from "bcryptjs";
import generateToken from "../utils/generateJwtToken.js";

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

  // Create user
  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
    },
  });

  // Generate JWT token
  const token = generateToken(user.id, res);

  return res.status(201).json({
    status: "success",
    data: {
      user: {
        id: user.id,
        name: name,
        email: email,
      },
      token,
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

  // Generate JWT token
  const token = generateToken(user.id, res);

  return res.status(201).json({
    status: "login successful",
    data: {
      user: {
        id: user.id,
        email: email,
      },
      token,
    },
  });
};

const logout = async (req, res) => {
  res.cookie("jwt", "", {
    httpOnly: true,
    expires: new Date(0),
  });
  res.status(200).json({
    status: "success",
    message: "Logged out successfully",
  });
};

export { register, login, logout };
