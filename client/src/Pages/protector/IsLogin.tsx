import type { RootState } from "@/store";
import { removeUserInfo } from "@/store/slices/auth";
import { useCurrentUserQuery } from "@/store/slices/userApi";
import { useEffect, type ReactNode } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";
import Loader from "@/components/Loader";

function IsLogin({ children }: { children: ReactNode }) {
  const userInfo = useSelector((state: RootState) => state.auth.userInfo);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isError, isLoading } = useCurrentUserQuery(undefined, {
    skip: !userInfo,
  });

  useEffect(() => {
    if (!userInfo || isError) {
      dispatch(removeUserInfo());
      if (!userInfo) navigate("/login", { replace: true });
    }
  }, [userInfo, isError, dispatch, navigate]);

  if (!userInfo) return null;
  if (isError) return null;
  if (isLoading) return <Loader label="Checking your session" />;

  return <>{children}</>;
}

export default IsLogin;
