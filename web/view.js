import { get, rows } from './dom.js';
import { plot } from './plot.js';
import { download } from './download.js';
import { audioFile, attachAudio } from './audio-file.js';

const states = { tracked: '已跟踪', weak: '强度不足', uncertain: '峰值不明确', protected: '受保护' };

export function show(report, source) {
  const { estimates, frames, rate, nominal } = report;
  get('nominal').value = String(nominal);
  get('strength').value = String(source.strength ?? 1);
  attachAudio(get('original'), source.wav);
  attachAudio(get('cleaned'), report.outputWav);
  get('wav-export').disabled = false;
  const count = estimates.filter(window => window.status === 'tracked').length;
  get('summary').textContent = `可跟踪窗口 ${count} / ${estimates.length} · ${rate} Hz · ${report.channels} 声道`;
  const points = estimates.map(window => [window.seconds / (frames / rate), window.status === 'tracked' ? window.hz : null]);
  plot(get('curve'), [{ points, color: '#82efc7' }], { min: nominal - 2, max: nominal + 2, guides: [nominal] });
  rows(get('windows'), estimates.map(w => [w.seconds.toFixed(3), w.hz, `${Math.round(w.coverage * 100)}%`, states[w.status]]));
}

export function bindProduct({ input, evaluate, report, status }) {
  get('apply').onclick = () => {
    try {
      input.replace({ ...input.read(), mains: Number(get('nominal').value), strength: Number(get('strength').value) });
      evaluate();
    } catch (error) { status.textContent = error.message; }
  };
  get('file').onchange = async event => {
    try {
      const file = event.target.files[0];
      if (!file) return;
      input.replace({ version: 1, wav: await audioFile(file), mains: Number(get('nominal').value), strength: Number(get('strength').value) });
      await evaluate();
    } catch (error) { status.textContent = error.message; }
    finally { event.target.value = ''; }
  };
  get('wav-export').onclick = () => {
    const base64 = report()?.outputWav;
    if (!base64) return;
    download(Uint8Array.from(atob(base64), character => character.charCodeAt(0)), 'mains-trace-clean.wav', 'audio/wav');
  };
}
