import express from "express";
import authRouter from "./auth.route";
import userRouter from "./user.route";
import todoRouter from "./todo.route";
import commentRouter from "./comment.route";
import subCommentRouter from "./subComment.routes";
import categoryRouter from "./category.route";
import productRouter from "./product.route";
import cartRouter from "./cart.route";

const indexRouter = express.Router();

indexRouter.use("/api/v1/auth", authRouter);
indexRouter.use("/api/v1/users", userRouter);
indexRouter.use("/api/v1/todos", todoRouter);
indexRouter.use("/api/v1/comments", commentRouter);
indexRouter.use("/api/v1/sub-comments", subCommentRouter);
indexRouter.use("/api/v1/category", categoryRouter);
indexRouter.use("/api/v1/products", productRouter);
indexRouter.use("/api/v1/carts", cartRouter);
indexRouter.get("/api/v1", (req: express.Request, res: express.Response) => {
  return res.status(200).json({
    status: 1,
    statusCode: 200,
    successMessage: "The server is running properly.",
    errorMessage: null,
    data: null,
  });
});

export default indexRouter;
