import express from "express";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const router = express.Router();
const prisma = new PrismaClient();

// LOGIN
router.post("/login", async (req, res) => {
  const { name, password } = req.body;

  try {
    const user = await prisma.user.findUnique({ where: { name } });
    if (!user) return res.status(404).json({ message: "User not found" });

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword)
      return res.status(401).json({ message: "Invalid credentials" });

    // bikin token
    const token = jwt.sign(
      { id: user.id, name: user.name },
      "SECRET_KEY", // nanti ganti pakai .env
      { expiresIn: "1h" }
    );

    res.json({ token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
