# Kunjinkao_web

百渡贴吧（2008 版）样式复刻 · 纯静态站点，可直接部署到 GitHub Pages。

- **页面文字**：全部替换为 `示例1` … `示例N`，按 DOM 顺序（从左到右、从上到下）连续编号，每个页面从 `示例1` 重新开始。
- **配色**：从参考截图逐像素采样后写入 CSS 变量。
- **logo**：高度 48px；旁边「贴吧」字样 18px。

## 采样得到的配色

| 用途 | 色值 | 说明 |
| --- | --- | --- |
| 蓝色导航条 | `#020ad7` | 采样 rgb(2,10,215) |
| 表头 / 隔行灰带 / 侧栏标题 | `#ededef` | 采样 rgb(237,237,239) |
| 边框 | `#d8d8da` | 采样 rgb(216,216,218) |
| 列表标题链接 | `#333399` | 采样文字核心色 rgb(88,85,136) |
| 普通链接 | `#3333cc` | 面包屑、侧栏 |
| 详情页标题条 | `#e9edf9` | 采样 rgb(233,237,249) |
| 楼层左栏 | `#f6f7fb` | 采样 rgb(246,247,251) |

全部变量都在 style.css 顶部的 `:root` 中，改一处即可全局换色。

## 目录结构

```
Kunjinkao_web/
├── index.html                 吧首页（帖子列表）
├── threads/t01.html … t15.html 15 个帖子详情二级页
├── assets/css/style.css       全部样式（含窄屏适配）
├── assets/js/site.js          搜索拦截 + 发表回复（本页追加楼层）
├── assets/img/baidu-logo.jpg  百度 logo（用户提供）
├── .nojekyll                  关闭 Jekyll
└── README.md
```

## 结构对应关系

- 列表页每条标题都是链接，指向自己的详情页：threads/t01.html … t15.html
- 详情页楼层：左侧用户名栏 + 右侧正文，右下角「楼层 / 时间 / 回复」
- 底部「发表回复」提交后只在本页追加一个楼层，不访问任何后端

## 本地预览

直接双击 index.html（普通浏览器可正常加载本地 CSS）；个别沙箱预览器会拦截 file:// 子资源，这时用静态服务器：

```bash
cd D:/111111src/Kunjinkao_web
python -m http.server 8080
# 浏览器打开 http://127.0.0.1:8080
```

## 部署到 GitHub Pages

```bash
cd D:/111111src/Kunjinkao_web
git init
git add .
git commit -m "baidu tieba style demo pages"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
```

Settings → Pages：Source 选 **Deploy from a branch**，Branch 选 main，目录选 **/ (root)**。
访问 https://<你的用户名>.github.io/<仓库名>/ 。全部链接为相对路径，子目录部署同样可用。
