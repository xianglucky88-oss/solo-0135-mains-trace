import { get, rows } from './dom.js';
import { workspace } from './workspace.js';
import { experiment } from './experiment.js';
import { bindPlan } from './restoration-plan-panel.js';

const restoration = workspace();
const evidence = get('experiment-rows');
const states = { qualified: '通过', residual: '仍有超标残留', unverified: '缺少工频证据', integrity: '样本完整性未通过' };
const windows = { weak: '强度不足', uncertain: '峰值不明确', protected: '受保护' };
experiment(restoration, {
  payload: applied => applied,
  clear: () => rows(evidence, []),
  render({ status, integrity, windows: checks }) {
    rows(evidence, checks.flatMap(check => check.channels.length ? check.channels.map(channel => [check.seconds.toFixed(3), channel.channel + 1, check.hz.toFixed(2), channel.attenuationDb?.toFixed(1)]) : [[check.seconds.toFixed(3), '—', '—', windows[check.status]]]));
    const channels = integrity.map(({ channel, protectedFrames, changed, newRailSamples }) => `声道 ${channel + 1}：保护 ${protectedFrames}，变化 ${changed}，新增满幅 ${newRailSamples}`);
    return `${states[status]} · ${channels.join(' · ')}`;
  },
});

bindPlan(restoration);
await restoration.load();
