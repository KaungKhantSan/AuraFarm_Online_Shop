import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  useCurrentProfileMutation,
  useCurrentUserQuery,
} from "@/store/slices/userApi";
import { useRef, useState, type ChangeEvent } from "react";
import { toast } from "@/components/ui/toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import EmailUpdate from "@/components/profile/EmailUpdate";
import NameUpdate from "@/components/profile/NameUpdate";
import PasswordUpdate from "@/components/profile/PasswordUpdate";
import ForgotPassword from "@/components/profile/ForgotPassword";
import Loader from "@/components/Loader";

function Profile() {
  const { isLoading: isGetting, data: user, refetch } = useCurrentUserQuery();
  const [currentUserProfileMutation, { isLoading }] =
    useCurrentProfileMutation();
  const [avatar, setAvatar] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const imageOnChangeHandler = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatar(reader.result);
      }
    };

    reader.readAsDataURL(file);
  };

  const profileUploadHandler = async () => {
    if (!avatar) {
      toast.add({
        type: "warning",
        description: "Choose a profile picture first.",
      });
      return;
    }

    try {
      await currentUserProfileMutation({ image_url: avatar }).unwrap();
      setAvatar(null);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
      refetch();
      toast.add({
        type: "success",
        description: "Profile picture updated.",
      });
    } catch (error: any) {
      toast.add({
        type: "error",
        description: error?.data?.message || "Upload failed.",
      });
    }
  };

  if (isGetting) return <Loader label="Loading your profile" />;

  return (
    <section className="mx-auto max-w-3xl space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Profile picture</CardTitle>
          <CardDescription>
            Choose an image, then upload it to save your changes.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Avatar className="size-20">
              <AvatarImage
                src={avatar ?? user?.avatar?.[0]?.url ?? ""}
                alt=""
              />
              <AvatarFallback className="text-xl">
                {user?.username?.slice(0, 2).toUpperCase() ?? "?"}
              </AvatarFallback>
            </Avatar>
            <Input
              type="file"
              accept="image/*"
              aria-label="Choose profile picture"
              ref={inputRef}
              onChange={imageOnChangeHandler}
              className="max-w-64"
            />
          </div>
          <Button
            onClick={profileUploadHandler}
            disabled={isLoading || !avatar}
            className="sm:w-auto"
          >
            {isLoading ? "Uploading…" : "Upload picture"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Email</CardTitle>
          <CardDescription>Update your email address.</CardDescription>
        </CardHeader>
        <CardContent>
          <EmailUpdate email={user?.email ?? ""} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Username</CardTitle>
          <CardDescription>Update your display name.</CardDescription>
        </CardHeader>
        <CardContent>
          <NameUpdate username={user?.username ?? ""} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Password</CardTitle>
          <CardDescription>
            Change your password, or send a reset link to your email.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <PasswordUpdate />
          <ForgotPassword email={user?.email ?? ""} />
        </CardContent>
      </Card>
    </section>
  );
}

export default Profile;
