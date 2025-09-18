import mongoose, { Types, Document, Schema } from "mongoose";

interface CommentDocument extends Document {
  _id: string;
  todoId: Types.ObjectId;
  title: string;
  message: string;
  writtenBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const commentSchema = new Schema<CommentDocument>(
  {
    todoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Todo",
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    writtenBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

export const Comment = mongoose.model<CommentDocument>(
  "Comment",
  commentSchema
);
