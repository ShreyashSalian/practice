import express from "express";
import { userValidation } from "../vailidations/user.validation";
import { valiateAPI } from "../middlewares/validation.middleware";
import { addNewUser, getLoginUserDetail } from "../controllers/user.controller";
import { verifyUser } from "../middlewares/auth.middleware";

const userRouter = express.Router();

userRouter.post("/", userValidation(), valiateAPI, addNewUser);
userRouter.get("/", verifyUser, getLoginUserDetail);

export default userRouter;
