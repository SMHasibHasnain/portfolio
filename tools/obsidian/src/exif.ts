// When a photo was taken, read from its EXIF before the EXIF is thrown away.
// Only JPEG; anything else (or no date) gives null.

export async function takenAt(file: File): Promise<Date | null> {
  if (!/jpe?g$/i.test(file.type) && !/\.jpe?g$/i.test(file.name)) return null;
  try {
    const buf = await file.slice(0, 256 * 1024).arrayBuffer();
    const v = new DataView(buf);
    if (v.getUint16(0) !== 0xffd8) return null;
    let at = 2;
    while (at + 4 < v.byteLength) {
      const marker = v.getUint16(at);
      const size = v.getUint16(at + 2);
      if (marker === 0xffe1 && v.getUint32(at + 4) === 0x45786966) return fromTiff(v, at + 10);
      if ((marker & 0xff00) !== 0xff00) return null;
      at += 2 + size;
    }
  } catch { /* a broken header is not worth an error */ }
  return null;
}

function fromTiff(v: DataView, tiff: number): Date | null {
  const little = v.getUint16(tiff) === 0x4949;
  const u16 = (o: number) => v.getUint16(tiff + o, little);
  const u32 = (o: number) => v.getUint32(tiff + o, little);
  const find = (ifd: number, tag: number): number | null => {
    const n = u16(ifd);
    for (let i = 0; i < n; i++) {
      const e = ifd + 2 + i * 12;
      if (u16(e) === tag) return e;
    }
    return null;
  };
  const ifd0 = u32(4);
  const exifPtr = find(ifd0, 0x8769);
  const read = (entry: number | null) => {
    if (entry === null) return null;
    const count = u32(entry + 4);
    const off = count > 4 ? u32(entry + 8) : entry + 8;
    let s = "";
    for (let i = 0; i < count - 1; i++) s += String.fromCharCode(v.getUint8(tiff + off + i));
    return s;
  };
  const raw = (exifPtr !== null ? read(find(u32(exifPtr + 8), 0x9003)) : null) ?? read(find(ifd0, 0x0132));
  const m = raw && /^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d)/.exec(raw);
  return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) : null;
}
