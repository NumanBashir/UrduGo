export function inspectFile(
  bytes: Uint8Array,
  mime: string,
  kind: string,
  description: string,
) {
  if (!bytes.length || bytes.length > 10 * 1024 * 1024)
    throw Error("Choose a non-empty file up to 10 MB.");
  if (
    !description.trim() ||
    description.length > (kind === "image" ? 500 : 5000)
  )
    throw Error("Add valid image alt text or an audio transcript.");
  const tag = (i: number, n: number) =>
    String.fromCharCode(...bytes.slice(i, i + n));
  const formats: Record<string, [string, boolean]> = {
    "image/jpeg": [
      "jpg",
      bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255,
    ],
    "image/png": ["png", tag(0, 8) === "\x89PNG\r\n\x1a\n"],
    "image/webp": ["webp", tag(0, 4) === "RIFF" && tag(8, 4) === "WEBP"],
    "audio/mpeg": [
      "mp3",
      tag(0, 3) === "ID3" || (bytes[0] === 255 && (bytes[1] & 224) === 224),
    ],
    "audio/wav": ["wav", tag(0, 4) === "RIFF" && tag(8, 4) === "WAVE"],
    "audio/ogg": ["ogg", tag(0, 4) === "OggS"],
  };
  const format = formats[mime];
  if (
    !format?.[1] ||
    !["image", "audio_normal", "audio_slow"].includes(kind) ||
    mime.startsWith("image/") !== (kind === "image")
  )
    throw Error("File type or signature does not match the selected media.");
  return format[0];
}
