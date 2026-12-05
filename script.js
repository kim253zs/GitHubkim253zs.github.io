'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const apologyOverlay = document.getElementById('apology-overlay');
  const acceptBtn = document.getElementById('accept-apology-btn');
  const rejectBtn = document.getElementById('reject-apology-btn');
  const rejectHint = document.getElementById('reject-hint');
  const apologyCard = document.querySelector('.apology-card');
  const typingTarget = document.getElementById('typing-target');

  let typingStarted = false;

  const startTyping = () => {
    if (typingStarted || !typingTarget) return;
    typingStarted = true;

    const fullText = typingTarget.dataset.text || '';
    let index = 0;

    const typeTimer = setInterval(() => {
      typingTarget.textContent += fullText.charAt(index);
      index += 1;
      if (index >= fullText.length) {
        clearInterval(typeTimer);
        typingTarget.classList.add('done');
      }
    }, 35);
  };

  // 受け入れる処理（最優先で確実にオーバーレイを消す）
  const closeApology = (event) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    if (apologyOverlay) {
      apologyOverlay.classList.add('is-hidden');
      apologyOverlay.style.setProperty('display', 'none', 'important');
    }

    document.body.classList.remove('is-apology-active');
    document.body.style.overflow = 'auto';

    // 初期状態で隠れているカードがあれば表示する
    document.querySelectorAll('.reveal-item').forEach((item) => {
      item.classList.add('is-visible');
    });

    startTyping();
  };

  if (acceptBtn) {
    acceptBtn.disabled = false;
    acceptBtn.style.pointerEvents = 'auto';
    acceptBtn.style.position = 'relative';
    acceptBtn.style.zIndex = '20';
    acceptBtn.addEventListener('click', closeApology);
  }

  // 「いいえ」がカーソルに近づくと逃げる処理
  let offsetX = 0;
  let offsetY = 0;
  let dodgeCount = 0;
  let lastDodgeTime = 0;

  const dodgeMessages = [
    'あっ、逃げた！',
    '「いいえ」は捕まりません…！',
    'しくじり分を返すので、「受け入れる」を押してください…！',
    'こっちには来られません！'
  ];

  const fleeFromCursor = (clientX, clientY, event) => {
    if (!rejectBtn || !apologyCard) return;
    if (event && (event.target === acceptBtn || acceptBtn?.contains(event.target))) {
      return;
    }

    const now = Date.now();
    if (now - lastDodgeTime < 90) return;

    const btnRect = rejectBtn.getBoundingClientRect();
    const cardRect = apologyCard.getBoundingClientRect();

    const btnCenterX = btnRect.left + btnRect.width / 2;
    const btnCenterY = btnRect.top + btnRect.height / 2;

    const dx = btnCenterX - clientX;
    const dy = btnCenterY - clientY;
    const distance = Math.hypot(dx, dy);

    const triggerRadius = 90;
    if (distance > triggerRadius && event?.type !== 'pointerdown' && event?.type !== 'click') {
      return;
    }

    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    lastDodgeTime = now;

    let moveAngle = Math.atan2(dy, dx);
    if (distance < 12) {
      moveAngle = Math.random() * Math.PI * 2;
    } else {
      moveAngle += (Math.random() - 0.5) * 0.9;
    }

    const step = 85 + Math.random() * 45;
    let nextX = offsetX + Math.cos(moveAngle) * step;
    let nextY = offsetY + Math.sin(moveAngle) * step;

    const baseLeft = btnRect.left - offsetX;
    const baseTop = btnRect.top - offsetY;
    const padding = 16;

    const minX = cardRect.left + padding - baseLeft;
    const maxX = cardRect.right - padding - btnRect.width - baseLeft;
    const minY = cardRect.top + padding - baseTop;
    const maxY = cardRect.bottom - padding - btnRect.height - baseTop;

    nextX = Math.max(minX, Math.min(maxX, nextX));
    nextY = Math.max(minY, Math.min(maxY, nextY));

    if (Math.hypot(nextX - offsetX, nextY - offsetY) < 25) {
      nextX = (minX + maxX) * (0.25 + Math.random() * 0.5);
      nextY = (minY + maxY) * (0.25 + Math.random() * 0.5);
    }

    offsetX = nextX;
    offsetY = nextY;

    rejectBtn.style.transition = 'transform 0.14s cubic-bezier(0.22, 1, 0.36, 1)';
    rejectBtn.style.transform = `translate(${offsetX}px, ${offsetY}px)`;

    if (rejectHint) {
      rejectHint.textContent = dodgeMessages[dodgeCount % dodgeMessages.length];
    }
    dodgeCount += 1;
  };

  if (apologyOverlay && rejectBtn) {
    apologyOverlay.addEventListener('pointermove', (e) => {
      fleeFromCursor(e.clientX, e.clientY, e);
    });

    rejectBtn.addEventListener('pointerenter', (e) => {
      fleeFromCursor(e.clientX, e.clientY, e);
    });

    rejectBtn.addEventListener('pointerdown', (e) => {
      fleeFromCursor(e.clientX, e.clientY, e);
    });

    rejectBtn.addEventListener('click', (e) => {
      fleeFromCursor(e.clientX, e.clientY, e);
    });

    rejectBtn.addEventListener('keydown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const rect = rejectBtn.getBoundingClientRect();
      fleeFromCursor(rect.left + rect.width / 2, rect.top + rect.height / 2, e);
    });
  }

  // ナビゲーションハイライト & トップへ戻るボタン
  const navLinks = document.querySelectorAll('.nav-link');
  const revealItems = document.querySelectorAll('.reveal-item');
  const backToTopBtn = document.getElementById('back-to-top');

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;

    if (backToTopBtn) {
      if (scrollY > 180) {
        backToTopBtn.classList.add('show');
      } else {
        backToTopBtn.classList.remove('show');
      }
    }

    revealItems.forEach((section) => {
      const top = section.offsetTop - 130;
      const bottom = top + section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollY >= top && scrollY < bottom) {
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  });

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
});
