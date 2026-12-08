import { calculate, loadSample } from './client.js';
import { downloadReport } from './download.js';
import { editor } from './editor.js';
import { get } from './dom.js';
import { bindProduct, show } from './view.js';

const input = editor(get('input'));
const status = get('status');
let report;
let revision = 0;
async function run(action) {
  const current = ++revision;
  status.textContent = '计算中…';
  try {
    const [next, source] = await action();
    if (current !== revision) return;
    show(next, source);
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
await demo();
