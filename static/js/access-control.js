(function () {
  'use strict';

  const ROLE_LEVEL = Object.freeze({
    reader: 0,
    observer: 1,
    admin: 2,
    narrator: 3
  });

  function getUserLevel() {
    let role = 'reader';
    try {
      role = sessionStorage.getItem('user-role') || 'reader';
    } catch (_) {
      // Storage may be unavailable; use the least-privileged visitor role.
    }
    return Object.prototype.hasOwnProperty.call(ROLE_LEVEL, role)
      ? ROLE_LEVEL[role]
      : ROLE_LEVEL.reader;
  }

  function createLockedNotice(requiredLevel) {
    const notice = document.createElement('section');
    notice.className = 'a4-access-notice';
    notice.setAttribute('role', 'status');
    notice.setAttribute('aria-live', 'polite');

    const eyebrow = document.createElement('span');
    eyebrow.className = 'a4-access-eyebrow';
    eyebrow.textContent = 'ACCESS RESTRICTED';

    const heading = document.createElement('strong');
    heading.textContent = '当前身份无法阅览此记录';

    const message = document.createElement('p');
    message.textContent = '本页面的展示权限等级为 LEVEL ' + requiredLevel + '。当前访问身份未达到要求。';

    const foot = document.createElement('small');
    foot.textContent = '提示：此限制属于前端展示机制，不构成对已公开网页源文件的安全保护。';

    notice.append(eyebrow, heading, message, foot);
    return notice;
  }

  document.addEventListener('DOMContentLoaded', function () {
    const userLevel = getUserLevel();
    window.__USER_LEVEL__ = userLevel;

    const meta = document.querySelector('meta[name="access-level"]');
    if (meta) {
      const parsed = Number.parseInt(meta.content, 10);
      const requiredLevel = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
      const content = document.querySelector('.post-content');

      if (content && userLevel < requiredLevel) {
        content.hidden = true;
        content.setAttribute('aria-hidden', 'true');
        content.before(createLockedNotice(requiredLevel));
      }
    }

    document.querySelectorAll('[data-access-level]').forEach(function (entry) {
      const parsed = Number.parseInt(entry.getAttribute('data-access-level'), 10);
      const required = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
      if (userLevel < required) entry.hidden = true;
    });
  });
})();
