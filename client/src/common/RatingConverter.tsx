import { Star } from "lucide-react";

interface ratingConverterProps {
  rating_count: number;
}

const RatingConverter = ({ rating_count }: ratingConverterProps) => {
  // Clamp to a 0–5 star range so odd API values can never break the row.
  const filled = Math.min(5, Math.max(0, Math.round(rating_count || 0)));

  return (
    <div
      className="flex items-center gap-1"
      role="img"
      aria-label={`${filled} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          aria-hidden="true"
          className={
            index < filled
              ? "size-4 fill-yellow-400 text-yellow-400"
              : "size-4 text-muted-foreground/40"
          }
        />
      ))}
    </div>
  );
};

export default RatingConverter;
