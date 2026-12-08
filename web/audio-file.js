export async function audioFile(file) {
  if (file.size > 2_200_000) throw new Error('录音文件超出 2.2 MB。');
  const bytes = new Uint8Array(await file.arrayBuffer());
  let encoded = '';
  for (let i = 0; i < bytes.length; i += 8192) encoded += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(encoded);
}

export function attachAudio(element, base64) {
  const url = `data:audio/wav;base64,${base64}`;
  if (element.getAttribute('src') !== url) element.src = url;
}
