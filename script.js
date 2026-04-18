/* ============================================================
   SHARIFUL ISLAM ABIR — PORTFOLIO JS
   ============================================================ */

/* ── NAV ──────────────────────────────────────────────────── */
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 50);
}, { passive: true });

/* ── MOBILE NAV ──────────────────────────────────────────── */
const toggle   = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

toggle.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  const spans = toggle.querySelectorAll('span');
  const open  = navLinks.classList.contains('open');
  spans[0].style.transform = open ? 'rotate(45deg) translate(5px, 5px)'  : '';
  spans[1].style.opacity   = open ? '0' : '';
  spans[2].style.transform = open ? 'rotate(-45deg) translate(5px, -5px)': '';
});
navLinks.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    toggle.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  });
});

/* ── SCROLL REVEAL ───────────────────────────────────────── */
new IntersectionObserver(
  entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visible'); }
  }),
  { threshold: 0.1, rootMargin: '0px 0px -32px 0px' }
).observe && document.querySelectorAll('.reveal').forEach(el => {
  new IntersectionObserver(
    ([e]) => { if (e.isIntersecting) { e.target.classList.add('visible'); } },
    { threshold: 0.1, rootMargin: '0px 0px -32px 0px' }
  ).observe(el);
});

/* ── SKILL BARS ──────────────────────────────────────────── */
(function () {
  const bars = document.querySelectorAll('.skill-bar-fill');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        const w = bar.getAttribute('data-w') || '50';
        setTimeout(() => { bar.style.width = w + '%'; }, 200);
        observer.unobserve(bar);
      }
    });
  }, { threshold: 0.3 });
  bars.forEach(b => observer.observe(b));
})();

/* ── SMOOTH SCROLL ───────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const t = document.querySelector(a.getAttribute('href'));
    if (!t) return;
    e.preventDefault();
    window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 68, behavior: 'smooth' });
  });
});

/* ── CHATBOT ─────────────────────────────────────────────── */
(function () {
  const btn    = document.getElementById('chatbot-toggle');
  const panel  = document.getElementById('chatbot-panel');
  const cbClose= document.getElementById('cb-close');
  const input  = document.getElementById('chatbot-input');
  const sendBtn= document.getElementById('chatbot-send');
  const msgs   = document.getElementById('chatbot-messages');
  const iOpen  = document.getElementById('ico-open');
  const iClose = document.getElementById('ico-close');
  if (!btn) return;

  let open = false;
  let hist = [];

  const openPanel  = () => { open = true;  panel.classList.add('open');    iOpen.style.display='none';  iClose.style.display='block'; input.focus(); };
  const closePanel = () => { open = false; panel.classList.remove('open'); iOpen.style.display='block'; iClose.style.display='none'; };

  btn.addEventListener('click', () => open ? closePanel() : openPanel());
  cbClose.addEventListener('click', closePanel);

  function addMsg(text, role) {
    const d = document.createElement('div');
    d.className = 'msg msg-' + (role === 'user' ? 'user' : 'bot');
    d.textContent = text;
    msgs.appendChild(d);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function typing(show) {
    if (show) {
      const d = document.createElement('div');
      d.className = 'msg msg-bot msg-typing'; d.id = 'typing';
      d.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';
      msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight;
    } else {
      const t = document.getElementById('typing'); if (t) t.remove();
    }
  }

  async function send() {
    const text = input.value.trim();
    if (!text) return;
    input.value = ''; input.style.height = 'auto';
    sendBtn.disabled = true;
    addMsg(text, 'user');
    hist.push({ role: 'user', content: text });
    typing(true);
    try {
      const r = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: hist.slice(-10) }),
      });
      typing(false);
      if (!r.ok) throw new Error();
      const data = await r.json();
      const reply = data.response || 'Sorry, please try again.';
      addMsg(reply, 'bot');
      hist.push({ role: 'assistant', content: reply });
    } catch {
      typing(false);
      addMsg('Something went wrong. Email sharifulabir@gmail.com directly!', 'bot');
    }
    sendBtn.disabled = false;
    input.focus();
  }

  sendBtn.addEventListener('click', send);
  input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
  input.addEventListener('input', () => { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 90) + 'px'; });
})();
