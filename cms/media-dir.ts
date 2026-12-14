import path from "node:path";

// Yuklangan fayllar papkasi. Odatda loyiha ildizidagi media/; cPanel paketida MEDIA_DIR (absolyut yo‘l) beriladi.
export const mediaDir = (sub: "images" | "files") => (process.env.MEDIA_DIR ? path.join(process.env.MEDIA_DIR, sub) : `media/${sub}`);
