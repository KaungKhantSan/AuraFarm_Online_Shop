import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Compass } from "lucide-react";

function NotFound() {
  return (
    <section className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-muted text-muted-foreground">
        <Compass className="size-7" aria-hidden="true" />
      </span>
      <div>
        <p className="text-sm font-medium text-muted-foreground">404</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">
          Page not found
        </h1>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has moved. Let's get you
          back to something good.
        </p>
      </div>
      <div className="flex gap-2">
        <Button render={<Link to="/" />}>Go home</Button>
        <Button variant="outline" render={<Link to="/product/filter" />}>
          Browse products
        </Button>
      </div>
    </section>
  );
}

export default NotFound;
