export function editor(area) {
  return {
    read() {
      try { return JSON.parse(area.value); }
      catch { throw new Error('请检查素材中的 JSON 格式。'); }
    },
    replace(value) {
      area.value = JSON.stringify(value, null, 2);
    },
  };
}
