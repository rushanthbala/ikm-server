require("dotenv").config();
const express = require("express");
const cors = require("cors");

const authRoutes = require("./tables/userAuth/user.routes");
const postRoutes = require("./tables/post/post.routes");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authRoutes);
app.use("/api/post", postRoutes);

app.get("/", (req, res) => {
  res.json({ message: "API running" });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log("Server running on port " + PORT));
