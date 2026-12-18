import { Link } from "react-router";
import { CircleX } from "lucide-react";
import { Button } from "@/components/ui/button";

function CancelPage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-4 py-16 text-center">
      <span className="grid size-20 place-items-center rounded-full bg-destructive/10 text-destructive">
        <CircleX className="size-12" aria-hidden="true" />
      </span>
      <h1 className="text-2xl font-semibold tracking-tight">
        Checkout cancelled
      </h1>
      <p className="text-sm text-muted-foreground">
        No payment was taken and your cart is still saved. You can pick up
        where you left off whenever you're ready.
      </p>
      <div className="flex gap-2">
        <Button render={<Link to="/product/filter" />}>
          Continue shopping
        </Button>
        <Button variant="outline" render={<Link to="/" />}>
          Go home
        </Button>
      </div>
    </div>
  );
}

export default CancelPage;
