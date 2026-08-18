/**
 * ============================================
 *  少主云寄售 - 后端服务器
 * ============================================
 *  功能：
 *    1. 商家注册 / 登录 / 登出 / 会话管理
 *    2. 静态文件服务（前端页面）
 *
 *  启动方式：
 *    npm install
 *    npm start
 *    浏览器打开 http://localhost:3000
 *
 *  联系方式、支付地址等配置在 public/js/config.js 中自行修改
 * ============================================
 */

const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- 数据文件 ----------
const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// 确保data目录和用户文件存在
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(USERS_FILE)) fs.writeFileSync(USERS_FILE, '[]', 'utf-8');

function readUsers() {
    try {
        return JSON.parse(fs.readFileSync(USERS_FILE, 'utf-8'));
    } catch (e) {
        return [];
    }
}

function writeUsers(users) {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');
}

// ---------- 中间件 ----------
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: 'shaozhu_yunjishou_secret_key_change_me',  // 部署时请修改此密钥
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 7 * 24 * 60 * 60 * 1000 }  // 7天
}));
app.use(express.static(path.join(__dirname, 'public')));

// ---------- API：注册 ----------
app.post('/api/register', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.json({ success: false, message: '用户名和密码不能为空' });
    }
    if (username.length < 3 || username.length > 20) {
        return res.json({ success: false, message: '用户名长度需3-20个字符' });
    }
    if (password.length < 6) {
        return res.json({ success: false, message: '密码长度不能少于6位' });
    }

    const users = readUsers();

    if (users.find(u => u.username === username)) {
        return res.json({ success: false, message: '该用户名已被注册' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
        id: Date.now(),
        username: username,
        password: hashedPassword,
        created_at: new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })
    };
    users.push(newUser);
    writeUsers(users);

    // 注册成功后自动登录
    req.session.userId = newUser.id;
    req.session.username = newUser.username;

    res.json({ success: true, message: '注册成功', username: newUser.username });
});

// ---------- API：登录 ----------
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.json({ success: false, message: '用户名和密码不能为空' });
    }

    const users = readUsers();
    const user = users.find(u => u.username === username);

    if (!user) {
        return res.json({ success: false, message: '用户名不存在' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
        return res.json({ success: false, message: '密码错误' });
    }

    req.session.userId = user.id;
    req.session.username = user.username;

    res.json({ success: true, message: '登录成功', username: user.username });
});

// ---------- API：登出 ----------
app.post('/api/logout', (req, res) => {
    req.session.destroy(() => {
        res.json({ success: true, message: '已退出登录' });
    });
});

// ---------- API：获取当前登录状态 ----------
app.get('/api/user', (req, res) => {
    if (req.session.userId) {
        res.json({
            logged_in: true,
            username: req.session.username
        });
    } else {
        res.json({ logged_in: false });
    }
});

// ---------- 前端路由（所有非API路径返回首页） ----------
app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
        res.sendFile(path.join(__dirname, 'public', 'index.html'));
    }
});

// ---------- 启动服务器 ----------
app.listen(PORT, () => {
    console.log('========================================');
    console.log('  少主云寄售 服务器已启动');
    console.log(`  本地访问: http://localhost:${PORT}`);
    console.log('========================================');
});
