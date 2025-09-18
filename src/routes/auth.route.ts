import express from "express";
import { loginValidation } from "../vailidations/login.validation";
import { valiateAPI } from "../middlewares/validation.middleware";
import { loginUser, logout } from "../controllers/auth.controller";
import { verifyUser } from "../middlewares/auth.middleware";

const authRouter = express.Router();

authRouter.post("/login", loginValidation(), valiateAPI, loginUser);
authRouter.get("/logout", verifyUser, logout);

export default authRouter;
