/* ============================================================
   dashboard.js — ConsumeWise ODS 12
   Lógica del panel principal: sesiones, hábitos,
   calculadora, ranking y visualizaciones
   ============================================================ */

/* ── Guard: verificar sesión ── */
const SESSION = JSON.parse(localStorage.getItem('cw_session') || 'null');
if (!SESSION || !SESSION.uid) window.location.replace('index.html');

/* ── Constantes ── */
const UID   = SESSION.uid;
const MONTH = new Date().toISOString().slice(0, 7); // "2025-06"

/* ── Helpers de almacenamiento ── */
function getStore(key) { return JSON.parse(localStorage.getItem(key) || 'null'); }
function setStore(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

function getUserData() {
  return getStore(`cw_data_${UID}`) || {
    habits: {},    // { "2025-06-15": [{id, text, pts, ts},...] }
    calcHistory: [],
    totalPoints: 0
  };
}
function saveUserData(d) { setStore(`cw_data_${UID}`, d); }

/* ── Catálogo de hábitos predefinidos ── */
const HABIT_CATALOG = [
  { id: 'h01', text: 'Usé bolsa reutilizable', pts: 10, emoji: '' },
  { id: 'h02', text: 'Recicló plástico/papel', pts: 15, emoji: '' },
  { id: 'h03', text: 'Evité plástico de un uso', pts: 10, emoji: '' },
  { id: 'h04', text: 'Cociné con sobras', pts: 20, emoji: '' },
  { id: 'h05', text: 'Usé transporte público', pts: 15, emoji: '' },
  { id: 'h06', text: 'Compré productos locales', pts: 10, emoji: '' },
  { id: 'h07', text: 'Reparé en lugar de botar', pts: 25, emoji: '' },
  { id: 'h08', text: 'Planté algo', pts: 20, emoji: '' },
  { id: 'h09', text: 'Compré de segunda mano', pts: 20, emoji: '' },
  { id: 'h10', text: 'Ahorrié agua', pts: 10, emoji: '' },
  { id: 'h11', text: 'Apagué luces al salir', pts: 5, emoji: '' },
  { id: 'h12', text: 'Compartí un viaje', pts: 15, emoji: '' },
];

/* ── Comunidad simulada ── */
const COMMUNITY_USERS = [
  { name: 'María G.',   pts: 2450, initials: 'MG' },
  { name: 'Carlos R.',  pts: 1980, initials: 'CR' },
  { name: 'Sofía M.',   pts: 1760, initials: 'SM' },
  { name: 'Diego P.',   pts: 1540, initials: 'DP' },
  { name: 'Ana L.',     pts: 1320, initials: 'AL' },
  { name: 'Luis V.',    pts: 1100, initials: 'LV' },
  { name: 'Paula B.',   pts: 890,  initials: 'PB' },
  { name: 'Jorge T.',   pts: 720,  initials: 'JT' },
  { name: 'Valeria C.', pts: 580,  initials: 'VC' },
  { name: 'Andrés H.',  pts: 340,  initials: 'AH' },
];

/* ── Datos ODS 12 ── */
const ODS_TARGETS = [
  { num: '12.1', title: 'Marco de consumo sostenible', desc: 'Aplicar el Marco Decenal de Programas sobre Consumo y Producción Sostenibles.', year: '2030' },
  { num: '12.2', title: 'Uso sostenible de recursos', desc: 'Lograr la gestión sostenible y el uso eficiente de los recursos naturales.', year: '2030' },
  { num: '12.3', title: 'Reducir desperdicio alimentario', desc: 'Reducir a la mitad el desperdicio mundial de alimentos per cápita en la venta al por menor.', year: '2030' },
  { num: '12.4', title: 'Gestión de productos químicos', desc: 'Lograr la gestión ecológicamente racional de los productos químicos y desechos peligrosos.', year: '2020' },
  { num: '12.5', title: 'Reducir generación de desechos', desc: 'Reducir considerablemente la generación de desechos mediante actividades de prevención y reciclado.', year: '2030' },
  { num: '12.6', title: 'Prácticas sostenibles empresas', desc: 'Alentar a las empresas a adoptar prácticas sostenibles e informes de sostenibilidad.', year: '2030' },
  { num: '12.7', title: 'Contratación pública sostenible', desc: 'Promover prácticas de adquisición pública sostenibles conforme a las políticas nacionales.', year: '2030' },
  { num: '12.8', title: 'Información sobre sostenibilidad', desc: 'Garantizar que las personas tengan información y conocimientos sobre estilos de vida sostenibles.', year: '2030' },
];

const ODS_FACTS = [
  { num: '1/3',   text: 'de los alimentos producidos mundialmente se desperdicia (~1.300 millones de ton/año)' },
  { num: '92M',   text: 'toneladas de residuos textiles genera la industria de la moda cada año' },
  { num: '8M',    text: 'toneladas de plástico llegan a los océanos anualmente' },
  { num: '17%',   text: 'es la tasa media global de reciclaje de residuos sólidos urbanos' },
];

/* ════════════════════════════════════════════════
   INIT
═══════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initUI();
  renderTrackerHabits();
  renderHabitHistory();
  renderOdsSection();
  updateDashboardStats();
  renderLeaderboard();
  updateGoalBars();
  renderWeeklyChart();
});

function initUI() {
  // Nombre usuario
  const firstName = SESSION.name.split(' ')[0];
  document.getElementById('welcomeName').textContent = firstName;
  document.getElementById('userName').textContent = SESSION.name;
  document.getElementById('userEmail').textContent = SESSION.email;
  document.getElementById('userAvatar').textContent = SESSION.name.charAt(0).toUpperCase();

  // Fecha
  const now = new Date();
  document.getElementById('dateBadge').textContent =
    now.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' });
  document.getElementById('trackerDate').textContent =
    now.toLocaleDateString('es', { day: 'numeric', month: 'long' });
}

/* ════════════════════════════════════════════════
   NAVEGACIÓN
═══════════════════════════════════════════════ */
function showSection(name, navEl) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  document.getElementById('sec-' + name).classList.add('active');
  if (navEl) navEl.classList.add('active');

  if (name === 'dashboard') {
    updateDashboardStats();
    setTimeout(renderWeeklyChart, 50);
  }
  if (name === 'ranking') {
    renderLeaderboard();
    updateGoalBars();
  }

  // Cerrar sidebar en mobile
  if (window.innerWidth < 768) toggleSidebar(false);
}

function toggleSidebar(forceState) {
  const sidebar  = document.getElementById('sidebar');
  const overlay  = document.getElementById('sidebarOverlay');
  const isOpen   = typeof forceState === 'boolean' ? forceState : !sidebar.classList.contains('open');
  sidebar.classList.toggle('open', isOpen);
  overlay.classList.toggle('open', isOpen);
}

/* ════════════════════════════════════════════════
   DASHBOARD STATS
═══════════════════════════════════════════════ */
function updateDashboardStats() {
  const data     = getUserData();
  const today    = todayKey();
  const todayH   = (data.habits[today] || []).length;
  const monthly  = getMonthlyPoints(data);
  const level    = getLevel(monthly);

  document.getElementById('statHabitsToday').textContent = todayH;
  document.getElementById('statPoints').textContent      = monthly;
  document.getElementById('statLevel').textContent       = level.label;
  document.getElementById('totalPointsBadge').textContent = monthly + ' pts';

  // Progress bar (meta: 30 acciones/mes = 300 pts)
  const goal    = 300;
  const pct     = Math.min(100, Math.round((monthly / goal) * 100));
  document.getElementById('progressBar').style.width = pct + '%';
  document.getElementById('progressPct').textContent  = pct + '%';
  document.getElementById('progressSub').textContent  = `${monthly} / ${goal} puntos hacia tu meta mensual`;

  // Ranking
  const allPts = [...COMMUNITY_USERS.map(u => u.pts), monthly].sort((a, b) => b - a);
  const pos    = allPts.indexOf(monthly) + 1;
  document.getElementById('statRanking').textContent = '#' + pos;
}

function getMonthlyPoints(data) {
  let total = 0;
  Object.entries(data.habits).forEach(([key, arr]) => {
    if (key.startsWith(MONTH)) arr.forEach(h => total += h.pts);
  });
  return total;
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function getLevel(pts) {
  if (pts < 50)   return { label: 'Semilla' };
  if (pts < 150)  return { label: 'Brote' };
  if (pts < 300)  return { label: 'Árbol' };
  if (pts < 600)  return { label: 'Bosque' };
  return { label: 'Guardián' };
}

/* ════════════════════════════════════════════════
   WEEKLY CHART
═══════════════════════════════════════════════ */
let weekChart = null;
function renderWeeklyChart() {
  const ctx = document.getElementById('weeklyChart');
  if (!ctx || typeof Chart === 'undefined') return;

  const data    = getUserData();
  const labels  = [];
  const values  = [];
  const today   = new Date();

  for (let i = 6; i >= 0; i--) {
    const d   = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const lbl = d.toLocaleDateString('es', { weekday: 'short' });
    labels.push(lbl.charAt(0).toUpperCase() + lbl.slice(1));
    values.push((data.habits[key] || []).length);
  }

  if (weekChart) weekChart.destroy();
  weekChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Hábitos',
        data: values,
        backgroundColor: 'rgba(56,142,60,.15)',
        borderColor: '#388E3C',
        borderWidth: 2,
        borderRadius: 6,
        hoverBackgroundColor: 'rgba(56,142,60,.25)',
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { font: { size: 11 } } },
        y: {
          beginAtZero: true,
          ticks: { stepSize: 1, font: { size: 11 } },
          grid: { color: 'rgba(0,0,0,.05)' }
        }
      }
    }
  });
}

 

/* ════════════════════════════════════════════════
   TRACKER
═══════════════════════════════════════════════ */
function renderTrackerHabits() {
  const grid  = document.getElementById('habitsGrid');
  const data  = getUserData();
  const today = todayKey();
  const done  = new Set((data.habits[today] || []).map(h => h.id));

  grid.innerHTML = HABIT_CATALOG.map(h => `
    <div class="habit-item ${done.has(h.id) ? 'checked' : ''}"
         onclick="toggleHabit('${h.id}', '${escHtml(h.text)}', ${h.pts})"
         data-id="${h.id}">
      <div class="habit-check"></div>
      <span class="habit-text">${h.emoji} ${escHtml(h.text)}</span>
      <span class="habit-pts">+${h.pts}</span>
    </div>
  `).join('');
}

function toggleHabit(id, text, pts) {
  const data  = getUserData();
  const today = todayKey();
  if (!data.habits[today]) data.habits[today] = [];

  const idx = data.habits[today].findIndex(h => h.id === id);
  if (idx === -1) {
    data.habits[today].push({ id, text, pts, ts: new Date().toISOString() });
    showToast(`+${pts} pts — ${text}`, 'success');
  } else {
    data.habits[today].splice(idx, 1);
    showToast(`Hábito desmarcado`, '');
  }

  saveUserData(data);
  renderTrackerHabits();
  renderHabitHistory();
  updateDashboardStats();
}

function addCustomHabit() {
  const input = document.getElementById('customHabitInput');
  const ptsEl = document.getElementById('customHabitPts');
  const text  = input.value.trim();
  const pts   = parseInt(ptsEl.value, 10);

  if (!text) { showToast('Escribe el hábito primero', ''); return; }

  const data  = getUserData();
  const today = todayKey();
  if (!data.habits[today]) data.habits[today] = [];

  data.habits[today].push({
    id: 'custom_' + Date.now(),
    text,
    pts,
    ts: new Date().toISOString()
  });

  saveUserData(data);
  input.value = '';
  renderTrackerHabits();
  renderHabitHistory();
  updateDashboardStats();
  showToast(`+${pts} pts — Hábito registrado ✓`, 'success');
}

function renderHabitHistory() {
  const data = getUserData();
  const container = document.getElementById('habitHistory');

  // Recopilar todas las entradas del mes actual
  const entries = [];
  Object.entries(data.habits).forEach(([key, arr]) => {
    if (key.startsWith(MONTH)) {
      arr.forEach(h => entries.push({ ...h, dateKey: key }));
    }
  });

  entries.sort((a, b) => (b.ts || b.dateKey).localeCompare(a.ts || a.dateKey));

  if (!entries.length) {
    container.innerHTML = '<p class="empty-state">Aún no hay registros este mes.</p>';
    return;
  }

  container.innerHTML = entries.slice(0, 40).map(e => `
    <div class="history-entry">
      <div class="history-dot"></div>
      <span class="history-action">${escHtml(e.text)}</span>
      <span class="history-pts">+${e.pts} pts</span>
      <span class="history-date">${formatDate(e.ts || e.dateKey)}</span>
    </div>
  `).join('');
}

function clearHistory() {
  if (!confirm('¿Eliminar todo el historial del mes? Esta acción no se puede deshacer.')) return;
  const data = getUserData();
  Object.keys(data.habits).forEach(key => {
    if (key.startsWith(MONTH)) delete data.habits[key];
  });
  saveUserData(data);
  renderTrackerHabits();
  renderHabitHistory();
  updateDashboardStats();
  showToast('Historial borrado', '');
}

/* ════════════════════════════════════════════════
   CALCULADORA
═══════════════════════════════════════════════ */
let donutChart   = null;
let radarChart   = null;

function calcSubmit(e) {
  e.preventDefault();

  const food    = parseFloat(document.getElementById('cFood').value)    || 0;
  const meat    = parseFloat(document.getElementById('cMeat').value)    || 0;
  const plastic = parseFloat(document.getElementById('cPlastic').value) || 0;
  const clothes = parseFloat(document.getElementById('cClothes').value) || 0;
  const energy  = parseFloat(document.getElementById('cEnergy').value)  || 0;
  const car     = parseFloat(document.getElementById('cCar').value)     || 0;
  const recycle = parseFloat(document.getElementById('cRecycle').value) || 0;
  const second  = parseFloat(document.getElementById('cSecond').value)  || 0;

  /* Cálculo de impacto (escala 0-100, 100 = perfecto, 0 = máximo impacto negativo) */
  const scores = {
    alimentacion: calcAlim(food, meat),
    consumo:      calcConsumo(plastic, clothes),
    energia:      calcEnergia(energy, car),
    residuos:     calcResiduos(recycle, second),
  };

  const labels = {
    alimentacion: 'Alimentación',
    consumo:      'Consumo',
    energia:      'Energía',
    residuos:     'Residuos',
  };

  const total = Math.round(Object.values(scores).reduce((a, b) => a + b, 0) / Object.keys(scores).length);

  // Mostrar resultados
  document.getElementById('calcResults').style.display = 'block';
  document.getElementById('scoreValue').textContent = total;

  const verdict = document.getElementById('scoreVerdict');
  if (total >= 70) {
    verdict.textContent = '¡Excelente! Tu consumo es muy responsable.';
    verdict.className = 'score-verdict verdict-great';
  } else if (total >= 40) {
    verdict.textContent = 'Bien, pero hay margen de mejora.';
    verdict.className = 'score-verdict verdict-ok';
  } else {
    verdict.textContent = 'Tu impacto es alto. ¡Empieza a cambiar hábitos!';
    verdict.className = 'score-verdict verdict-bad';
  }

  // Breakdown
  const breakdown = document.getElementById('scoreBreakdown');
  breakdown.innerHTML = Object.entries(scores).map(([key, val]) => `
    <div class="breakdown-row">
      <span class="breakdown-name">${labels[key]}</span>
      <div class="breakdown-bar-wrap">
        <div class="breakdown-bar-fill" style="width:${val}%; background:${val>=70?'#388E3C':val>=40?'#D97706':'#DC2626'}"></div>
      </div>
      <span class="breakdown-pts">${val}/100</span>
    </div>
  `).join('');

  // Tips
  renderTips(scores);

  // Charts
  setTimeout(() => {
    renderDonut(total);
    renderRadar(Object.values(scores), Object.values(labels));
  }, 100);

  document.getElementById('calcResults').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function calcAlim(food, meat) {
  // food: 0=100pts, 3=0pts; meat: 0=100, 14+=0
  const fScore = Math.max(0, 100 - (food / 3) * 100);
  const mScore = Math.max(0, 100 - (meat / 14) * 100);
  return Math.round((fScore + mScore) / 2);
}
function calcConsumo(plastic, clothes) {
  const pScore = Math.max(0, 100 - (plastic / 10) * 100);
  const cScore = Math.max(0, 100 - (clothes / 10) * 100);
  return Math.round((pScore + cScore) / 2);
}
function calcEnergia(energy, car) {
  const eScore = Math.max(0, 100 - (energy / 500) * 100);
  const cScore = Math.max(0, 100 - (car / 500) * 100);
  return Math.round((eScore + cScore) / 2);
}
function calcResiduos(recycle, second) {
  const rScore = recycle; // 0-100%
  const sScore = Math.min(100, second * 20); // 5 piezas = 100
  return Math.round((rScore + sScore) / 2);
}

function renderDonut(score) {
  const ctx = document.getElementById('scoreDonut');
  if (!ctx || typeof Chart === 'undefined') return;
  if (donutChart) donutChart.destroy();

  const color = score >= 70 ? '#388E3C' : score >= 40 ? '#D97706' : '#DC2626';
  donutChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      datasets: [{
        data: [score, 100 - score],
        backgroundColor: [color, '#F5F5F5'],
        borderWidth: 0,
        hoverOffset: 0,
      }]
    },
    options: {
      cutout: '72%',
      plugins: { legend: { display: false }, tooltip: { enabled: false } },
      animation: { duration: 800, easing: 'easeInOutQuart' },
    }
  });
}

function renderRadar(values, labels) {
  const ctx = document.getElementById('impactRadar');
  if (!ctx || typeof Chart === 'undefined') return;
  if (radarChart) radarChart.destroy();

  radarChart = new Chart(ctx, {
    type: 'radar',
    data: {
      labels,
      datasets: [{
        label: 'Tu puntuación',
        data: values,
        backgroundColor: 'rgba(56,142,60,.15)',
        borderColor: '#388E3C',
        pointBackgroundColor: '#388E3C',
        borderWidth: 2,
        pointRadius: 4,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      scales: {
        r: {
          min: 0, max: 100,
          ticks: { stepSize: 25, font: { size: 10 } },
          grid: { color: 'rgba(0,0,0,.07)' },
          pointLabels: { font: { size: 12 } }
        }
      },
      plugins: { legend: { display: false } }
    }
  });
}

function renderTips(scores) {
  const tips = [];
  if (scores.alimentacion < 60) {
    tips.push('Planifica tus comidas para reducir el desperdicio alimentario.');
    tips.push('Reduce el consumo de carne roja a 2-3 veces por semana.');
  }
  if (scores.consumo < 60) {
    tips.push('Lleva siempre una bolsa reutilizable y una botella de agua.');
    tips.push('Antes de comprar ropa nueva, pregúntate si realmente la necesitas.');
  }
  if (scores.energia < 60) {
    tips.push('Usa transporte público o bicicleta cuando sea posible.');
    tips.push('Revisa tu plan eléctrico y opta por fuentes renovables.');
  }
  if (scores.residuos < 60) {
    tips.push('Separa los residuos en orgánicos, reciclables y no reciclables.');
    tips.push('Explora mercados de segunda mano antes de comprar nuevo.');
  }

  const box = document.getElementById('calcTips');
  if (!tips.length) {
    box.innerHTML = '<h4>¡Sigue así!</h4><p style="font-size:.85rem;color:#1B5E20">Tus hábitos de consumo son responsables. Comparte tus prácticas con la comunidad.</p>';
    return;
  }
  box.innerHTML = `<h4>Recomendaciones para ti</h4><ul>${tips.map(t => `<li>${t}</li>`).join('')}</ul>`;
}

/* ════════════════════════════════════════════════
   RANKING
═══════════════════════════════════════════════ */
function renderLeaderboard() {
  const data    = getUserData();
  const myPts   = getMonthlyPoints(data);
  const myName  = SESSION.name.split(' ')[0];
  const me      = { name: myName, pts: myPts, initials: SESSION.name.charAt(0).toUpperCase(), isMe: true };

  // Combinar y ordenar
  const all = [...COMMUNITY_USERS, me].sort((a, b) => b.pts - a.pts);
  const myPos = all.findIndex(u => u.isMe) + 1;

  // Hero
  document.getElementById('rankPos').textContent  = '#' + myPos;
  document.getElementById('rankTotal').textContent = all.length;
  document.getElementById('rankName').textContent  = myName;
  document.getElementById('rankPts').textContent   = myPts;
  document.getElementById('rankMedal').textContent = myPos === 1 ? '🥇' : myPos === 2 ? '🥈' : myPos === 3 ? '🥉' : '🏅';

  const lb = document.getElementById('leaderboard');
  const medals = ['🥇','🥈','🥉'];
  lb.innerHTML = all.map((u, i) => `
    <div class="lb-row ${u.isMe ? 'lb-row--me' : ''}">
      <span class="lb-pos">${medals[i] || (i + 1)}</span>
      <div class="lb-avatar ${u.isMe ? 'lb-avatar--me' : ''}">${u.initials || u.name.charAt(0)}</div>
      <span class="lb-name">${escHtml(u.name)} ${u.isMe ? '<strong>(Tú)</strong>' : ''}</span>
      <span class="lb-pts">${u.pts} pts</span>
    </div>
  `).join('');
}

function updateGoalBars() {
  const data   = getUserData();
  const myPts  = getMonthlyPoints(data);

  // 1. Reducción de desperdicio: basado en hábitos de comida
  const foodHabits = Object.values(data.habits).flat().filter(h => h.id === 'h04' || h.id === 'h01').length;
  const g1pct = Math.min(100, Math.round((foodHabits / 20) * 100));
  document.getElementById('gp1').style.width = g1pct + '%';
  document.getElementById('gs1').textContent = `Tu avance: ${g1pct}%`;

  // 2. Consumo circular: compras segunda mano / personalizado
  const circHabits = Object.values(data.habits).flat().filter(h => h.id === 'h09' || h.id === 'h06').length;
  const g2pct = Math.min(100, Math.round((circHabits / 15) * 100));
  document.getElementById('gp2').style.width = g2pct + '%';
  document.getElementById('gs2').textContent = `Tu avance: ${g2pct}%`;

  // 3. Tasa de reciclaje: hábitos reciclaje
  const recHabits = Object.values(data.habits).flat().filter(h => h.id === 'h02').length;
  const g3pct = Math.min(100, Math.round((recHabits / 10) * 100));
  document.getElementById('gp3').style.width = g3pct + '%';
  document.getElementById('gs3').textContent = `Tu avance: ${g3pct}%`;
}

/* ════════════════════════════════════════════════
   ODS SECTION
═══════════════════════════════════════════════ */
function renderOdsSection() {
  // Cards de metas
  const grid = document.getElementById('odsCardsGrid');
  grid.innerHTML = ODS_TARGETS.map(t => `
    <div class="ods-card">
      <div class="ods-card__num">${t.num}</div>
      <h4 class="ods-card__title">${t.title}</h4>
      <p class="ods-card__desc">${t.desc}</p>
      <span class="ods-card__year">Meta ${t.year}</span>
    </div>
  `).join('');

  // Facts
  const factsGrid = document.getElementById('factsGrid');
  factsGrid.innerHTML = ODS_FACTS.map(f => `
    <div class="fact-card">
      <div class="fact-card__num">${f.num}</div>
      <p class="fact-card__text">${f.text}</p>
    </div>
  `).join('');
}

/* ════════════════════════════════════════════════
   UTILS
═══════════════════════════════════════════════ */
function escHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function formatDate(iso) {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('es', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  } catch { return iso.slice(0, 10); }
}

/* ── Toast ── */
let toastTimer = null;
function showToast(msg, type) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = 'toast show' + (type ? ' toast--' + type : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.classList.remove('show'); }, 2800);
}

/* ── Logout ── */
function logout() {
  localStorage.removeItem('cw_session');
  window.location.replace('index.html');
}
