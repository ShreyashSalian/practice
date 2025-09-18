import express from "express";
import { asyncHandler, sendError, sendSuccess } from "../utils/function";
import { CONSTANT_LIST } from "../contants/global.contants";
import { WishList } from "../models/wishlist.model";
import mongoose from "mongoose";
import { SearchBody } from "../helpers/todo.helper";

export const addToWishList = asyncHandler(
  async (
    req: express.Request<{}, {}, { productId: string }>,
    res: express.Response
  ): Promise<express.Response> => {
    try {
      const userId = req.user?.userId;
      const productId = req.body.productId;
      const existing = await WishList.findOne({ userId, productId });
      if (existing) {
        return sendError(
          res,
          CONSTANT_LIST.STATUS_ERROR,
          CONSTANT_LIST.BAD_REQUEST,
          "The product is already in wishlist."
        );
      }
      const newWishList = new WishList({ userId, productId });
      await newWishList.save();
      return sendSuccess(
        res,
        CONSTANT_LIST.STATUS_SUCCESS,
        CONSTANT_LIST.STATUS_CODE_OK,
        "Added to wishlist",
        newWishList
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

export const removeFromWishList = asyncHandler(
  async (
    req: express.Request<{}, {}, { productId: string }>,
    res: express.Response
  ): Promise<express.Response> => {
    try {
      const userId = req.user?.userId;
      const productId = req.body.productId;
      const deleteWishList = await WishList.findOneAndDelete({
        userId,
        productId,
      });
      if (deleteWishList) {
        return sendSuccess(
          res,
          CONSTANT_LIST.STATUS_SUCCESS,
          CONSTANT_LIST.STATUS_CODE_OK,
          "The product has been deleted from wishlist",
          null
        );
      } else {
        return sendError(
          res,
          CONSTANT_LIST.STATUS_ERROR,
          CONSTANT_LIST.BAD_REQUEST,
          "Sorry, the product can not be removed from the wishlist"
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

export const getWishListOfTheUser = asyncHandler(
  async (
    req: express.Request<{}, {}, SearchBody>,
    res: express.Response
  ): Promise<express.Response> => {
    try {
      const userId = req.user?.userId;
      const page = req.body.page || 1;
      const limit = req.body.limit || 10;
      const skip = (page - 1) * limit;

      const matchStage = {
        userId: new mongoose.Types.ObjectId(userId),
      };

      const userWishList = await WishList.aggregate([
        {
          $match: matchStage,
        },
        {
          $lookup: {
            from: "products q",
            localField: "productId",
            foreignField: "_id",
            as: "productDetails",
            pipeline: [
              {
                $project: {
                  productName: 1,
                  productPrice: 1,
                  productDescription: 1,
                },
              },
            ],
          },
        },
        {
          $sort: {
            createdAt: -1,
          },
        },
        {
          $skip: skip,
        },
        {
          $limit: limit,
        },
      ]);

      if (userWishList.length === 0) {
        return sendError(
          res,
          CONSTANT_LIST.STATUS_ERROR,
          CONSTANT_LIST.BAD_REQUEST,
          "Sorry, there is no product in the wishlist"
        );
      } else {
        const totalProductInWishList = await WishList.countDocuments(
          matchStage
        );
        const responsePayload = {
          userWishList,
          page,
          limit,
          total: totalProductInWishList,
          totalPage: Math.ceil(totalProductInWishList / limit),
        };

        return sendSuccess(
          res,
          CONSTANT_LIST.STATUS_SUCCESS,
          CONSTANT_LIST.STATUS_CODE_OK,
          "The product list in the wishlist",
          responsePayload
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
