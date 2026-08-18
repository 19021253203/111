/* ============================================================
 * 少主云寄售 - 前端交互逻辑
 * 数据存储：localStorage（纯前端，无需后端即可运行）
 * 后续对接后端时，把以下函数中的 localStorage 操作替换为 API 请求即可
 * ============================================================ */

// ==================== 总控账号 ====================
const ADMIN_ACCOUNT = {
    username: 'admin',
    password: '20101013'
};

// ==================== 数据存储工具 ====================
const DB = {
    get(key, def) {
        try {
            const v = localStorage.getItem('sz_' + key);
            return v ? JSON.parse(v) : def;
        } catch (e) {
            return def;
        }
    },
    set(key, val) {
        localStorage.setItem('sz_' + key, JSON.stringify(val));
    },
    del(key) {
        localStorage.removeItem('sz_' + key);
    }
};

// ==================== 平台资讯数据（可自行修改） ====================
const NEWS_DATA = {
    notice: [
        { title: '6月份到7月份的违规用户封禁店铺名单', date: '07-25', icon: '🛡️' },
        { title: '5.31平台违禁商户清退日志', date: '05-31', icon: '📊' }
    ],
    news: [
        { title: '少主云寄售平台正式上线公告', date: '08-01', icon: '📢' },
        { title: '平台系统升级维护通知', date: '07-20', icon: '🔧' }
    ],
    settle: [
        { title: '7月份结算周期调整说明', date: '07-01', icon: '💰' },
        { title: '关于提现手续费调整的通知', date: '06-15', icon: '💳' }
    ]
};

// ==================== 模拟订单数据（后续对接后端替换） ====================
function getMockOrders() {
    return DB.get('orders', [
        {
            orderNo: 'SZ20260819001',
            contact: '123456789',
            goods: '示例商品-100元卡密',
            amount: '100.00',
            status: 'done',
            time: '2026-08-19 10:30',
            cardKey: 'XXXX-XXXX-XXXX-XXXX'
        },
        {
            orderNo: 'SZ20260818002',
            contact: 'test@qq.com',
            goods: '示例商品-50元充值',
            amount: '50.00',
            status: 'pending',
            time: '2026-08-18 15:20',
            cardKey: ''
        }
    ]);
}

// ==================== 页面路由 ====================
function goPage(name) {
    document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
    const target = document.getElementById('page-' + name);
    if (target) {
        target.style.display = 'block';
        window.scrollTo(0, 0);
    }
    if (name === 'home') {
        updateHomeLoginStatus();
        renderNews('notice');
    }
    if (name === 'admin') {
        renderAdminPanel();
    }
}

// ==================== 首页登录状态 ====================
function updateHomeLoginStatus() {
    const user = DB.get('currentUser', null);
    const el = document.getElementById('home-login-text');
    const adminEntry = document.getElementById('admin-entry');
    if (el) {
        if (user) {
            el.textContent = user.isAdmin ? '👑总控中心' : user.username;
        } else {
            el.textContent = '登录/注册';
        }
    }
    // 总控入口：只有总控登录后才显示
    if (adminEntry) {
        adminEntry.style.display = (user && user.isAdmin) ? 'flex' : 'none';
    }
}

// 首页右上角点击：总控进后台，普通用户进登录页
function onHomeLoginClick() {
    const user = DB.get('currentUser', null);
    if (user && user.isAdmin) {
        goPage('admin');
    } else {
        goPage('login');
    }
}

// ==================== 平台资讯渲染 ====================
function renderNews(tab) {
    const list = document.getElementById('news-list');
    if (!list) return;
    const data = NEWS_DATA[tab] || [];
    list.innerHTML = data.map(item => `
        <div class="news-item">
            <div class="news-item-left">
                <div class="news-item-title">${item.title}</div>
                <div class="news-item-date">${item.date}</div>
            </div>
            <div class="news-item-thumb">
                <span class="thumb-label">notice</span>
                <span class="thumb-title">平台公告</span>
                <span class="thumb-icon">${item.icon}</span>
                <span class="thumb-toggle"></span>
            </div>
        </div>
    `).join('');
}

function switchNewsTab(tab) {
    document.querySelectorAll('.news-tab').forEach(t => t.classList.remove('active'));
    document.querySelector(`.news-tab[data-tab="${tab}"]`).classList.add('active');
    renderNews(tab);
}

// ==================== 平台公告弹窗 ====================
function closeNotice() {
    document.getElementById('modal-notice').classList.remove('show');
    DB.set('noticeRead', true);
}

function showNotice() {
    document.getElementById('modal-notice').classList.add('show');
}

// ==================== 登录 / 注册系统 ====================
function switchLoginTab(tab) {
    document.getElementById('tab-login').classList.toggle('active', tab === 'login');
    document.getElementById('tab-register').classList.toggle('active', tab === 'register');
    document.getElementById('form-login').style.display = tab === 'login' ? 'block' : 'none';
    document.getElementById('form-register').style.display = tab === 'register' ? 'block' : 'none';
}

function doLogin() {
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;

    if (!username) return showToast('请输入用户名');
    if (!password) return showToast('请输入密码');

    // 检查总控账号
    if (username === ADMIN_ACCOUNT.username && password === ADMIN_ACCOUNT.password) {
        DB.set('currentUser', { username: 'admin', isAdmin: true });
        showToast('总控登录成功');
        setTimeout(() => goPage('admin'), 800);
        return;
    }

    // 检查普通注册用户
    const users = DB.get('users', []);
    const user = users.find(u => u.username === username && u.password === password);

    if (!user) return showToast('用户名或密码错误');

    DB.set('currentUser', { username: user.username, contact: user.contact || '', isAdmin: false });
    showToast('登录成功');
    setTimeout(() => goPage('home'), 800);
}

function doRegister() {
    const username = document.getElementById('reg-username').value.trim();
    const password = document.getElementById('reg-password').value;
    const password2 = document.getElementById('reg-password2').value;
    const contact = document.getElementById('reg-contact').value.trim();

    if (!username) return showToast('请设置用户名');
    if (username.length < 3) return showToast('用户名至少3个字符');
    if (!password) return showToast('请设置密码');
    if (password.length < 6) return showToast('密码至少6位');
    if (password !== password2) return showToast('两次密码不一致');

    const users = DB.get('users', []);
    if (users.find(u => u.username === username)) {
        return showToast('该用户名已被注册');
    }

    users.push({ username, password, contact, regTime: new Date().toLocaleString() });
    DB.set('users', users);
    DB.set('currentUser', { username, contact, isAdmin: false });
    showToast('注册成功');
    setTimeout(() => goPage('home'), 800);
}

function logout() {
    DB.del('currentUser');
    showToast('已退出登录');
    updateHomeLoginStatus();
    goPage('home');
}

// ==================== 订单查询 ====================
function queryOrder() {
    const keyword = document.getElementById('order-search-input').value.trim();
    const resultEl = document.getElementById('order-result');

    if (!keyword) return showToast('请输入预留联系方式或订单号');

    const orders = getMockOrders();
    const found = orders.filter(o =>
        o.orderNo.includes(keyword) || o.contact.includes(keyword)
    );

    if (found.length === 0) {
        resultEl.style.display = 'block';
        resultEl.innerHTML = `
            <div class="order-result-card" style="text-align:center;">
                <p style="color:#999;">未查询到相关订单</p>
                <p style="font-size:13px;color:#bbb;margin-top:8px;">请确认输入信息是否正确，或联系平台客服</p>
            </div>`;
        return;
    }

    resultEl.style.display = 'block';
    resultEl.innerHTML = found.map(o => `
        <div class="order-result-card">
            <h4>订单号：${o.orderNo}
                <span class="order-status ${o.status === 'done' ? 'status-done' : 'status-pending'}">
                    ${o.status === 'done' ? '已完成' : '处理中'}
                </span>
            </h4>
            <p>商品：${o.goods}</p>
            <p>金额：￥${o.amount}</p>
            <p>时间：${o.time}</p>
            <p>联系方式：${o.contact}</p>
            ${o.cardKey ? `<p style="color:#4caf50;font-weight:600;">卡密：${o.cardKey}</p>` : '<p style="color:#e6a23c;">卡密发放中，请稍候...</p>'}
        </div>
    `).join('');
}

// ==================== 常见问题展开/收起 ====================
function toggleFaq(el) {
    el.classList.toggle('open');
}

// ==================== 意见反馈提交 ====================
function submitFeedback() {
    const name = document.getElementById('fb-name').value.trim();
    const contact = document.getElementById('fb-contact').value.trim();
    const content = document.getElementById('fb-content').value.trim();

    if (!content) return showToast('请输入反馈内容');

    const feedbacks = DB.get('feedbacks', []);
    feedbacks.push({ name, contact, content, time: new Date().toLocaleString() });
    DB.set('feedbacks', feedbacks);

    document.getElementById('fb-name').value = '';
    document.getElementById('fb-contact').value = '';
    document.getElementById('fb-content').value = '';
    showToast('反馈已提交，感谢您的建议');
}

// ==================== 开店申请 ====================
function applyShop() {
    const shopName = document.getElementById('shop-name').value.trim();
    const owner = document.getElementById('shop-owner').value.trim();
    const contact = document.getElementById('shop-contact').value.trim();

    if (!shopName) return showToast('请输入店铺名称');
    if (!owner) return showToast('请输入店主用户名');
    if (!contact) return showToast('请输入联系方式');

    const user = DB.get('currentUser', null);
    const applications = DB.get('shopApplications', []);
    applications.push({
        shopName, owner, contact,
        applicant: user ? user.username : '未登录',
        time: new Date().toLocaleString(),
        status: 'pending'
    });
    DB.set('shopApplications', applications);

    document.getElementById('shop-name').value = '';
    document.getElementById('shop-owner').value = '';
    document.getElementById('shop-contact').value = '';
    showToast('申请已提交，请联系客服审核');
}

// ==================== 总控后台 ====================
function renderAdminPanel() {
    const user = DB.get('currentUser', null);
    if (!user || !user.isAdmin) {
        showToast('请先使用总控账号登录');
        goPage('login');
        return;
    }

    const users = DB.get('users', []);
    const orders = getMockOrders();
    const feedbacks = DB.get('feedbacks', []);
    const applications = DB.get('shopApplications', []);

    const totalAmount = orders.reduce((sum, o) => sum + parseFloat(o.amount || 0), 0);
    const doneCount = orders.filter(o => o.status === 'done').length;

    document.getElementById('admin-stats').innerHTML = `
        <div class="stat-card">
            <div class="stat-num">${users.length}</div>
            <div class="stat-label">注册用户</div>
        </div>
        <div class="stat-card">
            <div class="stat-num">${orders.length}</div>
            <div class="stat-label">订单总数</div>
        </div>
        <div class="stat-card">
            <div class="stat-num">￥${totalAmount.toFixed(2)}</div>
            <div class="stat-label">交易总额</div>
        </div>
        <div class="stat-card">
            <div class="stat-num">${applications.length}</div>
            <div class="stat-label">开店申请</div>
        </div>
    `;

    // 用户列表
    document.getElementById('admin-users').innerHTML = users.length === 0
        ? '<p class="empty-tip">暂无注册用户</p>'
        : users.map(u => `
            <div class="admin-list-item">
                <div>
                    <strong>${u.username}</strong>
                    <div class="ali-desc">联系方式：${u.contact || '未填写'}</div>
                    <div class="ali-desc">注册时间：${u.regTime || '未知'}</div>
                </div>
                <button class="btn-danger-sm" onclick="deleteUser('${u.username}')">删除</button>
            </div>
        `).join('');

    // 订单列表
    document.getElementById('admin-orders').innerHTML = orders.length === 0
        ? '<p class="empty-tip">暂无订单</p>'
        : orders.map(o => `
            <div class="admin-list-item">
                <div>
                    <strong>${o.orderNo}</strong>
                    <div class="ali-desc">${o.goods} ￥${o.amount}</div>
                    <div class="ali-desc">${o.time} · ${o.contact}</div>
                </div>
                <span class="order-status ${o.status === 'done' ? 'status-done' : 'status-pending'}">
                    ${o.status === 'done' ? '已完成' : '处理中'}
                </span>
            </div>
        `).join('');

    // 开店申请
    document.getElementById('admin-shops').innerHTML = applications.length === 0
        ? '<p class="empty-tip">暂无开店申请</p>'
        : applications.map((a, i) => `
            <div class="admin-list-item">
                <div>
                    <strong>${a.shopName}</strong>
                    <div class="ali-desc">店主：${a.owner} · 联系：${a.contact}</div>
                    <div class="ali-desc">申请时间：${a.time}</div>
                </div>
                <div>
                    <button class="btn-ok-sm" onclick="approveShop(${i})">通过</button>
                    <button class="btn-danger-sm" onclick="rejectShop(${i})">拒绝</button>
                </div>
            </div>
        `).join('');

    // 反馈列表
    document.getElementById('admin-feedbacks').innerHTML = feedbacks.length === 0
        ? '<p class="empty-tip">暂无反馈</p>'
        : feedbacks.map(f => `
            <div class="admin-list-item">
                <div>
                    <strong>${f.name || '匿名'}</strong>
                    <div class="ali-desc">${f.content}</div>
                    <div class="ali-desc">${f.contact || '无联系方式'} · ${f.time}</div>
                </div>
            </div>
        `).join('');
}

function deleteUser(username) {
    if (!confirm('确定删除用户 ' + username + ' 吗？')) return;
    let users = DB.get('users', []);
    users = users.filter(u => u.username !== username);
    DB.set('users', users);
    showToast('已删除');
    renderAdminPanel();
}

function approveShop(index) {
    const apps = DB.get('shopApplications', []);
    if (apps[index]) {
        apps[index].status = 'approved';
        DB.set('shopApplications', apps);
        showToast('已通过开店申请');
        renderAdminPanel();
    }
}

function rejectShop(index) {
    const apps = DB.get('shopApplications', []);
    if (apps[index]) {
        apps[index].status = 'rejected';
        DB.set('shopApplications', apps);
        showToast('已拒绝');
        renderAdminPanel();
    }
}

// 后台Tab切换
function switchAdminTab(tab) {
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    document.querySelector(`.admin-tab[data-atab="${tab}"]`).classList.add('active');
    document.querySelectorAll('.admin-tab-content').forEach(c => c.style.display = 'none');
    document.getElementById('admin-tab-' + tab).style.display = 'block';
}

// ==================== Toast 提示 ====================
let toastTimer = null;
function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
}

// ==================== 初始化 ====================
document.addEventListener('DOMContentLoaded', function () {
    renderNews('notice');
    updateHomeLoginStatus();
    setTimeout(showNotice, 500);
});
