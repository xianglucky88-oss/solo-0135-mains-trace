# 工频去嗡

转录编辑者在 WAV 的时间窗口跟踪电源基频及其整数谐波，按每声道拟合后抵消稳定嗡声并导出 PCM。

## 运行

需要 Linux 上的 Node.js 22 或更高版本。前端使用浏览器原生 HTML、CSS、JavaScript 和 Canvas，服务端使用 Node.js 标准库。安装好运行时即可执行下列命令。

```sh
npm run build
npm start
```

在浏览器打开 `http://127.0.0.1:4135`。服务默认绑定回环地址，开发时可通过 `HOST` 和 `PORT` 环境变量调整。

## 操作

打开 PCM 16 位 WAV，选 50 或 60 Hz 和抵消力度。需要保留的内容可通过 JSON 设置保护区间，单位为秒。

产物包括对照试听、窗级工频曲线、分声道移除量、修复 WAV 与 JSON 证据。

支持 8–48 kHz、单/双声道、约 0.33–8 秒录音，最多 8 次谐波。

- `GET /api/mains-trace/sample` 返回可直接编辑和重算的示例 JSON。
- `POST /api/mains-trace/evaluate` 接收 `Content-Type: application/json` 的版本 1 输入，返回领域报告。
- 请求正文最大 4 MiB。格式错误返回 400，业务输入不合法返回 422，超过正文大小返回 413。

## 修复交付检查

更新修复参数后点击「检查导出的 PCM」。每个可测工频投影要求至少 3 dB 衰减，保护帧逐样本检查，新增满幅或证据不足有独立判定。

`POST /api/mains-trace/audit` 接收 与 `/evaluate` 相同的修复参数，返回 `status`、逐声道样本完整性和逐窗投影，不包含 WAV 数据。

## 去嗡交付预算

填写 2 至 7 档抵消力度和可编辑段的最大 RMS 改动，筛选可交付 WAV。

`POST /api/mains-trace/plan` 接收 `{ audio, strengths, maxEditRms }`。档位共享工频拟合，每档回读最终量化 PCM，逐声道检查保护样本、新增削波和最差 3 dB 证据，选择满足预算的最低力度。保护区、量化完整性、频线证据、工频衰减或改动预算不合格时扣留该档，所有候选均失败时不生成可下载交付。

## 验证

```sh
npm run build
npm run verify
npm run verify:http
npm run verify:depth
```

构建命令校验源码语法并加载服务，工作流命令验证内置示例和输入边界，HTTP 检查从本地服务验证页面、资源、样例、计算和错误响应。独立测试套件延后。详见 [项目规格](PROJECT_SPEC.md)。
