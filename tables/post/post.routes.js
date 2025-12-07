const router = require("express").Router();
const auth = require("../../middleware/auth");
const crud = require("./post.service");

const config = require("./post.config");

// CREATE
router.post("/", auth, (req, res) =>
  crud.createItem(req, res, config.tableName, config.requiredFields)
);

// GET ALL
router.get("/", (req, res) =>
  crud.getAllItems(req, res, config.tableName, config.include)
);

// GET ONE
router.get("/:id", (req, res) =>
  crud.getItemById(req, res, config.tableName, config.include)
);

// UPDATE
router.put("/:id", auth, (req, res) =>
  crud.updateItem(req, res, config.tableName)
);

// DELETE
router.delete("/:id", auth, (req, res) =>
  crud.deleteItem(req, res, config.tableName)
);

module.exports = router;
