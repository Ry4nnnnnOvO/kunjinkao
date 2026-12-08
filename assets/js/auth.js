/* 登录 / 注册页逻辑：纯前端示例，不发送任何请求 */
(function () {
  var KEY = 'bdtb_user';

  function $(id) { return document.getElementById(id); }
  function setTip(id, msg) { var el = $(id); if (el) { el.textContent = msg || ''; } }
  function showErr(msg) {
    var el = $('auth-err');
    if (!el) { return; }
    el.textContent = msg || '';
    el.hidden = !msg;
  }
  // 只写入 sessionStorage：下一次打开页面即视为退出
  function save(user) {
    try { sessionStorage.setItem(KEY, JSON.stringify(user)); } catch (e) {}
  }
  function load() {
    try { return JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) { return null; }
  }

  /* ---------- 登录 ---------- */
  var loginForm = $('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var account = $('account').value.trim();
      var password = $('password').value;
      setTip('tip-account', ''); setTip('tip-password', '');
      var bad = false;
      if (!account) { setTip('tip-account', '请输入账号'); bad = true; }
      if (bad) { return; }

      // 特殊账号：神秘人，任意密码直接登录
      if (account === '神秘人') {
        save({ username: '神秘人', special: true, loginAt: Date.now() });
        showErr('');
        var sbtn = loginForm.querySelector('.auth-btn');
        sbtn.disabled = true;
        sbtn.textContent = '登录中…';
        setTimeout(function () { window.location.href = 'index.html'; }, 600);
        return;
      }

      if (!password) { setTip('tip-password', '请输入密码'); return; }
      if (password.length < 6) { setTip('tip-password', '密码至少 6 位'); return; }
      var stored = load();
      if (stored && stored.username !== account) {
        setTip('tip-account', '该账号尚未注册，请先去注册');
        return;
      }
      save({ username: account, loginAt: Date.now() });
      showErr('');
      var btn = loginForm.querySelector('.auth-submit');
      btn.disabled = true;
      btn.textContent = '登录中…';
      setTimeout(function () { window.location.href = 'index.html'; }, 600);
    });
  }

  /* ---------- 注册 ---------- */
  var regForm = $('register-form');
  if (regForm) {
    var capText = '';
    var capBox = $('cap-img');
    function makeCap() {
      var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      capText = '';
      for (var i = 0; i < 4; i++) { capText += chars.charAt(Math.floor(Math.random() * chars.length)); }
      capBox.textContent = capText;
    }
    makeCap();
    capBox.addEventListener('click', makeCap);

    regForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var username = $('username').value.trim();
      var email = $('email').value.trim();
      var pwd = $('password').value;
      var pwd2 = $('password2').value;
      var cap = $('captcha').value.trim().toUpperCase();
      ['tip-username', 'tip-email', 'tip-password', 'tip-password2', 'tip-captcha'].forEach(function (k) { setTip(k, ''); });
      var bad = false;
      if (!/^[\w\u4e00-\u9fa5]{3,16}$/.test(username)) { setTip('tip-username', '用户名需 3-16 位中文、字母或数字'); bad = true; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setTip('tip-email', '邮箱格式不正确'); bad = true; }
      if (pwd.length < 6) { setTip('tip-password', '密码至少 6 位'); bad = true; }
      if (pwd2 !== pwd) { setTip('tip-password2', '两次输入的密码不一致'); bad = true; }
      if (cap !== capText) { setTip('tip-captcha', '验证码错误'); bad = true; }
      if (!$('agree').checked) { showErr('请先同意用户协议'); return; }
      if (bad) { return; }
      showErr('');
      save({ username: username, email: email, regAt: Date.now() });
      var btn = regForm.querySelector('.auth-submit');
      btn.disabled = true;
      btn.textContent = '注册成功，正在跳转…';
      setTimeout(function () { window.location.href = 'index.html'; }, 900);
    });
  }
})();
