import { Link } from "react-router";
import { ImageOff } from "lucide-react";
import RatingConverter from "../../common/RatingConverter";

interface productCardProps {
  id: string;
  name: string;
  price: number;
  image?: string;
  rating_count: number;
}

function ProductCard({
  name,
  price,
  image,
  rating_count,
  id,
}: productCardProps) {
  return (
    <Link
      to={`/product/${id}`}
      className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <div className="aspect-square overflow-hidden rounded-xl border border-border bg-muted">
        {image ? (
          <img
            src={image}
            alt={name}
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="grid size-full place-items-center text-muted-foreground">
            <ImageOff className="size-8" aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="mt-3 space-y-1">
        <p className="line-clamp-2 text-sm font-medium leading-snug">{name}</p>
        <RatingConverter rating_count={rating_count} />
        <p className="text-base font-semibold">${price.toFixed(2)}</p>
      </div>
    </Link>
  );
}

export default ProductCard;
