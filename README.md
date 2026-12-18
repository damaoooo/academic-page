# 大猫 · Li Zhou

[线上主页](https://about.damaoooo.com/) · [本地预览](http://127.0.0.1:50805/) · [兴趣卡片](http://127.0.0.1:50805/#life)

## 修改内容

| 栏目 | 文件 |
| --- | --- |
| 兴趣标签与卡片 | [interests.yml](_homepage/_data/interests.yml) |
| 封面、简介、邮箱 | [profile.yml](_homepage/_data/profile.yml) |
| 社交链接和按钮 | [links.yml](_homepage/_data/links.yml) |
| 动态 | [news.yml](_homepage/_data/news.yml) |
| 论文与引用下载 | [papers.bib](_bibliography/papers.bib) |
| 论文顺序与简介 | [publications.yml](_homepage/_data/publications.yml) |
| 教育和实习 | [experience.yml](_homepage/_data/experience.yml) |
| 助教和审稿 | [service.yml](_homepage/_data/service.yml) |
| 导航与标题 | [ui.yml](_homepage/_data/ui.yml) |

编辑兴趣卡片时，搜对应的 id，在 en、zh-Hans、zh-Hant 或 ja 下改 text，支持 emoji。tag 同时用作标签和标题，也可以单独指定 title。

新增论文时，在 papers.bib 填入带 DOI 的条目，在 publications.yml 添加相同的引用键 key 和唯一的页面锚点 id。插画放在 [_includes/icons](_homepage/_includes/icons/)，按 id 命名。

## 预览与发布

在仓库根目录使用 Node.js 22.12+。首次安装运行 `npm ci --prefix _homepage`，平时运行 `npm run dev --prefix _homepage` 即可预览，保存后自动刷新。

运行 `npm run build --prefix _homepage` 检查构建。推送到 main 后，[GitHub Actions](.github/workflows/deploy.yml) 自动构建并更新 gh-pages，保留原有子页面。生成的 _site 不用提交。
