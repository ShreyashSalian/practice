import express from "express";
import { asyncHandler, sendError, sendSuccess } from "../utils/function";
import { CONSTANT_LIST } from "../contants/global.contants";
import { v4 as uuidv4 } from "uuid";
import { Product } from "../models/product.model";
import { Cart, ItemFields } from "../models/cart.model";
import mongoose from "mongoose";

export const addItemToCart = asyncHandler(
  async (
    req: express.Request<
      {},
      {},
      { productId: string; quantity: number; cartId: string }
    >,
    res: express.Response
  ): Promise<express.Response> => {
    try {
      const { productId, quantity, cartId } = req.body;
      const product = await Product.findById(productId);
      if (!product) {
        return sendError(res, 0, 400, "Sorry, no product found.");
      }
      if (product.productQuantity < quantity) {
        return sendError(res, 0, 400, "Not enough stock");
      }
      let cart = await Cart.findOne({ cartId });
      if (cart) {
        const index = cart.items.findIndex(
          (p) => p.productId.toString() === productId
        );
        if (index > -1) {
          console.log(index);
          cart.items[index].quantity += quantity;
          cart.items[index].totalPrice += product.productPrice * quantity;
          console.log(cart);
        } else {
          const newItems: ItemFields = {
            productId: new mongoose.Types.ObjectId(productId),
            productName: product.productName,
            quantity: quantity,
            singlePrice: product.productPrice,
            totalPrice: product.productPrice * quantity,
          };
          cart.items.push(newItems);
        }
      } else {
        cart = new Cart({
          cartId: uuidv4(),
          items: [
            {
              productId: productId,
              productName: product.productName,
              quantity: quantity,
              singlePrice: product.productPrice,
              totalPrice: product.productPrice * quantity,
            },
          ],
        });
      }
      cart.bill = cart.items.reduce((acc, item) => acc + item.totalPrice, 0);
      await cart.save();
      return sendSuccess(res, 1, 201, "Item added to cart", cart);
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

export const updateItemFromCart = asyncHandler(
  async (
    req: express.Request<
      {},
      {},
      { productId: string; quantity: number; cartId: string }
    >,
    res: express.Response
  ): Promise<express.Response> => {
    try {
      const { productId, quantity, cartId } = req.body;
      const product = await Product.findById(productId);
      if (!product) {
        return sendError(res, 0, 400, "Sorry, no product found");
      }
      if (product.productQuantity < quantity) {
        return sendError(res, 0, 400, "Not enough stock");
      }
      const cart = await Cart.findOne({ cartId: cartId });
      if (!cart) {
        return sendError(res, 0, 400, "Cart not found");
      }
      const index = cart.items.findIndex(
        (p) => p.productId.toString() === productId
      );
      if (index === -1) {
        return sendError(res, 0, 400, "Product is nont there in cart.");
      }
      let item = cart.items[index];
      item.singlePrice = product.productPrice;
      item.quantity = quantity;
      item.totalPrice = product.productPrice * quantity;
      cart.bill = cart.items.reduce((acc, item) => acc + item.totalPrice, 0);
      await cart.save();
      return sendSuccess(res, 0, 200, "The item updated succesfully", cart);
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

export const deleteItemFromCart = asyncHandler(
  async (
    req: express.Request<{}, {}, { productId: string; cartId: string }>,
    res: express.Response
  ): Promise<express.Response> => {
    try {
      const { productId, cartId } = req.body;
      const product = await Product.findById(productId);
      if (!product) {
        return sendError(res, 0, 400, "Sorry, no product found.");
      }
      const cart = await Cart.findOne({ cartId });
      if (!cart) {
        return sendError(res, 0, 400, "No cart found");
      }
      const initalength = cart.items.length;
      cart.items = cart.items.filter(
        (p) => p.productId.toString() !== productId
      );
      // if (cart.items.length !== initalength) {
      //   return sendError(res, 0, 400, "Item not fond");
      // }
      cart.bill = cart.items.reduce((acc, items) => acc + items.totalPrice, 0);
      await cart.save();
      return sendSuccess(res, 1, 200, "The item deleted from cart", cart);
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
