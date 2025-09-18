import express from "express";
import {
  asyncHandler,
  CustomRequestWithFile,
  sendError,
  sendSuccess,
} from "../utils/function";
import { CONSTANT_LIST } from "../contants/global.contants";
import { Category } from "../models/category.model";

export const addNewCategory = asyncHandler(
  async (
    req: express.Request,
    res: express.Response
  ): Promise<express.Response> => {
    try {
      const customReq = req as CustomRequestWithFile;
      const {
        categoryName,
        categoryDescription,
        categorySlug,
        keywords,
        isFeatured,
      }: {
        categoryName: string;
        categoryDescription: string;
        categorySlug: string;
        keywords: string[];

        isFeatured: boolean;
      } = customReq.body;

      const categoeyImage = customReq.file.filename || "";
      const categoryCreation = await Category.create({
        categoryName,
        categoryDescription,
        categorySlug,
        keywords,
        isFeatured,
        categoryImage: categoeyImage,
      });
      if (categoryCreation) {
        return sendSuccess(
          res,
          1,
          200,
          "Category added successfully",
          categoryCreation
        );
      } else {
        return sendError(res, 0, 400, "Sorry, the category can not be added.");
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
