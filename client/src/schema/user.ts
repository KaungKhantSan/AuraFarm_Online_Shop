import z from "zod";

export const EmailSchema = z.object({
  email: z.string().email({ message: "Enter a valid email address." }),
});

export const UserNameSchema = z.object({
  username: z
    .string()
    .min(5, { message: "Username must be at least 5 characters." })
    .max(15, { message: "Username must be 15 characters or fewer." }),
});

export const PasswordUpdateSchema = z
  .object({
    oldPassword: z.string().min(1, { message: "Enter your current password." }),
    newPassword: z
      .string()
      .min(8, { message: "New password must be at least 8 characters." })
      .max(72, { message: "New password must be 72 characters or fewer." }),
    confirmPassword: z.string().min(1, { message: "Confirm your new password." }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });
