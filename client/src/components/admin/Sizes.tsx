import { Button } from "@/components/ui/button";

interface SizeProps {
  sizes: string[];
  onChange: (sizes: string[]) => void;
}

function Sizes({ sizes, onChange }: SizeProps) {
  const availableSizes = ["s", "m", "l", "xl", "xxl"];

  const toggleSizes = (selectedSize: string) => {
    if (sizes.includes(selectedSize)) {
      onChange(sizes.filter((size) => size !== selectedSize));
    } else {
      onChange([...sizes, selectedSize]);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      {availableSizes.map((size) => {
        const selected = sizes.includes(size);
        return (
          <Button
            type="button"
            key={size}
            onClick={() => toggleSizes(size)}
            aria-pressed={selected}
            variant={selected ? "default" : "outline"}
          >
            {size.toUpperCase()}
          </Button>
        );
      })}
    </div>
  );
}

export default Sizes;
