// index.js
const cors = require("cors");
const express = require("express");
const mongoose = require("mongoose");
const app = express();

// Middleware
app.use(cors()); // 🔥 ini penting biar Next.js bisa akses
app.use(express.json());

const PORT = 3000;

// Middleware biar bisa baca JSON dari body request
app.use(express.json());

// Koneksi MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/testdb", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Cek koneksi
mongoose.connection.once("open", () => {
  console.log("✓ MongoDB connected");
});

// Model User
const User = mongoose.model("User", {
  name: String,
  email: String,
});

// Routes

// CREATE User
app.post("/users", async (req, res) => {
  try {
    const user = new User(req.body);
    await user.save();
    res.status(201).send(user);
  } catch (err) {
    res.status(400).send(err);
  }
});

// READ All Users
app.get("/users", async (req, res) => {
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
    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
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

// Start server
app.listen(PORT, () => {
  console.log(`✓ Server running on http://localhost:${PORT}`);
});
