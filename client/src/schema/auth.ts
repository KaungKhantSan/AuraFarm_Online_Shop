import { z } from "zod";

const password = (label = "Password") =>
  z
    .string()
    .min(8, { message: `${label} must be at least 8 characters.` })
    .max(72, { message: `${label} must be 72 characters or fewer.` });

export const LoginSchema = z.object({
  email: z.string().email({ message: "Enter a valid email address." }),
  // Login must accept older accounts whose passwords predate the 8-character
  // rule, so only require that something was typed.
  password: z.string().min(1, { message: "Enter your password." }),
});

export const RegisterSchema = z.object({
  username: z
    .string()
    .min(5, { message: "Username must be at least 5 characters." })
    .max(15, { message: "Username must be 15 characters or fewer." }),
  email: z.string().email({ message: "Enter a valid email address." }),
  password: password(),
});

export const ForgotPasswordSchema = z
  .object({
    newPassword: password("New password"),
    confirmPassword: z.string().min(1, { message: "Confirm your password." }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const ForgotPasswordLoginSchema = z.object({
  email: z.string().email({ message: "Enter a valid email address." }),
});
