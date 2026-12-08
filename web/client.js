const base = '/api/mains-trace';

async function read(path, options) {
  const response = await fetch(`${base}/${path}`, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? '请求失败。');
  return data;
}

export const loadSample = () => read('sample');
export function calculate(input) {
  return read('evaluate', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input),
  });
}
