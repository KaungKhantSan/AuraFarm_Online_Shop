import { useEffect } from "react";
import { useNavigate } from "react-router";

function CancelPage() {
  const navigate = useNavigate();

  useEffect(() => {
    navigate("/");
  }, []);
  return <div>CancelPage</div>;
}

export default CancelPage;
