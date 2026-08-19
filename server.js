// FoodShare Campus - Backend Server
// Simple Express app: serves the frontend AND provides a REST API
// for posting/browsing/claiming surplus food on campus.

const express = require("express");
const path = require("path");
const { randomUUID } = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ---- In-memory "database" (simple & deployment-friendly) ----
let foodItems = [
  {
    id: randomUUID(),
    title: "Extra Veg Biryani",
    quantity: "6 boxes",
    location: "Hostel Block C, Mess Hall",
    expiresAt: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
    postedBy: "Aisha (Room 214)",
    contact: "aisha@campus.edu",
    notes: "From today's event, still warm, veg only.",
    claimed: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: randomUUID(),
    title: "Sandwiches & Fruit Bowls",
    quantity: "12 sandwiches, 8 fruit bowls",
    location: "Student Union, Room 101",
    expiresAt: new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString(),
    postedBy: "Cultural Club",
    contact: "culturalclub@campus.edu",
    notes: "Leftover from the seminar. First come first served.",
    claimed: false,
    createdAt: new Date().toISOString(),
  },
];

// ---- API Routes ----

// Health check (useful for cloud platforms)
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Get all food listings (available first, newest first)
app.get("/api/food", (req, res) => {
  const sorted = [...foodItems].sort((a, b) => {
    if (a.claimed !== b.claimed) return a.claimed ? 1 : -1;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
  res.json(sorted);
});

// Post new surplus food
app.post("/api/food", (req, res) => {
  const { title, quantity, location, expiresAt, postedBy, contact, notes } = req.body;

  if (!title || !quantity || !location || !postedBy || !contact) {
    return res.status(400).json({
      error: "title, quantity, location, postedBy and contact are required.",
    });
  }

  const newItem = {
    id: randomUUID(),
    title,
    quantity,
    location,
    expiresAt: expiresAt || null,
    postedBy,
    contact,
    notes: notes || "",
    claimed: false,
    createdAt: new Date().toISOString(),
  };

  foodItems.push(newItem);
  res.status(201).json(newItem);
});

// Claim a food item
app.patch("/api/food/:id/claim", (req, res) => {
  const item = foodItems.find((f) => f.id === req.params.id);
  if (!item) return res.status(404).json({ error: "Food item not found." });
  if (item.claimed) return res.status(409).json({ error: "Already claimed." });

  item.claimed = true;
  item.claimedAt = new Date().toISOString();
  res.json(item);
});

// Delete a food listing (e.g. poster removes it)
app.delete("/api/food/:id", (req, res) => {
  const before = foodItems.length;
  foodItems = foodItems.filter((f) => f.id !== req.params.id);
  if (foodItems.length === before) {
    return res.status(404).json({ error: "Food item not found." });
  }
  res.status(204).send();
});

// Fallback: send frontend index.html for any non-API route
app.get(/^(?!\/api).*/, (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`FoodShare Campus server running on port ${PORT}`);
});
