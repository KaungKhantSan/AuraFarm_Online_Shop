import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X } from "lucide-react";
import { useState } from "react";

interface ColorPickerProps {
  colors: string[];
  onChange: (colors: string[]) => void;
}

function ColorPicker({ colors, onChange }: ColorPickerProps) {
  const [inputColor, setInputColor] = useState("#000000");

  const addColor = () => {
    if (!colors.includes(inputColor)) {
      onChange([...colors, inputColor]);
    }
  };

  const removeColor = (selectedColor: string) => {
    onChange(colors.filter((color) => color !== selectedColor));
  };

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <Input
          type="color"
          value={inputColor}
          onChange={(event) => setInputColor(event.target.value)}
          aria-label="Pick a color"
          className="h-9 w-24"
        />
        <Button type="button" onClick={addColor}>
          Add color
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {colors.map((color) => (
          <div
            key={color}
            className="flex items-center gap-1.5 rounded-md border border-border p-1.5 pr-1"
          >
            <span
              style={{ backgroundColor: color }}
              className="size-6 rounded-full border border-border"
              aria-hidden="true"
            />
            <span className="text-sm">{color}</span>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={() => removeColor(color)}
              aria-label={`Remove color ${color}`}
            >
              <X aria-hidden="true" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ColorPicker;
