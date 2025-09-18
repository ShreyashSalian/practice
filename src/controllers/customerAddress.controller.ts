import express from "express";
import { asyncHandler, sendError, sendSuccess } from "../utils/function";
import { CONSTANT_LIST } from "../contants/global.contants";
import { CustomAddressBody } from "../helpers/customerAddress.helper";
import { CustomerAddress } from "../models/customAddress.model";

export const addCustomerAddress = asyncHandler(
  async (
    req: express.Request<{}, {}, CustomAddressBody>,
    res: express.Response
  ): Promise<express.Response> => {
    try {
      const {
        addressLine1,
        addressLine2,
        landMark,
        specialInstruction,
        city,
        state,
        postalCode,
        country,
        addressType,
      } = req.body;
      const addressCreation = await CustomerAddress.create({
        user: req.user?.userId,
        addressLine1,
        addressLine2,
        landMark,
        specialInstruction,
        city,
        state,
        postalCode,
        country,
        addressType,
      });
      if (addressCreation) {
        return sendSuccess(
          res,
          CONSTANT_LIST.STATUS_SUCCESS,
          CONSTANT_LIST.STATUS_CODE_OK,
          "The custom address has been saved.",
          addressCreation
        );
      } else {
        return sendError(
          res,
          CONSTANT_LIST.STATUS_ERROR,
          CONSTANT_LIST.BAD_REQUEST,
          "Sorry, the address can not be saved."
        );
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

export const updateAddress = asyncHandler(
  async (
    req: express.Request<{}, {}, CustomAddressBody>,
    res: express.Response
  ): Promise<express.Response> => {
    try {
      const {
        addressLine1,
        addressLine2,
        landMark,
        specialInstruction,
        city,
        state,
        postalCode,
        country,
        addressType,
      } = req.body;
      const updateAddressDetail = await CustomerAddress.findOneAndUpdate(
        { user: req.user?.userId },
        {
          $set: {
            addressLine1,
            addressLine2,
            landMark,
            specialInstruction,
            city,
            state,
            postalCode,
            country,
            addressType,
          },
        },
        {
          new: true,
        }
      );
      if (updateAddressDetail) {
        return sendSuccess(
          res,
          CONSTANT_LIST.STATUS_SUCCESS,
          CONSTANT_LIST.STATUS_CODE_OK,
          "The address has been updated.",
          updateAddressDetail
        );
      } else {
        return sendError(
          res,
          CONSTANT_LIST.STATUS_ERROR,
          CONSTANT_LIST.BAD_REQUEST,
          "Sorry, the address can not be updated."
        );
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

export const getCustomerAddress = asyncHandler(
  async (
    req: express.Request,
    res: express.Response
  ): Promise<express.Response> => {
    try {
      const customAddress = await CustomerAddress.findOne({
        user: req.user?.userId,
      });
      if (customAddress) {
        return sendSuccess(
          res,
          CONSTANT_LIST.STATUS_SUCCESS,
          CONSTANT_LIST.STATUS_CODE_OK,
          "The custom address",
          customAddress
        );
      } else {
        return sendError(
          res,
          CONSTANT_LIST.STATUS_ERROR,
          CONSTANT_LIST.BAD_REQUEST,
          "Sorry, no address found."
        );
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
