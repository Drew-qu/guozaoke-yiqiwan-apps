# guozaoke-yiqiwan

过早客「一起玩」小应用源码合集。每个子目录是一个可独立打包上传的静态应用（`manifest.json` + `index.html` + …）。

## 应用列表

| 目录 | 名称 | 说明 |
|------|------|------|
| `apps/fangdai` | 房贷精算师 | 房贷与提前还贷对比 |
| `apps/luobo` | 萝卜守卫战 | 2.0.0 · 波次预报、快捷造塔与冰火连锁 |
| `apps/tanqiu` | 弹珠破阵 | 2.0.0 · 棱镜双层砖阵、反弹充能与超频连射 |
| `apps/youche` | 买车养车账本 | 燃油/混动/插混/增程/纯电持有成本对比 |
| `apps/zhexian` | 折线 | 4.0.0 · 限序星图、障碍折线、欧拉描边与填格 |
| `apps/canglan` | 沧澜突围 | 2.0.0 · 三维海面、擦弹蓄能与潮涌 |
| `apps/tank` | 抛物线乐园 | 3.0.0 · 穿环连抛、五章 50 关与联机对战 |
| `apps/luosi` | 疯狂打螺丝 | 2.0.0 · 金边顶板连拆、下一盒预告与物理摆动 |
| `apps/gzk-farm` | 一亩三分地 | 2.0.0 · 四季订单、异种邻作加速、云同步与周榜 |
| `apps/wuhan-rich` | 江城大富翁 | 2.0.0 · 地标棋盘、街区联营、片区折扣与租金 |
| `apps/seaside-shop` | 江城小卖部 | 2.0.0 · 七天经营、三时套餐与连单加价 |
| `apps/set-cards` | 找规律卡牌 | 2.0.0 · 版画牌桌、属性目标与三连印 |
| `apps/stillwater-tank` | 静水微缸 | 2.0.0 · 分区造景、育床孵化与异色收集 |
| `apps/firework-art` | 花火绘 | 2.0.0 · 四笔花火谱、三幕烟花祭与江景明信片 |
| `apps/mossmere-town` | 后山镇物语 | 2.0.0 · 四季议事、村落营建与十年镇志 |
| `apps/moyu-office` | 摸鱼办公室 | 2.0.0 · 复古工位、巡查预警与主动收手 |

## 独立站

[一起玩](https://qudulab.top/) 收录 14 款游戏和 2 款工具。首页文件放在 `site/`，每个应用的地址对应 `apps/` 下的目录名，例如 `/tank/`。在仓库根目录运行以下命令可用 Python 3 构建并预览整站。

```bash
preview=$(mktemp -d)
python3 tools/build_site.py "$preview/public"
python3 -m http.server 8786 --bind 127.0.0.1 --directory "$preview/public"
```

打开 [本地游戏馆](http://127.0.0.1:8786/)。构建需要一个尚不存在的输出目录。部署时仅发布该目录，将站点挂在域名根路径，保留各应用子目录。新增应用时，在 `site/hall.js` 添加入口，并在 `tools/build_site.py` 的 `EXTRA` 中列出额外的运行资源。

独立站使用同一浏览器、同一域名的本地存档。构建只在发布副本中移除平台 SDK、接入返回首页的导航，并隐藏需要平台服务的联机入口。过早客的账号、排行榜、联机和云存档仍需在原平台使用。原始上传包的构建方式不变。

## 本地试玩 14 款游戏

本地交付目录 `apps/_preview/` 包含[游戏馆](http://127.0.0.1:8786/_preview/)、14 个独立上传包和校验结果。macOS 上可双击其中的 `启动试玩.command`。该目录由 Git 忽略。

也可在仓库根目录启动静态服务，然后访问 [后山镇物语](http://127.0.0.1:8786/mossmere-town/) 或替换为表中其他游戏的目录名。未接入平台时使用本地存档，真实榜单、联机和云同步需在平台验证。

```bash
python3 -m http.server 8786 --bind 127.0.0.1 --directory apps
```

## 平台模拟预览

需 [一起玩 developer-kit](https://www.guozaoke.com/static/apps/docs/developer-kit.zip) 的 `tools/preview.py`：

```bash
python3 /path/to/developer-kit/tools/preview.py apps/youche --port 8801
# http://127.0.0.1:8801/?theme=light
```

## 打包上传

平台不接受 `.md` / 多余 zip。只打源文件：

```bash
cd apps/youche
zip /tmp/youche-1.0.0.zip index.html style.css app.js manifest.json image.jpg
python3 /path/to/developer-kit/tools/check_package.py /tmp/youche-1.0.0.zip
```

上传到 [开发者中心](https://www.guozaoke.com/apps/developer)。`description` 1–160 字；网页「应用介绍」勿只留空格。

## 规范

- Manifest：见官方 [manifest.schema.json](https://www.guozaoke.com/static/apps/docs/manifest.schema.json)
- 指南：[AI-DEVELOPMENT.md](https://www.guozaoke.com/static/apps/docs/AI-DEVELOPMENT.md)
