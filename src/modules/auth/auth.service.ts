import bycrpt from "bcrypt";
import { prisma } from "../../config/prisma.ts";
import type { LoginInput } from "./auth.validation.ts";
import AppError from "../../utils/AppError.ts";
import { generateToken } from "../../utils/jwt.ts";

export const login = async (data: LoginInput) => {
  const user = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
    omit: {
      password: false,
    },
  });

  if (!user || !(await bycrpt.compare(data.password, user.password))) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = generateToken({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  return {
    token,
    user: {
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
    },
  };
};

export const getMe = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user) {
    throw new AppError("User not found", 404);
  }

  return user;
};
