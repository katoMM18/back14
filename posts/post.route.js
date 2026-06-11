const { Router } = require("express");
const Post = require("./post.schema");
const Comment = require("../comments/comment.schema");

const postRouter = Router();

postRouter.get("/", async (req, res) => {
  try {
    const posts = await Post.find().populate("comments");
    res.json({ count: posts.length, data: posts });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

postRouter.post("/", async (req, res) => {
  try {
    const { title, content } = req.body;
    const post = await Post.create({ title, content });
    res.status(201).json(post);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

postRouter.get("/:id", async (req, res) => {
  try {
    if (!Post.isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    const post = await Post.findById(req.params.id).populate("comments");
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

postRouter.put("/:id", async (req, res) => {
  try {
    if (!Post.isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    const { title, content } = req.body;
    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (content !== undefined) updateData.content = content;

    const updated = await Post.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    }).populate("comments");

    if (!updated) {
      return res.status(404).json({ message: "Post not found" });
    }

    res.json(updated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

postRouter.delete("/:id", async (req, res) => {
  try {
    if (!Post.isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    await Comment.deleteMany({ post: req.params.id });

    await Post.findByIdAndDelete(req.params.id);

    res.json({ message: "Post and all its comments deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = postRouter;
