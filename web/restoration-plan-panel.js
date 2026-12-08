import { get, rows } from './dom.js';
import { requestDepth } from './client.js';
import { experiment } from './experiment.js';

import { download } from './download.js';

const labels = { integrity: '样本完整性失败', unverified: '缺工频证据', 'over-budget': '改动超预算', residual: '残留超限', qualified: '通过' };

export function bindPlan(workspace) {
  const table = get('depth-rows');
  const save = get('depth-download');
  let wav;
  save.onclick = () => download(Uint8Array.from(atob(wav), c => c.charCodeAt(0)), 'mains-trace-qualified.wav', 'audio/wav');
  experiment(workspace, {
    request: requestDepth, buttonId: 'depth-run', noteId: 'depth-note', inputs: ['depth-strengths', 'depth-budget'],
    payload(audio) {
      const strengths = get('depth-strengths').value.split(',').map(value => value.trim() ? Number(value) : NaN);
      return { audio, strengths, maxEditRms: get('depth-budget').valueAsNumber };
    },
    clear() { rows(table, []); wav = undefined; save.disabled = true; },
    render(result) {
      rows(table, result.candidates.map(row => [row.strength, labels[row.status], row.editRms.toFixed(5), row.minimumDb?.toFixed(2), row.tested]));
      wav = result.outputWav;
      save.disabled = !wav;
      return wav ? `已选最小合格力度 ${result.selected}。` : '当前档位没有满足验收和改动预算的 WAV。';
    },
  });
}
