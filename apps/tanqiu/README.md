# 弹珠破阵 · 一起玩

2.0.0 霓虹夜城。起手三球，预览反弹路线，收集 +1 圈。普通球每次碰墙攒一格，满六格可选择一轮超频（每击 +2、相邻四格各受 1 点溅射，期间暂停充能）。拉线瞄准弹射数字砖块，每 5 回合触发肉鸽三选一强化！支持经典无尽冲分 + 每日全服同种子挑战 + Web Audio 合成音律反馈。

## 本地预览

从仓库根目录运行 `python3 -m http.server 8765`，访问 `http://127.0.0.1:8765/apps/tanqiu/`。没有 SDK 时，最佳成绩只保存在浏览器中。

## 打包上传

```bash
cd apps/tanqiu
zip tanqiu-2.0.0.zip manifest.json index.html app.js style.css image.jpeg
```

网址标识建议：`marble-break` / `brick-volley`（勿用 `tanqiu`，易撞保留名；`reed-lake` 是别人的）。
ZIP 校验与 slug 无关，slug 在上传页单独填写。
