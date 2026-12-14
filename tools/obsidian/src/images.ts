// Photos from the phone: turned upright, shrunk, and saved again as JPEG.
// Drawing to a canvas and exporting keeps only the pixels, so EXIF (GPS, phone model) never reaches the repo.
// JPEG, PNG, WebP, AVIF, BMP and GIF (first frame) decode natively. HEIC/HEIF and TIFF
// can't on Android, so a decoder is loaded only when such a file is picked.
import { Rect, rectToPixels } from "./focuscrop";

export interface Processed {
  data: ArrayBuffer;
  width: number;
  height: number;
  /** A small preview for the modal. */
  thumb: string;
}

const EXT = /\.(jpe?g|png|webp|avif|bmp|gif|heic|heif|tiff?)$/i;

/** A photo file, by mime or by extension (Android often reports no mime for HEIC). */
export function isPhotoFile(f: File): boolean {
  return f.type.startsWith("image/") || EXT.test(f.name);
}

function kind(f: File): string {
  const ext = /\.([a-z0-9]+)$/i.exec(f.name)?.[1].toLowerCase();
  if (ext === "heic" || ext === "heif" || /image\/hei[cf]/.test(f.type)) return "heic";
  if (ext === "tif" || ext === "tiff" || f.type === "image/tiff") return "tiff";
  return ext ?? f.type.replace("image/", "");
}

async function load(blobIn: Blob, name: string): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(blobIn);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    // <img> applies the EXIF rotation itself (image-orientation: from-image is the default).
    await img.decode();
    return img;
  } catch {
    throw new Error(`Can't open ${name} — this phone can't decode that format. Try sharing it as JPEG.`);
  } finally {
    // The image is decoded; the URL can go once drawing is done, so revoke later.
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
  }
}

interface Source { src: CanvasImageSource; w: number; h: number }

/** HEIC/HEIF → JPEG blob, decoder fetched only now (it is most of the plugin's size). */
async function fromHeic(file: File): Promise<Source> {
  const { default: heic2any } = await import("heic2any");
  const out = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.92 });
  const img = await load(Array.isArray(out) ? out[0] : out, file.name);
  return { src: img, w: img.naturalWidth, h: img.naturalHeight };
}

/** TIFF → canvas of the first page, decoder fetched only now. */
async function fromTiff(file: File): Promise<Source> {
  const UTIF = (await import("utif")).default;
  const buf = await file.arrayBuffer();
  const ifds = UTIF.decode(buf);
  if (!ifds.length) throw new Error(`Can't open ${file.name} — no picture inside the TIFF.`);
  UTIF.decodeImage(buf, ifds[0]);
  const rgba = UTIF.toRGBA8(ifds[0]);
  const canvas = document.createElement("canvas");
  canvas.width = ifds[0].width;
  canvas.height = ifds[0].height;
  canvas.getContext("2d")!.putImageData(new ImageData(new Uint8ClampedArray(rgba), canvas.width, canvas.height), 0, 0);
  return { src: canvas, w: canvas.width, h: canvas.height };
}

function draw(s: Source, max: number): HTMLCanvasElement {
  const scale = Math.min(1, max / Math.max(s.w, s.h));
  const w = Math.round(s.w * scale), h = Math.round(s.h * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff"; // a PNG with transparency would turn black in a JPEG
  ctx.fillRect(0, 0, w, h);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(s.src, 0, 0, w, h);
  return canvas;
}

const blob = (c: HTMLCanvasElement, type: string, q: number) =>
  new Promise<Blob>((ok, fail) => c.toBlob(b => (b ? ok(b) : fail(new Error("The phone couldn't encode the photo."))), type, q));

export async function processPhoto(file: File, max: number, quality: number, onConvert?: (msg: string) => void): Promise<Processed> {
  const k = kind(file);
  let source: Source;
  try {
    if (k === "heic" || k === "tiff") {
      onConvert?.(`Converting ${file.name} (${k.toUpperCase()}) to JPEG — this can take a few seconds…`);
      source = k === "heic" ? await fromHeic(file) : await fromTiff(file);
    } else {
      const img = await load(file, file.name);
      source = { src: img, w: img.naturalWidth, h: img.naturalHeight };
    }
  } catch (e) {
    if (e instanceof Error && e.message.startsWith("Can't open")) throw e;
    throw new Error(`Can't convert ${file.name} (${k.toUpperCase() || "unknown format"}). Try sharing it as JPEG.`);
  }
  const canvas = draw(source, max);
  const out = await blob(canvas, "image/jpeg", quality);
  const small = draw(source, 240);
  return { data: await out.arrayBuffer(), width: canvas.width, height: canvas.height, thumb: small.toDataURL("image/jpeg", 0.7) };
}

/**
 * The cropped part of a photo as a new JPEG (quality 0.92), at the photo's own
 * resolution. The caller writes it under a new name; the original is untouched.
 */
export async function cropPhoto(source: ArrayBuffer, rect: Rect, name: string): Promise<Processed> {
  const img = await load(new Blob([source]), name);
  const { sx, sy, sw, sh } = rectToPixels(rect, img.naturalWidth, img.naturalHeight);
  const canvas = document.createElement("canvas");
  canvas.width = sw;
  canvas.height = sh;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, sw, sh);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
  const out = await blob(canvas, "image/jpeg", 0.92);
  const small = draw({ src: canvas, w: sw, h: sh }, 240);
  return { data: await out.arrayBuffer(), width: sw, height: sh, thumb: small.toDataURL("image/jpeg", 0.7) };
}

/** Opens the phone's or computer's file picker. */
export function pickFiles(multiple = true): Promise<File[]> {
  return new Promise(resolve => {
    const input = document.createElement("input");
    input.type = "file";
    // Extensions too: Android may give HEIC/TIFF files no mime type, and image/* would hide them.
    input.accept = "image/*,.heic,.heif,.avif,.tif,.tiff,.bmp,.gif,.webp,.png,.jpg,.jpeg";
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
