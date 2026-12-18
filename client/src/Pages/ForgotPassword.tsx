import { useNavigate, useParams } from "react-router";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ForgotPasswordSchema } from "@/schema/auth";
import type z from "zod";
import { toast } from "@/components/ui/toast";
import {
  useLogoutMutation,
  useResetForgotPasswordMutation,
} from "@/store/slices/userApi";
import { useDispatch } from "react-redux";
import { removeUserInfo } from "@/store/slices/auth";
import { AuthShell } from "@/components/auth/AuthShell";

type formInput = z.infer<typeof ForgotPasswordSchema>;

function ForgotPassword() {
  const [resetForgotPasswordMutation, { isLoading }] =
    useResetForgotPasswordMutation();
  const [logoutMutation] = useLogoutMutation();
  const dispatch = useDispatch();
  const form = useForm<z.infer<typeof ForgotPasswordSchema>>({
    resolver: zodResolver(ForgotPasswordSchema),
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });

  const params = useParams();
  const navigate = useNavigate();

  const submit: SubmitHandler<formInput> = async (data) => {
    try {
      const res = await resetForgotPasswordMutation({
        token: params.id!,
        newPassword: data.newPassword,
      }).unwrap();
      await logoutMutation({});
      dispatch(removeUserInfo());
      form.reset();
      toast.add({
        type: "success",
        description: res.message,
      });
      navigate("/login");
    } catch (error: any) {
      toast.add({
        type: "error",
        description:
          error?.data?.message ??
          "This reset link is invalid or has expired.",
      });
    }
  };

  return (
    <AuthShell
      title="Choose a new password"
      subtitle="Your reset link is valid for 10 minutes"
    >
      <form onSubmit={form.handleSubmit(submit)} noValidate>
        <FieldGroup>
          <Controller
            name="newPassword"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="newPassword">New password</FieldLabel>
                <Input
                  {...field}
                  id="newPassword"
                  aria-invalid={fieldState.invalid}
                  placeholder="••••••••"
                  type="password"
                  autoComplete="new-password"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          <Controller
            name="confirmPassword"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="confirmPassword">
                  Confirm password
                </FieldLabel>
                <Input
                  {...field}
                  id="confirmPassword"
                  aria-invalid={fieldState.invalid}
                  placeholder="••••••••"
                  type="password"
                  autoComplete="new-password"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          <Button type="submit" disabled={isLoading} className="h-10 w-full">
            {isLoading ? "Updating…" : "Change password"}
          </Button>
        </FieldGroup>
      </form>
    </AuthShell>
  );
}

export default ForgotPassword;
