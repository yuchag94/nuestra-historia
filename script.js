// STATS is defined in stats.js

const fmt = (n) => n.toLocaleString('es-CO');

function fmtDateLong(iso) {
  const d = new Date(iso + 'T00:00:00Z');
  return d.toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

function secToHuman(sec) {
  if (sec == null) return '—';
  if (sec < 60) return `${Math.round(sec)}s`;
  if (sec < 3600) return `${Math.round(sec / 60)} min`;
  return `${(sec / 3600).toFixed(1)} h`;
}

// ---------- background floating hearts ----------
(function bgHearts() {
  const wrap = document.getElementById('bgHearts');
  const emojis = ['💕', '💜', '✨', '💗'];
  for (let i = 0; i < 22; i++) {
    const s = document.createElement('span');
    s.textContent = emojis[i % emojis.length];
    s.style.left = Math.random() * 100 + '%';
    s.style.animationDuration = (12 + Math.random() * 14) + 's';
    s.style.animationDelay = (Math.random() * 12) + 's';
    s.style.fontSize = (14 + Math.random() * 20) + 'px';
    wrap.appendChild(s);
  }
})();

// ---------- hero ----------
document.getElementById('sinceDate').textContent = `Desde el ${fmtDateLong(STATS.first_message_date)}`;
(function animateDayCounter() {
  const start = new Date(STATS.first_message_date + 'T00:00:00Z');
  const now = new Date();
  const days = Math.floor((now - start) / 86400000);
  const el = document.getElementById('dayCounter');
  let cur = 0;
  const step = Math.max(1, Math.floor(days / 60));
  const tick = () => {
    cur = Math.min(days, cur + step);
    el.textContent = fmt(cur);
    if (cur < days) requestAnimationFrame(tick);
  };
  tick();
})();

// ---------- headline stats ----------
const headline = [
  { num: fmt(STATS.total_messages), lbl: 'mensajes en total' },
  { num: fmt(STATS.word_total), lbl: 'palabras escritas' },
  { num: fmt(STATS.days_together_messaging), lbl: 'días de chat' },
  { num: fmt(STATS.longest_streak_days), lbl: 'días seguidos hablando (récord)' },
];
document.getElementById('headlineStats').innerHTML = headline.map(h => `
  <div class="stat-card"><div class="num">${h.num}</div><div class="lbl">${h.lbl}</div></div>
`).join('');

// ---------- shared vs-bar renderer ----------
function vsBarPair(elId, meVal, herVal, suffix = '') {
  const total = meVal + herVal;
  const mePct = Math.round((meVal / total) * 100);
  const herPct = 100 - mePct;
  document.getElementById(elId).innerHTML = `
    <div class="vs-row me"><div class="who">Tú</div><div class="track"><div class="fill" style="width:${mePct}%"></div></div><div class="val">${fmt(meVal)}${suffix}</div></div>
    <div class="vs-row her"><div class="who">Ella</div><div class="track"><div class="fill" style="width:${herPct}%"></div></div><div class="val">${fmt(herVal)}${suffix}</div></div>
  `;
}

// ---------- te amo counter ----------
document.getElementById('teAmoBig').innerHTML = `${fmt(STATS.te_amo_total_occurrences)}<span class="lbl">veces se dijo "te amo"</span>`;
vsBarPair('vsTeAmo', STATS.te_amo_by_me, STATS.te_amo_by_her);
const teAmoFirstWho = STATS.te_amo_first_sender === 'yo' ? 'Tú lo dijiste primero' : 'Ella lo dijo primero';
document.getElementById('teAmoNote').textContent = `${teAmoFirstWho} en el chat, el ${fmtDateLong(STATS.te_amo_first_date)} · el archivo local de WhatsApp Desktop no tiene mensajes de antes de esta fecha, así que pudo haber sido antes 💘`;

// ---------- who talks more ----------
vsBarPair('vsMessages', STATS.me_count, STATS.her_count);
vsBarPair('vsWords', STATS.word_by_me, STATS.word_by_her);
const talker = STATS.her_count > STATS.me_count ? 'ella habla más' : 'tú hablas más';
const replyWinner = STATS.median_reply_seconds_me < STATS.median_reply_seconds_her ? 'Tú respondes más rápido' : 'Ella responde más rápido';
document.getElementById('vsNote').textContent = `En mensajes ${talker} 💬 · ${replyWinner} en promedio (${secToHuman(Math.min(STATS.median_reply_seconds_me, STATS.median_reply_seconds_her))} vs ${secToHuman(Math.max(STATS.median_reply_seconds_me, STATS.median_reply_seconds_her))})`;

// ---------- growth chart ----------
new Chart(document.getElementById('growthChart'), {
  type: 'line',
  data: {
    labels: STATS.month_series.map(m => m.label),
    datasets: [{
      label: 'Mensajes por mes',
      data: STATS.month_series.map(m => m.count),
      borderColor: '#ff5c8a',
      backgroundColor: 'rgba(255,92,138,0.15)',
      fill: true,
      tension: 0.35,
      pointRadius: 3,
      pointBackgroundColor: '#7c5cff',
    }]
  },
  options: {
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true } }
  }
});

// ---------- day of week chart ----------
new Chart(document.getElementById('dowChart'), {
  type: 'bar',
  data: {
    labels: STATS.dow_distribution.map(d => d.day.slice(0,3)),
    datasets: [{
      data: STATS.dow_distribution.map(d => d.count),
      backgroundColor: '#7c5cff',
      borderRadius: 8,
    }]
  },
  options: {
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true } }
  }
});

// ---------- hour chart ----------
new Chart(document.getElementById('hourChart'), {
  type: 'bar',
  data: {
    labels: STATS.hour_distribution.map(h => h.hour + 'h'),
    datasets: [{
      data: STATS.hour_distribution.map(h => h.count),
      backgroundColor: STATS.hour_distribution.map(h => h.hour === STATS.busiest_hour ? '#ffb347' : '#ff8fae'),
      borderRadius: 6,
    }]
  },
  options: {
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true }, x: { ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: 12 } } }
  }
});

// ---------- fun facts ----------
const facts = [
  {
    icon: '🔥', title: 'Racha más larga',
    desc: `${STATS.longest_streak_days} días seguidos hablando, del ${fmtDateLong(STATS.longest_streak_start)} al ${fmtDateLong(STATS.longest_streak_end)}.`
  },
  {
    icon: '🤫', title: 'El silencio más largo',
    desc: `${STATS.longest_gap_days} días sin mensajes, allá por el ${fmtDateLong(STATS.longest_gap_date)}.`
  },
  {
    icon: '💥', title: 'El día más intenso',
    desc: `El ${fmtDateLong(STATS.busiest_day)} se mandaron ${fmt(STATS.busiest_day_count)} mensajes. Modo turbo activado.`
  },
  {
    icon: '🌙', title: 'La hora pico',
    desc: `A las ${STATS.busiest_hour}h es cuando más chatean (${fmt(STATS.busiest_hour_count)} mensajes acumulados).`
  },
  {
    icon: '📅', title: 'Día favorito',
    desc: `${STATS.busiest_dow} es el día en que más se escriben, con ${fmt(STATS.busiest_dow_count)} mensajes históricos.`
  },
  {
    icon: '📝', title: 'El mensaje más largo',
    desc: `Ella escribió uno de ${fmt(STATS.longest_msg_len_her)} caracteres. Tú llegaste a ${fmt(STATS.longest_msg_len_me)}.`
  },
  {
    icon: '⚡', title: 'Velocidad de respuesta',
    desc: `Tú: ${secToHuman(STATS.median_reply_seconds_me)} en promedio. Ella: ${secToHuman(STATS.median_reply_seconds_her)}.`
  },
  {
    icon: '🎭', title: 'Reacciones',
    desc: `${fmt(STATS.reactions_total)} reacciones a mensajes, para cuando las palabras no alcanzan.`
  },
];
document.getElementById('factsGrid').innerHTML = facts.map(f => `
  <div class="fact"><span class="icon">${f.icon}</span><div class="title">${f.title}</div><div class="desc">${f.desc}</div></div>
`).join('');

// ---------- emoji board ----------
document.getElementById('emojiBoard').innerHTML = STATS.top_emojis.slice(0, 10).map(e => `
  <div class="emoji-chip"><span class="e">${e.emoji}</span><span class="c">×${fmt(e.count)}</span></div>
`).join('');

// ---------- media grid ----------
function mediaTotal(type) {
  return STATS.media_by_type_sender.filter(m => m.message_type === type).reduce((a, b) => a + b.c, 0);
}
const mediaItems = [
  { icon: '📷', num: mediaTotal('image'), lbl: 'fotos compartidas' },
  { icon: '🎥', num: mediaTotal('video'), lbl: 'videos' },
  { icon: '🎤', num: mediaTotal('audio'), lbl: 'notas de voz' },
  { icon: '🎨', num: mediaTotal('sticker'), lbl: 'stickers' },
  { icon: '📎', num: mediaTotal('document'), lbl: 'documentos' },
  { icon: '📍', num: mediaTotal('location'), lbl: 'ubicaciones' },
];
document.getElementById('mediaGrid').innerHTML = mediaItems.map(m => `
  <div class="media-item"><span class="icon">${m.icon}</span><div class="num">${fmt(m.num)}</div><div class="lbl">${m.lbl}</div></div>
`).join('');

// ---------- footer ----------
document.getElementById('totalFooter').textContent = fmt(STATS.total_messages);
document.getElementById('genDate').textContent = new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
