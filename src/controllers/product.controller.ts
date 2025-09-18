import express from "express";
import {
  asyncHandler,
  CustomRequestWithFiles,
  sendError,
  sendSuccess,
} from "../utils/function";
import { CONSTANT_LIST } from "../contants/global.contants";
import { Product } from "../models/product.model";

export const addNewProduct = asyncHandler(
  async (req: express.Request, res: express.Response) => {
    try {
      const customReq = req as CustomRequestWithFiles;
      const {
        productName,
        productDescription,
        productQuantity,
        productPrice,
        productCategory,
      }: {
        productName: string;
        productDescription: string;
        productQuantity: number;
        productPrice: number;
        productCategory: string;
      } = customReq.body;

      const productImages: string[] | null =
        customReq.files && Array.isArray(customReq.files)
          ? customReq.files.map((file) => file.filename)
          : null;
      const productCreation = await Product.create({
        productName,
        productDescription,
        productQuantity,
        productPrice,
        productCategory,
        productImages: productImages,
      });
      if (productCategory) {
        return sendSuccess(
          res,
          1,
          201,
          "Product created successfully",
          productCreation
        );
      } else {
        return sendError(res, 0, 400, "Sorry, the product can not be created.");
      }
    } catch (err: any) {
      return sendError(
        res,
        CONSTANT_LIST.STATUS_ERROR,
        CONSTANT_LIST.INTERNAL_SERVER_ERROR,
        CONSTANT_LIST.INTERNAL_SERVER_ERROR_MESSAGE
      );
    }
  }
);
