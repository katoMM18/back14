const { Router } = require("express");
const Comment = require("./comment.schema");
const Post = require("../posts/post.schema");

const commentRouter = Router();

commentRouter.get("/", async (req, res) => {
  try {
    const { post } = req.query;
    const filter = {};
    if (post) filter.post = post;

    const comments = await Comment.find(filter).populate("post");
    res.json({ count: comments.length, data: comments });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

commentRouter.post("/", async (req, res) => {
  try {
    const { text, author, post: postId } = req.body;

    if (!Post.isValidId(postId)) {
      return res.status(400).json({ message: "Invalid post id" });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const comment = await Comment.create({ text, author, post: postId });

    await Post.findByIdAndUpdate(postId, {
      $push: { comments: comment._id },
    });

    const populated = await Comment.findById(comment._id).populate("post");
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

commentRouter.get("/:id", async (req, res) => {
  try {
    if (!Comment.isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    const comment = await Comment.findById(req.params.id).populate("post");
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    res.json(comment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

commentRouter.put("/:id", async (req, res) => {
  try {
    if (!Comment.isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    const { text, author } = req.body;
    const updateData = {};
    if (text !== undefined) updateData.text = text;
    if (author !== undefined) updateData.author = author;

    const updated = await Comment.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    }).populate("post");

    if (!updated) {
      return res.status(404).json({ message: "Comment not found" });
    }

    res.json(updated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

commentRouter.delete("/:id", async (req, res) => {
  try {
    if (!Comment.isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    await Post.findByIdAndUpdate(comment.post, {
      $pull: { comments: comment._id },
    });

    await Comment.findByIdAndDelete(req.params.id);

    res.json({ message: "Comment deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = commentRouter;
