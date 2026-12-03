import Loader from "@/components/Loader";
import { clearCart } from "@/store/slices/cart";
import { useCreateSessionQuery } from "@/store/slices/orderApi";
import { CircleCheck } from "lucide-react";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, useSearchParams } from "react-router";

function OrderSuccesspage() {
  const [searchParam] = useSearchParams();
  const sessionId = searchParam.get("session_id");
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { data, isLoading, isError } = useCreateSessionQuery(sessionId!);
  useEffect(() => {
    if (!sessionId || isError) {
      navigate("/");
    } else {
      dispatch(clearCart());
    }
  }, [sessionId, isError]);

  if(isLoading){
    <Loader/>
  }

  return (
    <div className="max-w-xl mx-auto">
      <div className="flex items-center justify-center">
        <CircleCheck className="w-28 h-28 text-green-400" />
      </div>
      <div className="text-center">
        <h2 className="text-3xl font-bold">Thank for your purchase</h2>
        <p className="text-muted-foreground mt-4">
          Your order has been confirmed.
        </p>
      </div>
      <div>
        <h2 className="text-xl font-bold mb-4">Order Summary</h2>
        <div>
          {data?.items.map((product) => (
            <div className="flex items-center justify-between border-b-2 border-b-muted-foreground/20 py-4 ">
              <div>{product.name}</div>
              <div>${product.price}</div>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between py-4">
          <h1 className="font-bold">Total</h1>
          <div className="text-lg font-bold">${data?.bill}</div>
        </div>
      </div>
    </div>
  );
}

export default OrderSuccesspage;
