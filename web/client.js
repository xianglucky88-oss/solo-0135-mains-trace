const base = '/api/mains-trace';

async function read(path, options) {
  const response = await fetch(`${base}/${path}`, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? '请求失败。');
  return data;
}

export const loadSample = () => read('sample');
function post(path, input, signal) {
  return read(path, {
    method: 'POST', signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input),
  });
}

export const calculate = input => post('evaluate', input);
export const runExperiment = (input, signal) => post('audit', input, signal);
export const requestDepth = (input, signal) => post('plan', input, signal);
