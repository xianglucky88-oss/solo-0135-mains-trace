import { calculate, loadSample } from './client.js';
import { downloadReport } from './download.js';
import { editor } from './editor.js';
import { get } from './dom.js';
import { bindProduct, show } from './view.js';

export function workspace() {
  const input = editor(get('input'));
  let source;
  const invalidate = () => get('input').dispatchEvent(new Event('workspace-change'));
  const status = get('status');
  let report;
  let revision = 0;
  get('input').addEventListener('input', () => {
    revision++;
    source = undefined;
    status.textContent = '';
    invalidate();
  });
  async function run(action) {
    const current = ++revision;
    source = undefined;
    invalidate();
    status.textContent = '计算中…';
    try {
      const [next, model] = await action();
      if (current !== revision) return;
      show(next, model);
      source = model;
      get('input').dispatchEvent(new Event('workspace-ready'));
      report = next;
      get('download').disabled = false;
      status.textContent = '已更新。';
    } catch (error) {
      if (current === revision) status.textContent = error.message;
    }
  }
  async function compute(source) { return [await calculate(source), source]; }
  const evaluate = () => run(() => compute(input.read()));
  const demo = () => run(async () => {
    const started = revision;
    const model = await loadSample();
    if (started === revision) input.replace(model);
    return compute(model);
  });
  get('evaluate').addEventListener('click', evaluate);
  get('sample').addEventListener('click', demo);
  get('download').addEventListener('click', () => { if (report) downloadReport(report); });
  bindProduct({ input, evaluate, report: () => report, status });
  return { load: demo, source: () => source, apply: async model => { input.replace(model); await evaluate(); } };
}
