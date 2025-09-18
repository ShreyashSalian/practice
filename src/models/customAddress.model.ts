import mongoose, { Types, Document, Schema } from "mongoose";

interface CustomerAddressDocument extends Document {
  _id: string;
  user: Types.ObjectId;
  addressLine1: string;
  addressLine2?: string;
  landMark?: string;
  specialInstruction?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  addressTypes: String;
  createdAt: Date;
  updatedAt: Date;
}

enum ADDRESS_TYPE {
  HOME = "home",
  OFFICE = "office",
}

const customerAddressSchema = new Schema<CustomerAddressDocument>(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    addressLine1: {
      type: String,
    },
    addressLine2: {
      type: String,
    },
    specialInstruction: {
      type: String,
    },
    city: {
      type: String,
    },
    state: {
      type: String,
    },
    postalCode: {
      type: String,
    },
    addressTypes: {
      type: String,
      enum: Object.values(ADDRESS_TYPE),
      default: ADDRESS_TYPE.HOME,
    },
  },
  {
    timestamps: true,
  }
);

export const CustomerAddress = mongoose.model<CustomerAddressDocument>(
  "CustomAddress",
  customerAddressSchema
);
