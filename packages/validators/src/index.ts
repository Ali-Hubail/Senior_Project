import { object, string, z } from "zod";
const kfupmEmailRegex = /^[A-Za-z0-9._%+-]+@kfupm\.edu\.sa$/;
const nameRegex = /^[a-zA-Z ]*$/;

const getPasswordSchema = (type: "password" | "confirmPassword") =>
  string({ required_error: `${type} is required` })
    .min(8, `${type} must be at least 8 characters`)
    .max(32, `${type} can not exceed 32 characters`);

const getEmailSchema = () =>
  string({ required_error: "Email is required" })
    .min(1, "Email is required")
    .email("Invalid email")
    .refine(
      (val) => kfupmEmailRegex.test(val),
      (val) => ({ message: `Only accepts KFUPM students` }),
    );

const getNameSchema = () =>
  string({ required_error: "Name is required" })
    .min(1, "Name is required")
    .max(50, "Name must be less than 50 characters")
    .refine(
      (val) => nameRegex.test(val),
      (val) => ({ message: `Only accepts characters` }),
    );

export const signUpSchema = object({
  name: getNameSchema(),
  email: getEmailSchema(),
  password: getPasswordSchema("password"),
  //  confirmPassword: getPasswordSchema("confirmPassword"),
  //}).refine((data) => data.password === data.confirmPassword, {
  //  message: "Passwords don't match",
  //  path: ["confirmPassword"],
});

export const signInSchema = object({
  email: getEmailSchema(),
  password: getPasswordSchema("password"),
});

export const chirpSchema = object({
  chirp: string()
    .min(1, "Chirp must be at least 1 character")
    .max(140, "Chirp must be at most 140 characters")
    .trim(),
});
export const profileSchema = object({
  name: string({ required_error: "Name is required" })
    .min(1, "Name is required")
    .regex(nameRegex, "Name must contain only letters and spaces"),
  bio: string({ required_error: "Bio is required" }).min(1, "Bio is required"),
  major: string({ required_error: "Major is required" }).min(
    1,
    "Major is required",
  ),
  image: z.preprocess(
    (val) => (val === "" ? undefined : val),
    z.string().url("Invalid URL").optional(),
  ),
});
