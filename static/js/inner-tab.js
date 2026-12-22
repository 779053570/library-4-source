(function () {
  'use strict';

  function normalize(value) {
    var text = String(value || '');
    if (text.normalize) text = text.normalize('NFKC');
    return text.trim();
  }

  function bindGate(root) {
    if (!root || root.dataset.bound === '1') return;
    root.dataset.bound = '1';

    var input = root.querySelector('.la4-mail-gate__input');
    var submit = root.querySelector('.la4-mail-gate__submit');
    var message = root.querySelector('.la4-mail-gate__msg');
    var answer = normalize(root.dataset.answer || '');
    var href = root.dataset.href || '';
    if (!input || !submit || !message) return;

    function send() {
      var value = normalize(input.value);
      if (!value) {
        message.textContent = '请输入内容。';
        input.focus();
        return;
      }
      if (answer && value === answer) {
        message.textContent = '邮件已寄出。';
        input.disabled = true;
        submit.disabled = true;
        window.setTimeout(function () {
          if (href) window.location.assign(href);
        }, 420);
        return;
      }
      message.textContent = '没有找到这封邮件，请再试一次。';
      input.select();
    }

    submit.addEventListener('click', send);
    input.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') {
        event.preventDefault();
        send();
      }
    });
    input.addEventListener('input', function () {
      if (message.textContent) message.textContent = '';
    });
    root.addEventListener('toggle', function () {
      if (root.open && !input.disabled) {
        window.setTimeout(function () { input.focus(); }, 0);
      }
    });
  }

  function bindAll() {
    document.querySelectorAll('.la4-mail-gate').forEach(bindGate);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindAll);
  } else {
    bindAll();
  }
})();
