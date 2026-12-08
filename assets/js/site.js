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

  // ===== 15 秒后模拟 QQ 消息弹窗 =====
  (function () {
    var toast = document.getElementById('qq-toast');
    if (!toast) { return; }
    var msgEl = document.getElementById('qq-msg');
    var timeEl = document.getElementById('qq-time');
    var replyBtn = document.getElementById('qq-reply');
    var closeBtn = toast.querySelector('.qq-close');
    var choice = document.getElementById('qq-choice');
    var blackout = document.getElementById('blackout');
    var timers = [];
    var lines = ['[自动回复]今天几号？'];

    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function clock() {
      var d = new Date();
      return pad(d.getHours()) + ':' + pad(d.getMinutes());
    }
    function today() {
      var d = new Date();
      return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    }
    function showLine(i) {
      msgEl.textContent = lines[i];
      timeEl.textContent = clock();
      if (replyBtn) { replyBtn.hidden = (i !== 0); }
      // 每条消息都重新播放一次滑入动画
      toast.classList.remove('show');
      void toast.offsetWidth;
      toast.classList.add('show');
    }
    timers.push(setTimeout(function () { showLine(0); }, 5000));

    closeBtn.addEventListener('click', function () {
      toast.classList.remove('show');
      timers.forEach(clearTimeout);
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
