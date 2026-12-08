# 工频去嗡项目规格

转录编辑者在 WAV 的时间窗口跟踪电源基频及其整数谐波，按每声道拟合后抵消稳定嗡声并导出 PCM。 同频孤立音符所在窗口可保护；前后追踪不同频率时通过重叠窗减少接缝。

打开 PCM 16 位 WAV，选 50 或 60 Hz 和抵消力度。需要保留的内容可通过 JSON 设置保护区间，单位为秒。 支持 8–48 kHz、单/双声道、约 0.33–8 秒录音，最多 8 次谐波。

## 接口与职责

- `runtime.js` 定义产品 API 路径和端口。`server/` 管理请求边界、静态资源和 JSON 响应。
- `domain/evaluate.js` 组装业务结果，领域模块各自负责状态、信号、几何或图像运算。
- `web/` 管理输入、交互、Canvas 和文件输出。每次计算使用提交时的输入，页面忽略已被新请求替代的旧结果。
- `tools/` 校验构建，并从计算入口和 HTTP 入口运行内置样例。

生产接口为 `GET /api/mains-trace/sample` 和 `POST /api/mains-trace/evaluate`。对照试听、窗级工频曲线、分声道移除量、修复 WAV 与 JSON 证据。

## 修复交付检查

`POST /api/mains-trace/audit` 接收 与 `/evaluate` 相同的修复参数，返回 `status`、逐声道样本完整性和逐窗投影，不包含 WAV 数据。

在同一频率和同一权窗上量测量化后 PCM 的工频残留，并校验保护帧和新增满幅样本。 仅比较总音量会把同频残留算成改善；处理末端的量化可能引入样本问题。

验证命令为 `npm run verify:http`。

## 可观察工作流

| 工作流 | 成功结果 | 可见失败判据 | 校验 ID |
| --- | --- | --- | --- |
| WAV 往返 | 保留采样率、声道数和样本帧数 | 改变帧数会使修复音与原始录音错位 | `pcm` |
| 工频漂移 | 窗级估计从约 49.5 Hz 移到 50.5 Hz | 冻结基频会让后段残留嗡声 | `drift` |
| 分声道拟合 | 两个声道共享追踪频率并独立保存幅相 | 复用左声道模型会改变右声道正确内容 | `stereo` |
| 谐波建模 | 倍频成分按基频的整数倍进入模型 | 单独将每个窄峰当倍频会破坏共同周期 | `harmonics` |
| 非零力度抵消 | 有嗡声片段产生可量测的移除 RMS | 修复强度非零但没有效果会保留污染 | `attenuation` |
| 零力度比对 | 零力度时导出合成样例的 PCM 与原样一致 | 零力度改变波形会破坏旁路对比 | `zero_strength` |
| 全段保护 | 整个保护范围内原样本保留且窗口标为受保护 | 受保护窗口生成抵消分量会破坏录音 | `full_protection` |
| 局部保护 | 保护区量化样本完全相同，区外仍进行处理 | 重叠窗口发生渗漏会修改锁定样本 | `partial_protection` |
| 静音判定 | 静音窗拒绝追踪且移除量为零 | 低能量误锁会虚构嗡声 | `weak_signal` |
| 文件及参数校验 | 坏 WAV 和超范围阶数在计算前被拒绝 | 格式错解导致声道时轴不可用 | `invalid_input` |

各检查可单独运行，例如 `node tools/workflows.js pcm`，也可通过 `npm run verify` 执行全组。HTTP 检查和构建分别运行 `npm run verify:http` 与 `npm run build`。独立测试套件延后。

## 领域锚点

- `domain/read-wave.js` 通过 `readWave` 支撑 pcm、invalid_input。
- `domain/processing.js` 通过 `clean` 支撑 pcm、attenuation、full_protection。
- `domain/write-wave.js` 通过 `writeWave` 支撑 pcm、zero_strength、partial_protection。
- `domain/segments.js` 通过 `segments` 支撑 drift。
- `domain/candidates.js` 通过 `candidates` 支撑 drift、harmonics、weak_signal。
- `domain/confidence.js` 通过 `confidence` 支撑 drift、weak_signal。
- `domain/projection.js` 通过 `project` 支撑 drift、stereo。
- `domain/harmonic-fit.js` 通过 `harmonicFit` 支撑 stereo、harmonics。
- `domain/model.js` 通过 `model` 支撑 stereo、attenuation。
- `domain/oscillator.js` 通过 `oscillator` 支撑 harmonics。
- `domain/overlap.js` 通过 `mixer` 支撑 attenuation、zero_strength、partial_protection。
- `domain/metrics.js` 通过 `metrics` 支撑 attenuation、zero_strength、weak_signal。
- `domain/protection.js` 通过 `protection` 支撑 full_protection、partial_protection。
- `domain/eligible.js` 通过 `eligible` 支撑 full_protection。
- `domain/taper.js` 通过 `taper` 支撑 partial_protection。
- `domain/config.js` 通过 `config` 支撑 invalid_input。
- `domain/riff.js` 通过 `riff` 支撑 invalid_input。

## 去嗡交付预算

填写 2 至 7 档抵消力度和可编辑段的最大 RMS 改动，筛选可交付 WAV。

`POST /api/mains-trace/plan` 接收 `{ audio, strengths, maxEditRms }`。档位共享工频拟合，每档回读最终量化 PCM，逐声道检查保护样本、新增削波和最差 3 dB 证据，选择满足预算的最低力度。保护区、量化完整性、频线证据、工频衰减或改动预算不合格时扣留该档，所有候选均失败时不生成可下载交付。

- `domain/restoration-plan.js` 复用拟合并生成、回读和筛选最终 PCM。
- `domain/delivery-budget.js` 在可编辑帧逐声道计算 RMS 改动并应用验收预算。

- 预算读取实际量化后的 WAV，以改动最大的声道为准。
- 候选按力度排序；预算以下且满足频线阈值和完整性的首个档位可发布。

运行 `npm run verify:depth` 通过 HTTP 检验本节规则和边界。
