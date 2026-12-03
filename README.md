# ZELPETO website

最新可编辑网站源码，包含宠物录音按钮和配套垫子的首页、详情、询价和 WhatsApp 入口。纯 HTML/CSS/JavaScript，无需构建。

## 在另一台电脑继续工作

1. 安装 Git 和 Node.js（LTS）。
2. 克隆：`git clone https://github.com/niuqifan/zelpeto-website.git`
3. 打开克隆的文件夹，在终端运行：`node preview.cjs`
4. 浏览器访问 http://127.0.0.1:4175

直接编辑根目录的 HTML、CSS、JS 文件，图片在 assets/ 中。不要将旧项目生成脚本覆盖到这些文件上。

修改后提交并推送：

```sh
git add .
git commit -m "Update website"
git push
```

换电脑开始工作前先 `git pull`，避免两台电脑版本不同。

## 当前状态

首页询价可打开 WhatsApp 或邮件草稿，由买家核对并发送。产品图为示意，录音时长、尺寸和起订量需按型号确认。旧目录地址会跳转到新版对应区块。

GitHub Pages: https://niuqifan.github.io/zelpeto-website/
