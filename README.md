# 少主云寄售 - 虚拟物品寄售交易平台

## 项目结构

```
shaozhu/
├── server.js          # Node.js/Express 后端服务器
├── package.json       # 依赖配置
├── data/              # 数据存储目录（用户数据，自动生成）
│   └── users.json
└── public/            # 前端静态文件
    ├── index.html     # 主页面
    ├── style.css      # 样式
    └── app.js         # 前端逻辑
```

## 启动方式

### 方式一：Node.js 后端（推荐）

需要已安装 Node.js（建议 v14+）。

```bash
# 1. 安装依赖
npm install

# 2. 启动服务器
npm start

# 3. 浏览器打开
# http://localhost:3000
```

后端提供商家注册/登录 API（/api/register、/api/login、/api/logout、/api/user），
用户数据存储在 data/users.json，密码使用 bcrypt 加密。

### 方式二：纯静态前端

直接用浏览器打开 `public/index.html` 即可使用。
此模式下数据存储在浏览器 localStorage 中，无需安装任何环境。

## 部署前配置

1. **修改 session 密钥**：编辑 `server.js`，将 `secret` 改为随机字符串
2. **客服联系方式**：编辑 `public/index.html`，搜索"客服QQ暂未设置"等占位文字，替换为实际联系方式
3. **端口修改**：设置环境变量 `PORT`，或直接修改 server.js 中的 PORT

## 技术栈

- 前端：原生 HTML/CSS/JavaScript，localStorage 本地存储
- 后端：Node.js + Express + express-session + bcryptjs
- 数据：JSON 文件存储（无需数据库）
