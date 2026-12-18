(function () {
  'use strict';
  const ROLE_LEVEL = Object.freeze({ reader: 0, observer: 1, admin: 2, narrator: 3 });
  const ROLE_LABEL = Object.freeze({
    reader: '读者 / READER',
    observer: '观测者 / OBSERVER',
    admin: '管理者 / ADMIN',
    narrator: '叙事者 / NARRATOR'
  });

  function getUserRole() {
    try {
      const role = sessionStorage.getItem('user-role') || 'reader';
      return Object.prototype.hasOwnProperty.call(ROLE_LEVEL, role) ? role : 'reader';
    } catch (_) {
      return 'reader';
    }
  }

  function getRequiredLevel(value) {
    const parsed = Number.parseInt(value, 10);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }

  function updateRoleLabels(role) {
    document.querySelectorAll('[data-a4-role-label]').forEach(function (node) {
      node.textContent = ROLE_LABEL[role] || ROLE_LABEL.reader;
    });
    const nav = document.querySelector('.header .nav');
    if (!nav) return;
    let chip = nav.querySelector('.a4-access-chip');
    if (!chip) {
      chip = document.createElement('span');
      chip.className = 'a4-access-chip';
      chip.setAttribute('role', 'status');
      nav.appendChild(chip);
    }
    chip.textContent = 'ACCESS / ' + role.toUpperCase();
    chip.setAttribute('aria-label', '当前会话身份：' + (ROLE_LABEL[role] || ROLE_LABEL.reader));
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
    message.textContent = '本记录需要 LEVEL ' + requiredLevel + ' 或更高访问等级。';
    const foot = document.createElement('small');
    foot.textContent = '此限制属于前端展示机制，不构成对公开网页源文件的安全保护。';
    notice.append(eyebrow, heading, message, foot);
    return notice;
  }

  function applyAccessState() {
    const role = getUserRole();
    const userLevel = ROLE_LEVEL[role] || 0;
    window.__USER_LEVEL__ = userLevel;
    updateRoleLabels(role);

    document.querySelectorAll('[data-access-level]').forEach(function (entry) {
      const required = getRequiredLevel(entry.getAttribute('data-access-level'));
      entry.hidden = userLevel < required;
      entry.setAttribute('aria-hidden', entry.hidden ? 'true' : 'false');
    });

    document.querySelectorAll('.a4-record-list').forEach(function (list) {
      const emptyState = list.querySelector('[data-a4-empty-state]');
      if (!emptyState) return;
      const hasVisibleRecords = Array.from(list.querySelectorAll('[data-access-level]'))
        .some(function (entry) { return !entry.hidden; });
      emptyState.hidden = hasVisibleRecords;
    });

    const article = document.querySelector('[data-a4-required-level]');
    if (!article) return;
    const required = getRequiredLevel(article.getAttribute('data-a4-required-level'));
    const content = article.querySelector('[data-a4-protected-content]');
    const notice = article.querySelector('[data-a4-access-notice]');
    const locked = userLevel < required;
    if (content) {
      content.hidden = locked;
      content.setAttribute('aria-hidden', locked ? 'true' : 'false');
    }
    if (notice) {
      notice.hidden = !locked;
    } else if (locked && content) {
      content.before(createLockedNotice(required));
    }
  }

  document.addEventListener('DOMContentLoaded', applyAccessState);
  // The intro flow assigns the session role after DOMContentLoaded. Refresh the
  // interface when that same-tab identity transition completes.
  window.addEventListener('a4:identity-updated', applyAccessState);
})();
