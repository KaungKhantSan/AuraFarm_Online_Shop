import { Button } from "@/components/ui/button";
import { ImagePlus, X } from "lucide-react";
import { useRef, type ChangeEvent } from "react";

interface ProductImageUploadProps {
  images: Array<{
    url: string;
    file?: File;
    public_alt?: string;
  }>;
  onChange: (
    images: Array<{ url: string; file?: File; public_alt?: string }>,
  ) => void;
}

function ImageUpload({ images, onChange }: ProductImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);

    const newImages = files.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));

    onChange([...images, ...newImages]);
    // Allow selecting the same file again later.
    event.target.value = "";
  };

  const removeImage = (index: number) => {
    const newImages = [...images];

    if (images[index]?.url?.startsWith("blob:")) {
      URL.revokeObjectURL(images[index].url);
    }

    newImages.splice(index, 1);
    onChange(newImages);
  };

  return (
    <div className="space-y-3">
      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {images.map((image, index) => (
            <div className="group relative" key={image.url || index}>
              <img
                src={image.url}
                alt={`Product image ${index + 1}`}
                className={`h-28 w-full rounded-lg object-cover ${
                  image.file ? "ring-2 ring-blue-400" : ""
                }`}
              />
              <Button
                type="button"
                size="icon-xs"
                variant="destructive"
                onClick={() => removeImage(index)}
                aria-label={`Remove image ${index + 1}`}
                className="absolute right-1 top-1"
              >
                <X aria-hidden="true" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <input
        ref={inputRef}
        id="image-upload"
        type="file"
        multiple
        accept="image/*"
        aria-label="Upload product images"
        className="sr-only"
        onChange={handleImageUpload}
      />
      <Button
        type="button"
        variant="outline"
        onClick={() => inputRef.current?.click()}
      >
        <ImagePlus className="size-4" aria-hidden="true" />
        Add images
      </Button>
    </div>
  );
}

export default ImageUpload;
