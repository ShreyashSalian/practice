import express from "express";
import { asyncHandler, sendError, sendSuccess } from "../utils/function";

import { Comment } from "../models/comment.model";
import { CONSTANT_LIST } from "../contants/global.contants";

export const addNewComment = asyncHandler(
  async (
    req: express.Request,
    res: express.Response
  ): Promise<express.Response> => {
    try {
      const { title, message, todoId } = req.body;
      const user = req.user?.userId;
      const commentCreation = await Comment.create({
        title,
        message,
        todoId,
        writtenBy: user,
      });
      if (commentCreation) {
        return sendSuccess(
          res,
          CONSTANT_LIST.STATUS_SUCCESS,
          CONSTANT_LIST.STATUS_CODE_OK,
          "Comment has been added successfully",
          commentCreation
        );
      } else {
        return sendError(
          res,
          CONSTANT_LIST.STATUS_ERROR,
          CONSTANT_LIST.BAD_REQUEST,
          "Sorry, the comment can not be added."
        );
      }
    } catch (err: any) {
      console.log(err);
      return sendError(
        res,
        CONSTANT_LIST.STATUS_ERROR,
        CONSTANT_LIST.INTERNAL_SERVER_ERROR,
        CONSTANT_LIST.INTERNAL_SERVER_ERROR_MESSAGE
      );
    }
  }
);
