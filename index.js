// index.js
import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json()); // biar bisa baca JSON dari body

// Koneksi MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/testdb", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

mongoose.connection.once("open", () => {
  console.log("✓ MongoDB connected");
});

// Model User
const User = mongoose.model("User", {
  name: String,
  email: String,
  password: String, // disimpan dalam bentuk hash
});

// LOGIN / REGISTER di /users
app.post("/users", async (req, res) => {
  const { name, email, password, action } = req.body;

  try {
    if (action === "register") {
      // REGISTER
      const hashedPassword = await bcrypt.hash(password, 10);
      const user = new User({ name, email, password: hashedPassword });
      await user.save();
      res.status(201).send({ message: "User registered" });
    } else {
      // LOGIN
      const user = await User.findOne({ name });
      if (!user) return res.status(404).json({ message: "User not found" });

      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword)
        return res.status(401).json({ message: "Invalid credentials" });

      const token = jwt.sign(
        { id: user._id, name: user.name },
        "SECRET_KEY",
        { expiresIn: "1h" }
      );

      res.json({ token });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// READ All Users
app.get("/users", async (_req, res) => {
  const users = await User.find();
  res.send(users);
});

// READ One User
app.get("/users/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).send({ error: "User not found" });
    res.send(user);
  } catch (err) {
    res.status(400).send(err);
  }
});

// UPDATE User
app.put("/users/:id", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const updateData = { name, email };
    if (password) updateData.password = await bcrypt.hash(password, 10);

    const user = await User.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
    });

    if (!user) return res.status(404).send({ error: "User not found" });
    res.send(user);
  } catch (err) {
    res.status(400).send(err);
  }
});

// DELETE User
app.delete("/users/:id", async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).send({ error: "User not found" });
    res.send({ message: "User deleted", user });
  } catch (err) {
    res.status(400).send(err);
  }
});

// LOGIN
app.post("/login", async (req, res) => {
  const { name, password } = req.body;

  try {
    const user = await User.findOne({ name });
    if (!user) return res.status(404).json({ message: "User not found" });

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword)
      return res.status(401).json({ message: "Invalid credentials" });

    // bikin token
    const token = jwt.sign(
      { id: user._id, name: user.name },
      "SECRET_KEY", // nanti ganti ke .env
      { expiresIn: "1h" }
    );

    res.json({ token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`✓ Server running on http://localhost:${PORT}`);
});
