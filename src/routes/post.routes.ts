import express from "express";
import {
  getPosts,
  getPostById,
  createPost
} from "../controllers/post.controller.js";
import {
  getCommentsByPost,
  createComment,
  commentSummary
} from "../controllers/comment.controller.js";

export const postRouter = express.Router();

postRouter.get("/posts", getPosts);
postRouter.get("/posts/comments-summary", commentSummary);
postRouter.get("/posts/:id/comments", getCommentsByPost);
postRouter.get("/posts/:id", getPostById);

postRouter.post("/posts", createPost);
postRouter.post("/comments", createComment);