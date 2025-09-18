import { checkSchema } from "express-validator";
import { trimInput } from "../utils/function";

export const TodoValidation = () => {
  return checkSchema({
    title: {
      notEmpty: {
        errorMessage: "Please enter the title",
      },
      customSanitizer: {
        options: trimInput,
      },
    },
    description: {
      notEmpty: {
        errorMessage: "Please enter the description for the todo.",
      },
    },
    status: {
      notEmpty: {
        errorMessage: "Please select the status for the todo.",
      },
    },
    priority: {
      notEmpty: {
        errorMessage: "Please select the priority for the todo.",
      },
    },
    assignedTo: {
      notEmpty: {
        errorMessage: "Please enter the user to whom to assign the todo.",
      },
    },
    dueDate: {
      notEmpty: {
        errorMessage: "Please enter the duedate for todo",
      },
      custom: {
        options: (value) => {
          const inputDate = new Date(value);
          const now = new Date();
          inputDate.setHours(0, 0, 0, 0);
          now.setHours(0, 0, 0, 0);
          if (inputDate < now) {
            throw new Error("Due date can not be in past.");
          }
          return true;
        },
      },
    },
  });
};
