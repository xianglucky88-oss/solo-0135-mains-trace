import { requireInput } from '../server/errors.js';
import { sourceAudio } from './evaluate.js';
import { restorationModel } from './processing.js';
import { auditDelivery } from './restoration-audit.js';
import { peakEditRms, qualifyCandidate } from './delivery-budget.js';
import { readWave } from './read-wave.js';
import { writeWave } from './write-wave.js';

export function planRestoration(input) {
  const { strengths, maxEditRms } = input ?? {};
  requireInput(Array.isArray(strengths) && strengths.length >= 2 && strengths.length <= 7 &&
    strengths.every(value => Number.isFinite(value) && value >= 0 && value <= 1), '需要 2 至 7 档 [0,1] 内的抵消力度。');
  requireInput(new Set(strengths).size === strengths.length, '抵消力度不得重复。');
  requireInput(Number.isFinite(maxEditRms) && maxEditRms >= 0 && maxEditRms <= 1, '最大 RMS 改动量须在 [0,1]。');
  const { audio, settings, mask } = sourceAudio(input.audio);
  const { estimates, render } = restorationModel(audio, settings, mask);
  const candidates = [];
  let selected = null;
  let outputWav = null;
  for (const strength of [...strengths].sort((a, b) => a - b)) {
    const output = render(strength);
    const wav = writeWave(output, audio.rate);
    const delivery = readWave(wav);
    const audit = auditDelivery({ audio, delivery, mask, estimates });
    const editRms = peakEditRms(audio, delivery, mask);
    const status = qualifyCandidate(audit, maxEditRms, editRms);
    const values = audit.windows.flatMap(window => window.channels).map(channel => channel.attenuationDb).filter(value => value !== null);
    candidates.push({ strength, status, editRms, tested: values.length, minimumDb: values.length ? Math.min(...values) : null, integrity: audit.integrity });
    if (status === 'qualified' && selected === null) {
      selected = strength;
      outputWav = wav;
    }
  }
  return { version: 1, maxEditRms, status: selected === null ? 'withheld' : 'released', selected, outputWav, candidates };
}
