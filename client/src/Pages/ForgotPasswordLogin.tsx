import type z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import { ForgotPasswordLoginSchema } from "../schema/auth";
import { Link, useNavigate } from "react-router";

import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useForgotPasswordMutation } from "@/store/slices/userApi";
import { toast } from "@/components/ui/toast";
import { useSelector } from "react-redux";
import { useEffect } from "react";
import type { RootState } from "@/store";
import { AuthShell } from "@/components/auth/AuthShell";

type formInputs = z.infer<typeof ForgotPasswordLoginSchema>;

function ForgotPasswordLogin() {
  const [forgotPasswordMutation, { isLoading }] = useForgotPasswordMutation();
  const form = useForm<z.infer<typeof ForgotPasswordLoginSchema>>({
    resolver: zodResolver(ForgotPasswordLoginSchema),
    defaultValues: {
      email: "",
    },
  });
  const navigate = useNavigate();
  const userInfo = useSelector((state: RootState) => state.auth.userInfo);

  const submit: SubmitHandler<formInputs> = async (data) => {
    try {
      await forgotPasswordMutation(data).unwrap();
      form.reset();
      toast.add({
        type: "success",
        description: "If that account exists, a reset email is on its way.",
      });
    } catch (error: any) {
      toast.add({
        type: "error",
        description:
          error?.data?.message ?? "Could not send the reset email.",
      });
    }
  };

  useEffect(() => {
    if (userInfo) {
      navigate("/");
    }
  }, [navigate, userInfo]);

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your email and we'll send you a reset link"
      footer={
        <Link
          to="/login"
          className="font-medium text-foreground underline underline-offset-4"
        >
          Back to sign in
        </Link>
      }
    >
      <form onSubmit={form.handleSubmit(submit)} noValidate>
        <FieldGroup>
          <Controller
            name="email"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  {...field}
                  id="email"
                  type="email"
                  autoComplete="email"
                  aria-invalid={fieldState.invalid}
                  placeholder="you@example.com"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          <Button type="submit" disabled={isLoading} className="h-10 w-full">
            {isLoading ? "Sending…" : "Send reset link"}
          </Button>
        </FieldGroup>
      </form>
    </AuthShell>
  );
}

export default ForgotPasswordLogin;
