// Photos from the phone: turned upright, shrunk, and saved again as JPEG.
// Drawing to a canvas and exporting keeps only the pixels, so EXIF (GPS, phone model) never reaches the repo.

export interface Processed {
  data: ArrayBuffer;
  width: number;
  height: number;
  /** A small preview for the modal. */
  thumb: string;
}

async function load(file: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    // <img> applies the EXIF rotation itself (image-orientation: from-image is the default).
    await img.decode();
    return img;
  } catch {
    throw new Error(`Can't open ${file.name}. HEIC photos need to be shared as JPEG (most phones do it on their own).`);
  } finally {
    // The image is decoded; the URL can go once drawing is done, so revoke later.
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
  }
}

function draw(img: HTMLImageElement, max: number): HTMLCanvasElement {
  const w0 = img.naturalWidth, h0 = img.naturalHeight;
  const scale = Math.min(1, max / Math.max(w0, h0));
  const w = Math.round(w0 * scale), h = Math.round(h0 * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff"; // a PNG with transparency would turn black in a JPEG
  ctx.fillRect(0, 0, w, h);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, w, h);
  return canvas;
}

const blob = (c: HTMLCanvasElement, type: string, q: number) =>
  new Promise<Blob>((ok, fail) => c.toBlob(b => (b ? ok(b) : fail(new Error("The phone couldn't encode the photo."))), type, q));

export async function processPhoto(file: File, max: number, quality: number): Promise<Processed> {
  const img = await load(file);
  const canvas = draw(img, max);
  const out = await blob(canvas, "image/jpeg", quality);
  const small = draw(img, 240);
  return { data: await out.arrayBuffer(), width: canvas.width, height: canvas.height, thumb: small.toDataURL("image/jpeg", 0.7) };
}

/** Opens the phone's or computer's file picker. */
export function pickFiles(multiple = true): Promise<File[]> {
  return new Promise(resolve => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.multiple = multiple;
    input.style.display = "none";
    document.body.appendChild(input);
    let done = false;
    const finish = (files: File[]) => {
      if (done) return;
      done = true;
      input.remove();
      resolve(files);
    };
    input.addEventListener("change", () => finish(Array.from(input.files ?? [])));
    input.addEventListener("cancel", () => finish([]));
    input.click();
  });
}

/** An English, kebab-case file name: the site's photo names are like "bamboo-raft-in-the-gorge". */
export function slugify(s: string): string {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** Phone names like IMG_20261114_120145 say nothing; such names are not kept. */
export function goodName(original: string): string {
  const s = slugify(original);
  if (!s || /^(img|image|dsc|pxl|photo|screenshot|whatsapp|signal|mvimg)?[-0-9a-z]*\d{4,}/.test(s) || !/[a-z]{3}/.test(s)) return "";
  return s;
}
