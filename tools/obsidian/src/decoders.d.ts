// The two photo decoders, loaded only when a HEIC/HEIF or TIFF file is picked.
declare module "heic2any" {
  export default function heic2any(opts: { blob: Blob; toType?: string; quality?: number; multiple?: true }):
    Promise<Blob | Blob[]>;
}

declare module "utif" {
  interface Ifd { width: number; height: number }
  const UTIF: {
    decode(buffer: ArrayBuffer): Ifd[];
    decodeImage(buffer: ArrayBuffer, ifd: Ifd): void;
    toRGBA8(ifd: Ifd): Uint8Array;
  };
  export default UTIF;
}
