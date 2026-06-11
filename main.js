const express = require("express");
const db = require("./config/db");
const postRouter = require("./posts/post.route");
const commentRouter = require("./comments/comment.route");

const app = express();

app.use(express.json());
app.use("/posts", postRouter);
app.use("/comments", commentRouter);

app.get("/", (req, res) => {
  res.send("Hello World!");
});

db().then(() => {
  app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
  });
});
