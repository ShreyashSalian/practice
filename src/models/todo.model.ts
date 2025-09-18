import mongoose, { Types, Document, Schema } from "mongoose";

interface TodoDocument extends Document {
  _id: string;
  title: string;
  description: string;
  priority: string;
  status: string;
  dueDate: Date;
  assignedTo: Types.ObjectId;
  assignedBy: Types.ObjectId;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

enum TODO_PRIORITY {
  LOW = "low",
  MEDIUM = "medium",
  HIGH = "high",
}

enum TODO_STATUS {
  INPROGESS = "inprogress",
  COMPELTED = "completed",
  PENDING = "pending",
  MISSSED = "missed",
}

const todoSchema = new Schema<TodoDocument>(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    priority: {
      type: String,
      enum: Object.values(TODO_PRIORITY),
      default: TODO_PRIORITY.LOW,
    },
    status: {
      type: String,
      enum: Object.values(TODO_STATUS),
      default: TODO_STATUS.PENDING,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    dueDate: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

export const Todo = mongoose.model<TodoDocument>("Todo", todoSchema);
