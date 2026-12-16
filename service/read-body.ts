/** The decoded body, or `null` when it is larger than `limit` bytes or is not JSON. */
export async function readBody(request: Request, limit: number): Promise<unknown> {
  const reader = request.body?.getReader();
  if (reader === undefined) return null;

  const chunks: Uint8Array[] = [];
  let size = 0;
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    size += part.value.byteLength;
    if (size > limit) {
      await reader.cancel();

      return null;
    }
    chunks.push(part.value);
  }

  try {
    return JSON.parse(await new Blob(chunks as BlobPart[]).text());
  } catch {
    return null;
  }
}
