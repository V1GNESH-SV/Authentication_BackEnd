const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

const createToken = (user) =>
  jwt.sign(
    { id: user._id, email: user.email, firstName: user.firstName },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

router.post("/register", async (req, res) => {
  try {
    const { firstName, lastName, mobileNumber, email, password } = req.body;

    if (!firstName || !mobileNumber || !email || !password)
      return res.status(400).json({ message: "Missing required fields" });

    const exists = await User.findOne({ $or: [{ email }, { mobileNumber }] });
    if (exists)
      return res
        .status(400)
        .json({ message: "User with email or mobile already exists" });

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      firstName,
      lastName,
      mobileNumber,
      email,
      password: hashed,
    });

    const token = createToken(user);

    res.json({
      token,
      user: {
        id: user._id,
        firstName,
        lastName,
        email,
        mobileNumber,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { identifier, password } = req.body;
    if (!identifier || !password)
      return res.status(400).json({ message: "Missing credentials" });

    const user = await User.findOne({
      $or: [{ email: identifier }],
    });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    const token = createToken(user);

    res.json({
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        mobileNumber: user.mobileNumber,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
