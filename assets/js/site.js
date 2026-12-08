/* 静态示例页面脚本：不连接任何后端，仅演示交互 */
document.addEventListener('DOMContentLoaded', function () {
  Array.prototype.forEach.call(document.querySelectorAll('form.search-form'), function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var kw = form.querySelector('input[type="text"]');
      if (!kw || !kw.value.trim()) {
        alert('示例');
        if (kw) { kw.focus(); }
        return;
      }
      var box2 = document.getElementById('search-modal');
      if (box2) {
        box2.hidden = false;
        return;
      }
      alert('示例');
    });
  });

  var searchBox = document.getElementById('search-modal');
  if (searchBox) {
    searchBox.addEventListener('click', function (e) {
      if (e.target.hasAttribute('data-close')) {
        e.preventDefault();
        searchBox.hidden = true;
      }
    });
  }

  var complainLink = document.getElementById('complain-link');
  var complainBox = document.getElementById('complain-modal');
  if (complainLink && complainBox) {
    complainLink.addEventListener('click', function (e) {
      e.preventDefault();
      complainBox.hidden = false;
    });
    complainBox.addEventListener('click', function (e) {
      if (e.target.hasAttribute('data-close')) {
        e.preventDefault();
        complainBox.hidden = true;
      }
    });
  }

  // ===== 右上角登录状态 =====
  // 每次打开/刷新页面都视为退出状态：读取后立即清除本地登录记录
  function currentUser() {
    var u = null;
    try {
      u = JSON.parse(sessionStorage.getItem('bdtb_user') || 'null');
      sessionStorage.removeItem('bdtb_user');
      localStorage.removeItem('bdtb_user');
    } catch (e) { u = null; }
    return u;
  }
  (function () {
    var bar = document.querySelector('.topbar');
    var u = currentUser();
    if (bar && u && u.username) {
      bar.innerHTML = '<a href="javascript:void(0)">' + u.username + '</a>' +
        '<a href="javascript:void(0)" id="logout-link">退出</a>';
      var out = document.getElementById('logout-link');
      if (out) {
        out.addEventListener('click', function () {
          try { sessionStorage.removeItem('bdtb_user'); localStorage.removeItem('bdtb_user'); } catch (e) {}
          window.location.reload();
        });
      }
    }

    // 神秘人登录 → 恐怖配色，并把帖子标题依次替换
    if (u && u.username === '神秘人') {
      document.body.classList.add('mystery');

      var titles = ['你来了？', '你找到方法了？', '你想拯救他们吗？', '你可以吗？', '你可以吗？', '你可以吗？', '名单.txt'];
      document.body.setAttribute('data-mystery', '1');
      var cells = document.querySelectorAll('.tbl .title a');
      for (var i = 0; i < titles.length && i < cells.length; i++) {
        cells[i].textContent = titles[i];
        cells[i].classList.add('mystery-link');
      }

      // 除了「名单.txt」，其余帖子不可进入
      for (var j = 0; j < cells.length; j++) {
        var isFile = cells[j].textContent.indexOf('名单.txt') === 0;
        if (isFile) {
          cells[j].setAttribute('href', 'roster.txt.html');
        }
        if (!isFile) {
          cells[j].removeAttribute('href');
          cells[j].style.cursor = 'default';
          cells[j].addEventListener('click', function (e) { e.preventDefault(); });
        }
      }

      // 删除第 8 行及之后的剩余帖子
      var rowsAll = document.querySelectorAll('.tbl tbody tr');
      for (var k = rowsAll.length - 1; k >= titles.length; k--) {
        rowsAll[k].parentNode.removeChild(rowsAll[k]);
      }

      // 点击/回复/作者/最后回复四列留空
      var rows = document.querySelectorAll('.tbl tbody tr');
      for (var r = 0; r < rows.length; r++) {
        var tds = rows[r].children;
        [0, 1, 3, 4].forEach(function (idx) {
          if (tds[idx]) { tds[idx].textContent = ''; }
        });
      }

      // 神秘人视角：彻底移除通知弹窗及其交互层
      ['qq-toast', 'qq-choice', 'qq-ping', 'cmd-win', 'alert-win', 'blackout'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el && el.parentNode) { el.parentNode.removeChild(el); }
      });
    }
  })();

  // ===== 消息弹窗：未登录 5s 收「今天几号？」，再过 10s 起反复收到「你在吗？」 =====
  (function () {
    var toast = document.getElementById('qq-toast');
    if (!toast) { return; }
    var user = currentUser();
    if (user && user.username) { return; }   // 已登录：不再推送任何消息
    if (document.body.classList.contains('mystery')) { return; }
    var pinged = false;
    try { pinged = sessionStorage.getItem('bdtb_ping') === '1'; } catch (e) {}
    if (pinged) { return; }                  // 已经 ping 过：本次会话不再提示

    var msgEl = document.getElementById('qq-msg');
    var timeEl = document.getElementById('qq-time');
    var replyBtn = document.getElementById('qq-reply');
    var closeBtn = toast.querySelector('.qq-close');
    var choice = document.getElementById('qq-choice');
    var timers = [];
    var firstLine = '[自动回复]今天几号？';
    var repeatLine = '[自动回复]你在吗？';
    var repeatTimer = null;

    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function clock() {
      var d = new Date();
      return pad(d.getHours()) + ':' + pad(d.getMinutes());
    }
    function hasPinged() {
      try { return sessionStorage.getItem('bdtb_ping') === '1'; } catch (e) { return false; }
    }
    function stopLoop() {
      if (repeatTimer) { clearInterval(repeatTimer); repeatTimer = null; }
      timers.forEach(clearTimeout);
      toast.classList.remove('show');
    }
    function push(text) {
      if (hasPinged()) { stopLoop(); return; }   // 已经 ping 过：停下并收起
      msgEl.textContent = text;
      timeEl.textContent = clock();
      toast.classList.remove('show');
      void toast.offsetWidth;
      toast.classList.add('show');
    }
    function showFirst() {
      push(firstLine);
      if (replyBtn) { replyBtn.hidden = false; }
      // 收到「今天几号？」10 秒后开始循环推送「你在吗？」
      timers.push(setTimeout(function () {
        if (repeatTimer) { return; }
        repeatTimer = setInterval(function () {
          if (hasPinged()) { stopLoop(); return; }
          if (replyBtn) { replyBtn.hidden = false; }
          push(repeatLine);
        }, 8000);
      }, 10000));
    }
    timers.push(setTimeout(showFirst, 5000));

    // 关掉后不再计时，但循环一旦开始就会继续推送（叉掉也会一直问）
    closeBtn.addEventListener('click', function () {
      toast.classList.remove('show');
    });

    if (replyBtn && choice) {
      replyBtn.addEventListener('click', function () {
        choice.hidden = false;
      });
      choice.addEventListener('click', function (e) {
        if (e.target.hasAttribute('data-close')) { choice.hidden = true; }
      });
    }
  })();

  // ===== 回复 → 第一层选择 → 第二层 ping 选择 =====
  (function () {
    var choice = document.getElementById('qq-choice');
    var pingBox = document.getElementById('qq-ping');
    var toast = document.getElementById('qq-toast');
    var dateBtn = document.getElementById('qq-date');
    var noBtn = document.getElementById('qq-no');
    var yesBtn = document.getElementById('qq-yes');
    var pingNoBtn = document.getElementById('qq-pingno');
    var cmdWin = document.getElementById('cmd-win');
    var cmdOut = document.getElementById('cmd-out');
    var alertWin = document.getElementById('alert-win');
    var alertOk = document.getElementById('alert-ok');
    var blackout = document.getElementById('blackout');
    var timers = [];

    if (!choice) { return; }

    function closeToast() {
      if (toast) { toast.classList.remove('show'); }
    }
    function hideBoxes() {
      if (choice) { choice.hidden = true; }
      if (pingBox) { pingBox.hidden = true; }
    }
    function blackoutFor(ms) {
      if (!blackout) { return; }
      blackout.hidden = false;
      void blackout.offsetWidth;
      blackout.classList.add('show');
      timers.push(setTimeout(function () {
        blackout.classList.remove('show');
        timers.push(setTimeout(function () { blackout.hidden = true; }, 650));
      }, ms));
    }
    function line(txt) {
      cmdOut.textContent += txt + '\n';
      cmdOut.scrollTop = cmdOut.scrollHeight;
    }
    function typeText(txt, cb) {
      var i = 0;
      var id = setInterval(function () {
        if (i >= txt.length) { clearInterval(id); if (cb) { cb(); } return; }
        cmdOut.textContent += txt.charAt(i);
        cmdOut.scrollTop = cmdOut.scrollHeight;
        i++;
      }, 55);
      timers.push(id);
    }

    // 第一层 A：回复今天日期 → 弹出是否要 ping
    if (dateBtn) {
      dateBtn.addEventListener('click', function () {
        hideBoxes();
        if (pingBox) { pingBox.hidden = false; }
      });
    }

    // 第一层 B：不回复 → 无事，仅关闭
    if (noBtn) {
      noBtn.addEventListener('click', function () {
        hideBoxes();
        closeToast();
      });
    }

    // 第二层 A：是 → cmd 模拟 ping → 黑屏“你敲门了！！！”3 秒
    if (yesBtn && cmdWin) {
      yesBtn.addEventListener('click', function () {
        hideBoxes();
        closeToast();
        cmdOut.textContent = '';
        cmdWin.hidden = false;
        typeText('ping 203.0.113.7', function () {
          timers.push(setTimeout(function () {
            line('');
            line('正在 Ping 203.0.113.7 具有 32 字节的数据:');
          }, 350));
          timers.push(setTimeout(function () {
            line('来自 203.0.113.7 的回复: 字节=32 时间<1ms TTL=64');
          }, 1200));
          timers.push(setTimeout(function () {
            line('来自 203.0.113.7 的回复: 字节=32 时间<1ms TTL=64');
          }, 2100));
          timers.push(setTimeout(function () {
            cmdWin.hidden = true;
            try { sessionStorage.setItem('bdtb_ping', '1'); } catch (e) {}
            document.body.setAttribute('data-pinged', '1');
            // 移除整块通知与选择层，之后不会再出现
            ['qq-toast', 'qq-choice', 'qq-ping'].forEach(function (id) {
              var el = document.getElementById(id);
              if (el && el.parentNode) { el.parentNode.removeChild(el); }
            });
            blackoutFor(3000);
          }, 3300));
        });
      });
    }

    // 第二层 B：否 → 提示“你触犯了一条”
    if (pingNoBtn && alertWin) {
      pingNoBtn.addEventListener('click', function () {
        hideBoxes();
        alertWin.hidden = false;
      });
      if (alertOk) {
        alertOk.addEventListener('click', function () { alertWin.hidden = true; });
      }
    }
  })();


  var replyForm = document.getElementById('reply-form');
  if (replyForm) {
    replyForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var ta = replyForm.querySelector('textarea');
      var text = (ta.value || '').trim();
      if (!text) {
        alert('示例');
        ta.focus();
        return;
      }
      var list = document.getElementById('post-list');
      var total = list.querySelectorAll('.post').length;
      var post = document.createElement('div');
      post.className = 'post';
      post.innerHTML =
        '<div class="post-side"><a class="user" href="javascript:void(0)">示例</a></div>' +
        '<div class="post-main"><div class="post-body"></div>' +
        '<div class="post-meta"><span class="floor">示例</span>' +
        '<span class="date">示例</span><a href="javascript:void(0)">示例</a></div></div>';
      var body = post.querySelector('.post-body');
      text.split(/\r?\n/).forEach(function (line) {
        if (!line.trim()) { return; }
        var p = document.createElement('p');
        p.textContent = line;
        body.appendChild(p);
      });
      list.appendChild(post);
      if (ta) { ta.value = ''; }
      if (post.scrollIntoView) { post.scrollIntoView({ block: 'center' }); }
    });
  }
});
