import express from "express";
import { TodoValidation } from "../vailidations/todo.validation";
import { valiateAPI } from "../middlewares/validation.middleware";
import { verifyUser } from "../middlewares/auth.middleware";
import {
  addNewTodo,
  deleteTodo,
  getTodoByDate,
  listAllTodos,
  updateTodoDetail,
} from "../controllers/todo.controller";

const todoRouter = express.Router();

todoRouter.post("/", verifyUser, TodoValidation(), valiateAPI, addNewTodo);
todoRouter.post("/search", verifyUser, listAllTodos);
todoRouter.post("/date", verifyUser, getTodoByDate);
todoRouter.put("/:todoId", verifyUser, updateTodoDetail);
todoRouter.patch("/:todoId", verifyUser, deleteTodo);

export default todoRouter;
