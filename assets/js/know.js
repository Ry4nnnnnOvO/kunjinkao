/* 悉知页：进入后弹出「你都知道了…」提示，5 秒后滑出 */
(function () {
  document.addEventListener('DOMContentLoaded', function () {
    var toast = document.getElementById('know-toast');
    if (!toast) { return; }
    var closeBtn = toast.querySelector('.know-close');
    setTimeout(function () {
      toast.classList.add('show');
    }, 1000);
    closeBtn.addEventListener('click', function () {
      toast.classList.remove('show');
    });
  });
})();
