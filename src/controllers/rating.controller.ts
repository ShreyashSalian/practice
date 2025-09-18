import express from "express";
import { asyncHandler, sendError, sendSuccess } from "../utils/function";
import { CONSTANT_LIST } from "../contants/global.contants";
import { Product } from "../models/product.model";
import { ProductRating } from "../models/rating.model";

export const addOrUpdateRating = asyncHandler(
  async (
    req: express.Request<{}, {}, { productId: string; rating: number }>,
    res: express.Response
  ): Promise<express.Response> => {
    try {
      const { productId, rating } = req.body;
      const userId = req.user?.userId;
      const product = await Product.findById(productId);
      if (!product) {
        return sendError(
          res,
          CONSTANT_LIST.STATUS_ERROR,
          CONSTANT_LIST.BAD_REQUEST,
          "Sorry, no product found"
        );
      }
      const existingRating = await ProductRating.findOne({ userId, productId });
      if (existingRating) {
        existingRating.rating = rating;
      } else {
        await ProductRating.create({
          userId,
          productId,
          rating,
        });
      }
      const allRating = await ProductRating.find({ productId });
      const totalRating = allRating.length;
      const averageRating = allRating.reduce(
        (sum, rate) => sum + rate.rating / totalRating,
        0
      );
      product.averageRating = averageRating;
      product.totalRating = totalRating;
      const data = {
        averageRating: product.averageRating,
        totalRating: product.totalRating,
      };
      return sendSuccess(
        res,
        CONSTANT_LIST.STATUS_SUCCESS,
        CONSTANT_LIST.STATUS_CODE_OK,
        "The rating has been deleted",
        data
      );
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

export const deleteRating = asyncHandler(
  async (
    req: express.Request<{ productId: string }, {}, {}>,
    res: express.Response
  ): Promise<express.Response> => {
    try {
      const productId = req.params.productId;
      const userId = req.user?.userId;
      const product = await Product.findById(productId);
      if (!product) {
        return sendError(
          res,
          CONSTANT_LIST.STATUS_ERROR,
          CONSTANT_LIST.BAD_REQUEST,
          "Sorry, no product found."
        );
      }
      const exisitingRating = await ProductRating.findOne({
        productId,
        userId,
      });
      if (!exisitingRating) {
        return sendError(
          res,
          CONSTANT_LIST.STATUS_ERROR,
          CONSTANT_LIST.BAD_REQUEST,
          "Sorry, the user not rated for this product."
        );
      }
      await ProductRating.findOneAndDelete({ productId, userId });
      const allRating = await ProductRating.find({ productId });
      const totalRating = allRating.length;
      const averageRating = allRating.reduce(
        (sum, rate) => sum + rate.rating / totalRating,
        0
      );
      product.averageRating = averageRating;
      product.totalRating = totalRating;
      const data = {
        averageRating: product.averageRating,
        totalRating: product.totalRating,
      };
      await product.save();
      return sendSuccess(
        res,
        CONSTANT_LIST.STATUS_SUCCESS,
        CONSTANT_LIST.STATUS_CODE_OK,
        "The rating has been deleted",
        data
      );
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
