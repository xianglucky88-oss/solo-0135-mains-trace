import { get } from './dom.js';
import { runExperiment } from './client.js';

export function experiment(workspace, { inputs = [], payload, render, clear }) {
  const button = get('experiment');
  const note = get('experiment-note');
  let current;
  const reset = () => {
    current?.abort();
    current = undefined;
    button.disabled = !workspace.source();
    note.textContent = '';
    clear();
  };
  get('input').addEventListener('workspace-change', reset);
  get('input').addEventListener('workspace-ready', reset);
  for (const id of inputs) get(id).addEventListener('input', reset);
  button.onclick = async () => {
    const source = workspace.source();
    if (!source) return;
    current?.abort();
    const job = new AbortController();
    current = job;
    clear();
    button.disabled = true;
    note.textContent = '计算中…';
    try {
      const data = await payload(source);
      if (job.signal.aborted) return;
      const result = await runExperiment(data, job.signal);
      if (!job.signal.aborted) note.textContent = render(result, source);
    } catch (error) {
      if (!job.signal.aborted) note.textContent = error.message;
    } finally {
      if (current === job) button.disabled = false;
    }
  };
  reset();
}
