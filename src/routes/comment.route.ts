import express from "express";
import { verifyUser } from "../middlewares/auth.middleware";
import { commentValidation } from "../vailidations/comment.validation";
import { valiateAPI } from "../middlewares/validation.middleware";
import { addNewComment } from "../controllers/comment.controller";

const commentRouter = express.Router();

commentRouter.post(
  "/",
  verifyUser,
  commentValidation(),
  valiateAPI,
  addNewComment
);

export default commentRouter;
