import type z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import { RegisterSchema } from "../schema/auth";
import { Link, useNavigate } from "react-router";

import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useRegisterMutation } from "@/store/slices/userApi";
import { toast } from "@/components/ui/toast";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "@/store";
import { AuthShell } from "@/components/auth/AuthShell";

type formInputs = z.infer<typeof RegisterSchema>;

function Register() {
  const [registerMutation, { isLoading }] = useRegisterMutation();
  const form = useForm<z.infer<typeof RegisterSchema>>({
    resolver: zodResolver(RegisterSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
    },
  });
  const userInfo = useSelector((state: RootState) => state.auth.userInfo);
  const navigate = useNavigate();

  const submit: SubmitHandler<formInputs> = async (data) => {
    try {
      await registerMutation(data).unwrap();
      form.reset();
      toast.add({
        type: "success",
        description: "Account created. Please sign in.",
      });
      navigate("/login");
    } catch (error: any) {
      toast.add({
        type: "error",
        description:
          error?.data?.message ?? "Registration failed. Please try again.",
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
      title="Create an account"
      subtitle="Join Aura Farming to track orders and save favourites"
      footer={
        <p>
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-foreground underline underline-offset-4"
          >
            Sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={form.handleSubmit(submit)} noValidate>
        <FieldGroup>
          <Controller
            name="username"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="username">Username</FieldLabel>
                <Input
                  {...field}
                  id="username"
                  autoComplete="username"
                  aria-invalid={fieldState.invalid}
                  placeholder="Josh"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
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
          <Controller
            name="password"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <Input
                  {...field}
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  aria-invalid={fieldState.invalid}
                  placeholder="••••••••"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          <Button type="submit" disabled={isLoading} className="h-10 w-full">
            {isLoading ? "Creating account…" : "Create account"}
          </Button>
        </FieldGroup>
      </form>
    </AuthShell>
  );
}

export default Register;
