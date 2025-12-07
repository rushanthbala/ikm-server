// src/core/crud.service.js

const prisma = require("../../config/prisma");

module.exports = {

  // CREATE (generic)
  createItem: async (req, res, tableName, requiredFields = []) => {
    try {
      const data = req.body;

      // Validate required fields
      for (const field of requiredFields) {
        if (!data[field] && data[field] !== 0) {
          return res.status(400).json({ message: `${field} is required` });
        }
      }

      // If userId needed (from middleware)
      if (req.user && req.user.id) {
        data.userId = req.user.id;
      }

      // Convert number strings → number
      for (const key in data) {
        if (!isNaN(data[key]) && data[key] !== "" && key !== "phoneNumber") {
          data[key] = Number(data[key]);
        }
      }

      const item = await prisma[tableName].create({ data });
      return res.status(201).json({ item });

    } catch (err) {
      console.error("Create error:", err);
      return res.status(500).json({ message: "Server error" });
    }
  },

  // GET ALL
  getAllItems: async (req, res, tableName, include = {}) => {
    try {
      const list = await prisma[tableName].findMany({
        include,
        orderBy: { createdAt: "desc" }
      });
      return res.json(list);
    } catch (err) {
      console.error("Get all error:", err);
      return res.status(500).json({ message: "Server error" });
    }
  },

  // GET ONE
  getItemById: async (req, res, tableName, include = {}) => {
    try {
      const id = Number(req.params.id);

      const item = await prisma[tableName].findUnique({
        where: { id },
        include,
      });

      if (!item)
        return res.status(404).json({ message: "Item not found" });

      return res.json(item);
    } catch (err) {
      console.error("Get one error:", err);
      return res.status(500).json({ message: "Server error" });
    }
  },

  // UPDATE
  updateItem: async (req, res, tableName) => {
    try {
      const id = Number(req.params.id);
      const data = req.body;

      const existing = await prisma[tableName].findUnique({ where: { id } });
      if (!existing) return res.status(404).json({ message: "Item not found" });

      // Permission check if table has userId
      if (existing.userId && req.user.id !== existing.userId) {
        return res.status(403).json({ message: "Not allowed" });
      }

      // Convert numbers
      for (const key in data) {
        if (!isNaN(data[key]) && data[key] !== "" && key !== "phoneNumber") {
          data[key] = Number(data[key]);
        }
      }

      const item = await prisma[tableName].update({
        where: { id },
        data,
      });

      return res.json(item);
    } catch (err) {
      console.error("Update error:", err);
      return res.status(500).json({ message: "Server error" });
    }
  },

  // DELETE
  deleteItem: async (req, res, tableName) => {
    try {
      const id = Number(req.params.id);

      const existing = await prisma[tableName].findUnique({ where: { id } });
      if (!existing) return res.status(404).json({ message: "Item not found" });

      if (existing.userId && req.user.id !== existing.userId) {
        return res.status(403).json({ message: "Not allowed" });
      }

      await prisma[tableName].delete({ where: { id } });

      return res.json({ message: "Deleted" });
    } catch (err) {
      console.error("Delete error:", err);
      return res.status(500).json({ message: "Server error" });
    }
  },
};
