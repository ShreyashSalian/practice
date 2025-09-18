import express from "express";
import { verifyUser } from "../middlewares/auth.middleware";
import { subCommentValidation } from "../vailidations/subComment.validation";
import { valiateAPI } from "../middlewares/validation.middleware";
import { addNewSubComment } from "../controllers/subComment.controller";

const subCommentRouter = express.Router();

subCommentRouter.post(
  "/",
  verifyUser,
  subCommentValidation(),
  valiateAPI,
  addNewSubComment
);

export default subCommentRouter;
