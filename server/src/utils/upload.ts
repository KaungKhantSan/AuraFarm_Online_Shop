import multer from "multer";

const storage = multer.memoryStorage();

// Keep uploads small and restrict them to real images. Without a limit a
// single request could exhaust server memory.
export const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB per file
    files: 8,
  },
  fileFilter: (_req, file, callback) => {
    if (!file.mimetype.startsWith("image/")) {
      callback(new Error("Only image uploads are allowed."));
      return;
    }
    callback(null, true);
  },
});
