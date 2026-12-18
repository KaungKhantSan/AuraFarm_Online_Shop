import type { RootState } from "@/store";
import { useCurrentUserQuery } from "@/store/slices/userApi";
import { useEffect, type ReactNode } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router";
import Loader from "@/components/Loader";

function IsAdmin({ children }: { children: ReactNode }) {
  const userInfo = useSelector((state: RootState) => state.auth.userInfo);
  const navigate = useNavigate();
  const { data: user, isError, isLoading } = useCurrentUserQuery(undefined, {
    skip: !userInfo,
  });

  useEffect(() => {
    if (!userInfo) {
      navigate("/login", { replace: true });
      return;
    }
    if (isLoading) return;
    if (isError || user?.role !== "admin") {
      navigate("/", { replace: true });
    }
  }, [userInfo, navigate, isError, isLoading, user]);

  if (!userInfo) return null;
  if (isLoading) return <Loader label="Checking permissions" />;
  if (isError || user?.role !== "admin") return null;

  return <>{children}</>;
}

export default IsAdmin;
