import express from "express";
import { Todo } from "../models/todo.model";
import {
  allowedFieldByRole,
  asyncHandler,
  filterFieldList,
  sendError,
  sendSuccess,
} from "../utils/function";
import { CONSTANT_LIST } from "../contants/global.contants";
import { SearchBody, TodoBody } from "../helpers/todo.helper";
import { User } from "../models/user.model";
import mongoose from "mongoose";
import { UserDetail } from "../express";

export const addNewTodo = asyncHandler(
  async (
    req: express.Request<{}, {}, TodoBody>,
    res: express.Response
  ): Promise<express.Response> => {
    try {
      const { title, description, priority, status, dueDate, assignedTo } =
        req.body;
      const user = req.user?.userId;
      const userDetail = await User.findById(user);
      let assignedUserId: string | mongoose.Types.ObjectId =
        new mongoose.Types.ObjectId(userDetail?._id);

      if (userDetail?.role === "admin" && assignedTo) {
        assignedUserId = assignedTo;
      }
      const todoCreation = await Todo.create({
        title,
        description,
        status,
        priority,
        assignedTo: assignedUserId,
        assignedBy: user,
        dueDate,
      });
      if (todoCreation) {
        return sendSuccess(
          res,
          1,
          200,
          "Todo added successfully.",
          todoCreation
        );
      } else {
        return sendError(res, 0, 400, "Sorry, the todo can not be created");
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

export const listAllTodos = asyncHandler(
  async (
    req: express.Request<{}, {}, SearchBody>,
    res: express.Response
  ): Promise<express.Response> => {
    try {
      const user = req.user?.userId;
      const userDetail = await User.findById(user);
      const page = req.body.page || 1;
      const limit = req.body.limit || 10;
      const skip = (page - 1) * limit;
      const sortBy = req.body.sortBy || "createdAt";
      const sortOrder = req.body.sortOrder === "asc" ? 1 : -1;
      const search = req.body.search;

      const searchFilter = search
        ? {
            $or: [
              {
                titile: { $regex: search, $options: "i" },
              },
              {
                description: { $regex: search, $options: "i" },
              },
            ],
          }
        : {};

      const matchStage = {
        ...(userDetail?.role === "admin"
          ? {}
          : { assignedTo: userDetail?._id }),
        ...searchFilter,
        isDeleted: false,
      };

      const todoDetail = await Todo.aggregate([
        {
          $match: matchStage,
        },
        {
          $lookup: {
            from: "users",
            localField: "assignedTo",
            foreignField: "_id",
            as: "userDetail",
            pipeline: [
              {
                $project: {
                  firstName: 1,
                  lastname: 1,
                  userName: 1,
                  email: 1,
                },
              },
            ],
          },
        },
        {
          $lookup: {
            from: "users",
            localField: "assignedBy",
            foreignField: "_id",
            as: "adminDetail",
            pipeline: [
              {
                $project: {
                  firstName: 1,
                  lastName: 1,
                  email: 1,
                  userName: 1,
                },
              },
            ],
          },
        },
        {
          $addFields: {
            userDetail: {
              $first: "$userDetail",
            },
            adminDetail: {
              $first: "$adminDetail",
            },
          },
        },
        {
          $lookup: {
            from: "comments",
            localField: "_id",
            foreignField: "todoId",
            as: "commentDetails",
            pipeline: [
              {
                $lookup: {
                  from: "users",
                  localField: "writtenBy",
                  foreignField: "_id",
                  as: "addedByDetail",
                  pipeline: [
                    {
                      $project: {
                        firstName: 1,
                        lastName: 1,
                        userName: 1,
                        email: 1,
                      },
                    },
                  ],
                },
              },
              {
                $addFields: {
                  addedByDetail: {
                    $first: "$addedByDetail",
                  },
                },
              },
              {
                $lookup: {
                  from: "subcomments",
                  localField: "_id",
                  foreignField: "commentId",
                  as: "subcommentDetails",
                  pipeline: [
                    {
                      $lookup: {
                        from: "users",
                        localField: "writtenBy",
                        foreignField: "_id",
                        as: "writtenByDetails",
                        pipeline: [
                          {
                            $project: {
                              firstName: 1,
                              lastName: 1,
                              email: 1,
                              userName: 1,
                            },
                          },
                        ],
                      },
                    },
                    {
                      $addFields: {
                        writtenByDetails: {
                          $first: "$writtenByDetails",
                        },
                      },
                    },
                  ],
                },
              },
            ],
          },
        },
        {
          $sort: {
            [sortBy]: sortOrder,
          },
        },
        {
          $limit: limit,
        },
        {
          $skip: skip,
        },
      ]);
      const totalTodos = await Todo.countDocuments(matchStage);
      if (todoDetail.length === 0) {
        return sendError(res, 0, 404, "No todo found.");
      } else {
        const responsePayload = {
          todoDetail,
          page,
          limit,
          total: totalTodos,
          totalPage: Math.ceil(totalTodos / limit),
        };
        return sendSuccess(res, 1, 200, "Todo detail", responsePayload);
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

export const updateTodoDetail = asyncHandler(
  async (
    req: express.Request<{ todoId: string }, {}, {}>,
    res: express.Response
  ): Promise<express.Response> => {
    try {
      const todoId = req.params.todoId;
      const user = req.user?.userId;
      const userDetail = await User.findById(user);
      const todoDetail = await Todo.findById(todoId);
      if (!todoDetail) {
        return sendError(res, 0, 404, "Sorry, no todos found.");
      }

      type Role = keyof typeof allowedFieldByRole;
      let role = userDetail?.role as Role;
      if (!(role in allowedFieldByRole)) {
        return sendError(res, 0, 400, "Please enter valid role");
      }

      const allowedFields = allowedFieldByRole[role];
      const updateData = filterFieldList(req.body, allowedFields);
      const updateTodo = await Todo.findByIdAndUpdate(todoId, updateData, {
        new: true,
      });
      if (updateData) {
        return sendSuccess(res, 1, 200, "Todo updated", updateData);
      } else {
        return sendError(res, 0, 400, "Sorry, the todos cant be updated.");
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

export const deleteTodo = asyncHandler(
  async (
    req: express.Request<{ todoId: string }, {}, {}>,
    res: express.Response
  ): Promise<express.Response> => {
    try {
      const todoId = req.params.todoId;
      const user = req.user?.userId;
      const userDetail = await User.findById(user);
      const todoDetail = await Todo.findById(todoId);
      if (!todoDetail) {
        return sendError(res, 0, 404, "No todo found.");
      }

      if (
        todoDetail?.assignedTo.toString() !== userDetail?._id.toString() &&
        userDetail?.role !== "admin"
      ) {
        return sendError(
          res,
          0,
          400,
          "Sorry, you dont have right to delete the todo."
        );
      }
      const todoUpdateStatus = await Todo.findByIdAndUpdate(todoId, {
        $set: {
          isDeleted: true,
        },
      });

      if (todoUpdateStatus) {
        return sendSuccess(
          res,
          1,
          200,
          "Todo has been deleted successfully",
          {}
        );
      } else {
        return sendError(res, 0, 400, "Sorry, the todo can not be deleted.");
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

// export const getTodoByDate = asyncHandler(
//   async (
//     req: express.Request<{}, {}, { todoDate: Date }>,
//     res: express.Response
//   ): Promise<express.Response> => {
//     try {
//       const todoDate = req.body.todoDate;
//       const user = req.user?.userId;
//       const userDetail = await User.findById(user);
//       const startOfDay = new Date(todoDate);
//       startOfDay.setHours(0, 0, 0, 0);
//       const endOfDay = new Date(todoDate);
//       endOfDay.setHours(23, 59, 59, 999);

//       const matchStage: any = {
//         ...(userDetail?.role === "admin"
//           ? {}
//           : { assignedTo: userDetail?._id }),
//         dueDate: { $gte: startOfDay, $lte: endOfDay },
//         isDeleted: false,
//       };

//       const todoDetail = await Todo.aggregate([
//         {
//           $match: matchStage,
//         },
//       ]);
//       console.log(todoDetail);
//       if (todoDetail.length === 0) {
//         return sendError(res, 0, 400, "Sorry, No todo found");
//       }
//       return sendSuccess(res, 1, 200, "Todo list", todoDetail);
//     } catch (err: any) {
//       console.log(err);
//       return sendError(
//         res,
//         CONSTANT_LIST.STATUS_ERROR,
//         CONSTANT_LIST.INTERNAL_SERVER_ERROR,
//         CONSTANT_LIST.INTERNAL_SERVER_ERROR_MESSAGE
//       );
//     }
//   }
// );
export const getTodoByDate = asyncHandler(
  async (
    req: express.Request<{}, {}, { startDate: Date; endDate: Date }>,
    res: express.Response
  ): Promise<express.Response> => {
    try {
      const startDate = req.body.startDate;
      const endDate = req.body.endDate;
      console.log(startDate, endDate);
      const user = req.user?.userId;
      const userDetail = await User.findById(user);

      const matchStage: any = {
        ...(userDetail?.role === "admin"
          ? {}
          : { assignedTo: userDetail?._id }),
        dueDate: { $gte: new Date(startDate), $lte: new Date(endDate) },
        isDeleted: false,
      };

      const todoDetail = await Todo.aggregate([
        {
          $match: matchStage,
        },
      ]);
      console.log(todoDetail);
      if (todoDetail.length === 0) {
        return sendError(res, 0, 400, "Sorry, No todo found");
      }
      return sendSuccess(res, 1, 200, "Todo list", todoDetail);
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
