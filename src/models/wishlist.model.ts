import mongoose, { Schema, Document, Types } from "mongoose";

interface WishListDocument extends Document {
  _id: string;
  userId: Types.ObjectId;
  productId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const wishlistSchema = new Schema<WishListDocument>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const WishList = mongoose.model<WishListDocument>(
  "WishList",
  wishlistSchema
);
