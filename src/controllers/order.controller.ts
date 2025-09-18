import express from "express";
import { v4 as uuidv4 } from "uuid";
import { asyncHandler, sendError, sendSuccess } from "../utils/function";
import { CONSTANT_LIST } from "../contants/global.contants";
import { Cart } from "../models/cart.model";
import { Order } from "../models/order.model";
import { Product } from "../models/product.model";

export const placeOrder = asyncHandler(
  async (
    req: express.Request<{}, {}, { cartId: string }>,
    res: express.Response
  ): Promise<express.Response> => {
    try {
      const cartId = req.body.cartId;
      const userId = req.user?.userId;

      const cart = await Cart.findOne({ cartId });
      if (!cart) {
        return sendError(
          res,
          CONSTANT_LIST.STATUS_ERROR,
          CONSTANT_LIST.BAD_REQUEST,
          "Sorry, your cart is empty."
        );
      }
      const orderId = uuidv4();
      const order = await Order.create({
        orderId,
        userId: req.user?.userId,
        items: cart.items,
        totalAmount: cart.bill,
        paymentStatus: "pending",
        orderStatus: "pending",
      });

      for (let item of cart.items) {
        const product = await Product.findById(item.productId);
        if (product && product.productQuantity !== undefined) {
          product.productQuantity -= item.quantity;
        }
        await product?.save();
      }

      cart.items = [];
      cart.bill = 0;
      await cart.save();
      return sendSuccess(
        res,
        CONSTANT_LIST.STATUS_SUCCESS,
        CONSTANT_LIST.STATUS_CODE_OK,
        "The order has been placed",
        order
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
