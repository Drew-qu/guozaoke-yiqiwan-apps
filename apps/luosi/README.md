# 疯狂打螺丝 v2.0.0 · 一起玩

## 2.0.0 · 金边连拆与预告

优先卸下描金边的顶板，额外得到 30、60、90、120、150 分，后续每板仍加 150 分，受难度倍率影响。提前拆掉其他板或砸碎板会中断。下一盒显示补入的颜色。

重绘机械工作台、彩色切面、螺帽和收纳盒。新增金边顶板顺序连拆、下一盒预告，修正暂存计数与窄屏点按。

物理打螺丝拆板消除小游戏！支持单点支点重力摆动、4 种几何亚克力板、金属拧出与合盖打包动画、4 大实用道具（加孔位 / 开新盒 / 砸碎板 / 磁吸）以及无限闯关与每日同种冲榜。

## 本地预览

1. **直接试玩**：双击 `index.html` 即可在浏览器中直接体验（无平台 SDK 时自动降级使用 `localStorage`）。
2. **一起玩工具包预览**：
```bash
python /path/to/developer-kit/tools/preview.py apps/luosi --port 8766
```

复杂难度每日榜的日期简写为 `YYYYMMDD`，符合平台 32 字符限制。其余榜单和存档键保留。

## 打包上传

```bash
cd apps/luosi
# 勿打进 README.md
zip /tmp/luosi-2.0.0.zip manifest.json index.html app.js style.css image.jpeg
python /path/to/developer-kit/tools/check_package.py /tmp/luosi-2.0.0.zip
```

标识建议：`luosi`。

