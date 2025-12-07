// src/modules/user/user.service.js

const prisma = require("../../config/prisma");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

module.exports = {

  // ========================= SIGNUP ========================= //
  signup: async (req, res) => {
   
    try {
      const {
        type,              // CUSTOMER | SHOP_OWNER
        name,
        email,
        password,
        confirmPassword,
        profilePic,
        profile,
        location,
        phoneNumber
      } = req.body;



      // Basic validation
      if (!name || !email || !password || !confirmPassword || !type) {
        return res.status(400).json({ message: "Missing fields" });
      }

      if (password !== confirmPassword) {
        return res.status(400).json({ message: "Passwords mismatch" });
      }

      if (!["CUSTOMER", "SHOP_OWNER","ADMIN"].includes(type)) {
        return res.status(400).json({ message: "Invalid user type" });
      }

      // Check duplicate email
      const exists = await prisma.user.findUnique({ where: { email } });
      if (exists) {
        return res.status(400).json({ message: "Email already in use" });
      }

      // Hash password
      const hash = await bcrypt.hash(password, 10);

      // Create user
      const user = await prisma.user.create({
        data: {
          name,
          email,
          passwordHash: hash,
          role: type,
          profilePic: profilePic || null,
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          profilePic: true,
          createdAt: true,
        },
      });

      // If shop owner → create extra profile
      if (type === "SHOP_OWNER") {
        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

        await prisma.shopOwnerProfile.create({
          data: {
            userId: user.id,
            otp: otpCode,
            status: "PENDING",
            profile: profile || null,
            location: location || null,
            phoneNumber: phoneNumber || null,
          },
        });
      }

      return res.status(201).json({ user });
    } catch (err) {
      console.error("Signup error:", err);
      return res.status(500).json({ message: "Server error" });
    }
  },

  // ========================= LOGIN ========================= //
  login: async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password)
        return res.status(400).json({ message: "Email & password required" });

      const user = await prisma.user.findUnique({
        where: { email },
        include: {
          shopOwner: true,
        },
      });

      if (!user)
        return res.status(400).json({ message: "Invalid login" });

      const ok = await bcrypt.compare(password, user.passwordHash);
      if (!ok)
        return res.status(400).json({ message: "Invalid login" });

      // Generate token
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );

      return res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          profilePic: user.profilePic,
          shopOwner:
            user.role === "SHOP_OWNER"
              ? {
                  status: user.shopOwner?.status,
                  location: user.shopOwner?.location,
                  phoneNumber: user.shopOwner?.phoneNumber,
                }
              : null,
        },
      });

    } catch (err) {
      console.error("Login error:", err);
      return res.status(500).json({ message: "Server error" });
    }
  },

  // ========================= ME ========================= //
  me: async (req, res) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.user.id },
        include: { shopOwner: true },
      });

      if (!user)
        return res.status(404).json({ message: "User not found" });

      return res.json({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        profilePic: user.profilePic,
        shopOwner:
          user.role === "SHOP_OWNER"
            ? {
                status: user.shopOwner?.status,
                location: user.shopOwner?.location,
                phoneNumber: user.shopOwner?.phoneNumber,
              }
            : null,
      });

    } catch (err) {
      console.error("Me error:", err);
      return res.status(500).json({ message: "Server error" });
    }
  },
};
