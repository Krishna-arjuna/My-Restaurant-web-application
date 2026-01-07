// -------------------- IMPORTS --------------------
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");

// -------------------- CONFIG --------------------
const app = express();
const PORT = process.env.PORT || 5000;

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const JWT_SECRET = process.env.JWT_SECRET;

const client = new OAuth2Client(CLIENT_ID);

// -------------------- MIDDLEWARE --------------------
app.use(cors());
app.use(express.json());

// -------------------- TEMP IN-MEMORY DB (DEV ONLY) --------------------
let users = [];

// -------------------- GOOGLE LOGIN --------------------
app.post("/verify-google-token", async (req, res) => {
  try {
    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({ error: "No token provided" });
    }

    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: CLIENT_ID,
    });

    const payload = ticket.getPayload();

    const user = {
      name: payload.name,
      email: payload.email,
      picture: payload.picture,
      googleId: payload.sub,
    };

    const token = jwt.sign(user, JWT_SECRET, { expiresIn: "1h" });

    res.json({ success: true, user, token });
  } catch (error) {
    console.error("Google auth error:", error);
    res.status(401).json({ error: "Invalid token" });
  }
});

// -------------------- SIGNUP --------------------
app.post("/signup", (req, res) => {
  const { fname, lname, phone, address, email, password } = req.body;

  if (users.find((u) => u.email === email)) {
    return res.status(400).json({ error: "User already exists" });
  }

  const newUser = { fname, lname, phone, address, email, password };
  users.push(newUser);

  const token = jwt.sign(
    { email: newUser.email, fname: newUser.fname },
    JWT_SECRET,
    { expiresIn: "1h" }
  );

  res.json({ message: "Signup successful", user: newUser, token });
});

// -------------------- LOGIN --------------------
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  const user = users.find(
    (u) => u.email === email && u.password === password
  );

  if (!user) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const token = jwt.sign(
    { email: user.email, fname: user.fname },
    JWT_SECRET,
    { expiresIn: "1h" }
  );

  res.json({ message: "Login successful", user, token });
});

// -------------------- JWT MIDDLEWARE --------------------
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "No token" });

  const token = authHeader.split(" ")[1];
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
};

// -------------------- PROFILE --------------------
app.get("/profile", verifyToken, (req, res) => {
  res.json({ success: true, user: req.user });
});

// -------------------- HEALTH CHECK --------------------
app.get("/", (req, res) => {
  res.send("API is running 🚀");
});

// -------------------- START SERVER --------------------
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
