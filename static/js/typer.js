/* ============================================================
   typer —— 全站可用的"乱码变字"特效（scramble / scramble-cycle）
   用法（文章里一行调用）：
     {{< typer text="欢迎您，■■。" effect="scramble" />}}
     {{< typer words="图书馆|书页|叙事|档案" effect="scramble-cycle" />}}
   批量同步（同 group 的元素统一节拍：一起开始、快的等慢的、一起消失再一起出现）：
     {{< typer group="poem" words="太一|耶和华" effect="scramble-cycle" />}}
   也支持内嵌：{{< typer >}}黑月嚎叫{{< /typer >}}
   参数：effect=scramble|scramble-cycle（默认 scramble）
         speed=每帧毫秒（默认 70）  hold=稳定后停留毫秒（默认 1400）
         chars=乱码字符集（可自定义）  text=目标文字  words=用 | 分隔的词表
         group=批次名（同名元素同步播放）
   ============================================================ */
(function () {
  // 锁定前的"冷"层：数字/十六进制（像数据库在逐字解码）
  const COLD_CHARS = '0123456789ABCDEF#%&$+=';
  // 锁定前最后一层的字符集：符号 + 半角片假名
  const DEFAULT_CHARS = '■□▲△▼▽◆◇●○◎ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎαβγδελμπωθ∞√∑∏∫≈≠≤≥§©®°±¶¿¡ªº';
  const PER_CHAR = 3; // 每个字乱闪的帧数
  const SPACES = { ' ': 1, '\u3000': 1, '\t': 1 };

  function randChar(chars) {
    return chars[Math.floor(Math.random() * chars.length)];
  }

  // 乱码 → 从左到右逐字稳定成 target
  //   每个字：先显示十六进制/数字（冷层），最后一帧换成符号/片假名（热层），然后锁定
  //   空格永远保持空格，不参与乱码
  function scrambleTo(el, span, target, opts, done) {
    let frame = 0;
    el.classList.add('is-typing');
    (function tick() {
      frame++;
      let out = '';
      let allDone = true;
      for (let i = 0; i < target.length; i++) {
        const ch = target[i];
        if (SPACES[ch]) { out += ch; continue; }
        const lockAt = i * PER_CHAR + PER_CHAR;
        if (frame > lockAt) { out += ch; continue; }
        allDone = false;
        const remaining = lockAt - frame;
        out += randChar(remaining >= 3 ? COLD_CHARS : (opts.chars || DEFAULT_CHARS));
      }
      span.textContent = out;
      if (!allDone) setTimeout(tick, opts.speed);
      else {
        el.classList.remove('is-typing');
        // 锁定瞬间的一记短辉光（不占位，替代光标）
        el.classList.add('is-locked');
        setTimeout(function () { el.classList.remove('is-locked'); }, 260);
        if (done) done();
      }
    })();
  }

  // 单个元素：乱码变字 → 稳定成词 → 停留 → 下一个词，循环
  function scrambleCycle(el, span, words, opts) {
    let wi = 0;
    (function loop() {
      const w = words[wi % words.length];
      wi++;
      scrambleTo(el, span, w, opts, () => setTimeout(loop, opts.hold));
    })();
  }

  // 组调度：同 group 的元素统一节拍
  //   一轮 = 全体同时开始 scramble → 等最慢的那个 → 一起停留
  //        → 一起消失 → 短暂间隔 → 下一轮同时出现
  function startGroup(members) {
    let round = 0;

    function tick() {
      let maxDur = 0;
      let maxHold = 0;
      members.forEach(function (m) {
        const w = m.words[round % m.words.length];
        maxDur = Math.max(maxDur, (w.length * PER_CHAR + PER_CHAR) * m.opts.speed);
        maxHold = Math.max(maxHold, m.opts.hold);
      });
      // 全体同时开始
      members.forEach(function (m) {
        scrambleTo(m.el, m.span, m.words[round % m.words.length], m.opts, null);
      });
      round++;
      setTimeout(function () {
        // 全体同时消失
        members.forEach(function (m) { m.span.textContent = ''; });
        setTimeout(tick, 260);
      }, maxDur + maxHold);
    }
    tick();
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; // 减少动态：直接显示原文

    const prepared = [];
    document.querySelectorAll('.typer').forEach(function (el) {
      const effect = el.dataset.effect || 'scramble';
      const opts = {
        speed: parseInt(el.dataset.speed, 10) || 70,
        hold: parseInt(el.dataset.hold, 10) || 1400,
        chars: el.dataset.chars || DEFAULT_CHARS,
      };
      const text = el.dataset.text || el.textContent;
      const words = (el.dataset.words || '').split('|').map(function (s) { return s.trim(); }).filter(Boolean);
      const group = (el.dataset.group || '').trim();

      // 无障碍：读屏读最终文字
      el.setAttribute('aria-label', words.length ? words.join('、') : text);

      const span = document.createElement('span');
      span.className = 'typer-text';
      span.setAttribute('aria-hidden', 'true');
      span.textContent = text;
      el.textContent = '';
      el.appendChild(span);

      // 细竖线光标：只给独立元素（诗句里不加，避免一排光标闪）
      if (!group) {
        const cursor = document.createElement('span');
        cursor.className = 'typer-cursor';
        cursor.setAttribute('aria-hidden', 'true');
        el.appendChild(cursor);
      }

      prepared.push({ el: el, span: span, opts: opts, text: text, words: words, effect: effect, group: group });
    });

    const groups = new Map();
    prepared.forEach(function (p) {
      if (!p.group) return;
      if (!groups.has(p.group)) groups.set(p.group, []);
      groups.get(p.group).push(p);
    });

    const grouped = new Set();
    groups.forEach(function (members) {
      if (members.length < 2) return;
      members.forEach(function (m) { grouped.add(m); });
      startGroup(members);
    });

    prepared.forEach(function (p) {
      if (grouped.has(p)) return;
      if (p.effect === 'scramble-cycle' && p.words.length > 1) scrambleCycle(p.el, p.span, p.words, p.opts);
      else scrambleTo(p.el, p.span, p.text, p.opts, null);
    });
  });
})();
