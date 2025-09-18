import express from "express";
import { verifyUser } from "../middlewares/auth.middleware";
import { upload } from "../middlewares/multer.middleware";
import { categoryValidation } from "../vailidations/category.validation";
import { valiateAPI } from "../middlewares/validation.middleware";
import { addNewCategory } from "../controllers/category.controller";

const categoryRouter = express.Router();

categoryRouter.post(
  "/",
  verifyUser,
  upload.single("categoryImage"),
  categoryValidation(),
  valiateAPI,
  addNewCategory
);

export default categoryRouter;
