import express from "express";
import { verifyUser } from "../middlewares/auth.middleware";
import {
  addItemToCart,
  deleteItemFromCart,
  updateItemFromCart,
} from "../controllers/cart.controller";
import e from "express";

const cartRouter = express.Router();

cartRouter.post("/", verifyUser, addItemToCart);
cartRouter.put("/", verifyUser, updateItemFromCart);
cartRouter.delete("/", verifyUser, deleteItemFromCart);

export default cartRouter;
