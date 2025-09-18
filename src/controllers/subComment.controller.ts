import express from "express";
import { asyncHandler, sendError, sendSuccess } from "../utils/function";

import { SubComment } from "../models/subComment.model";
import { CONSTANT_LIST } from "../contants/global.contants";

export const addNewSubComment = asyncHandler(
  async (
    req: express.Request,
    res: express.Response
  ): Promise<express.Response> => {
    try {
      const { commentId, title, message } = req.body;
      const user = req.user?.userId;
      const subCommentCreation = await SubComment.create({
        commentId,
        title,
        message,
        writtenBy: user,
      });
      if (subCommentCreation) {
        return sendSuccess(
          res,
          CONSTANT_LIST.STATUS_SUCCESS,
          CONSTANT_LIST.STATUS_CODE_OK,
          "Sub comment added successfully",
          subCommentCreation
        );
      } else {
        return sendError(
          res,
          CONSTANT_LIST.STATUS_ERROR,
          CONSTANT_LIST.BAD_REQUEST,
          "Sorry, the subcomment cant be added"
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
