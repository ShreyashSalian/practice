import express from "express";
import { verifyUser } from "../middlewares/auth.middleware";
import { upload } from "../middlewares/multer.middleware";
import { productValidator } from "../vailidations/product.validation";
import { valiateAPI } from "../middlewares/validation.middleware";
import { addNewProduct } from "../controllers/product.controller";

const productRouter = express.Router();

productRouter.post(
  "/",
  verifyUser,
  upload.array("productImages", 10),
  productValidator(),
  valiateAPI,
  addNewProduct
);

export default productRouter;
