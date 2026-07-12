'use strict';

/* ─── Default data ───────────────────────────────── */
const DEFAULT_DATA = {
  empresas: ['AiFink Lab SL', 'Inmensia', 'Capital4Trade', 'SL Propia', 'Personal', 'Holding'],
  personas: ['Jonatan', 'Ernesto', 'Equipo', 'Externo'],
  estrategias: [
    { id: 'e1', nombre: 'Estrat. 1', empresa: 'AiFink Lab SL', responsable: 'Jonatan', estado: 'Descartado', fecha: '2026-06-10', detalle: '' },
    { id: 'e2', nombre: 'Estrat. 2', empresa: 'Inmensia',      responsable: 'Ernesto', estado: 'Descartado', fecha: '2026-06-10', detalle: '' },
    { id: 'e3', nombre: 'Estrat. 3', empresa: '',              responsable: '',        estado: '',           fecha: '',           detalle: '' },
  ],
  proyectos: [
    { id: 'p1', estrategia: 'e1', nombre: 'Proyecto 1',          empresa: 'AiFink Lab SL', responsable: 'Jonatan', fechaInicio: '2026-01-30', fechaFin: '2026-02-13', descripcion: 'Adquisición de participaciones en gestorías de fincas', estado: 'Planificación', prioridad: 'Alta' },
    { id: 'p2', estrategia: 'e1', nombre: 'Proyecto 2',          empresa: 'AiFink Lab SL', responsable: 'Ernesto', fechaInicio: '2026-01-30', fechaFin: '2026-09-10', descripcion: 'Financiación logística para exportadores', estado: 'En Pausa', prioridad: 'Media' },
    { id: 'p3', estrategia: 'e1', nombre: 'Proyecto 3',          empresa: 'AiFink Lab SL', responsable: 'Jonatan', fechaInicio: '2026-01-30', fechaFin: '2026-09-11', descripcion: 'Optimización fiscal vía SL unipersonal + dividendos', estado: 'En Pausa', prioridad: 'Alta' },
    { id: 'p4', estrategia: 'e2', nombre: 'Proyecto 4 Inmensia', empresa: 'Inmensia',      responsable: 'Jonatan', fechaInicio: '2026-03-15', fechaFin: '2026-07-25', descripcion: 'Canal de educación financiera en español', estado: 'En Curso', prioridad: 'Media' },
  ],
  tareas: [
    { id: 't1', proyecto: 'p3', nombre: 'Tarea 1', asignada: 'Externo', fechaInicio: '2026-06-10', fechaFin: '2027-01-01', estado: 'Cerrado',       prioridad: 'Alta',  comentarios: 'Hacer seguimiento' },
    { id: 't2', proyecto: 'p1', nombre: 'Tarea 2', asignada: 'Equipo',  fechaInicio: '2026-05-13', fechaFin: '2026-05-13', estado: 'En Curso',      prioridad: 'Alta',  comentarios: 'Volcar datos' },
    { id: 't3', proyecto: 'p3', nombre: 'Tarea 3', asignada: 'Ernesto', fechaInicio: '2026-01-30', fechaFin: '2026-09-21', estado: 'En Curso',      prioridad: 'Media', comentarios: 'Esperar respuesta' },
    { id: 't4', proyecto: 'p4', nombre: 'Tarea 7', asignada: 'Externo', fechaInicio: '2026-02-23', fechaFin: '2026-08-15', estado: 'Planificación', prioridad: 'Media', comentarios: '' },
  ],
};

/* ─── State ──────────────────────────────────────── */
let data = JSON.parse(JSON.stringify(DEFAULT_DATA));
let expanded = {};
let currentTab = 'dashboard';
let modalMeta = {};
let chartProyectos = null;
let chartTareas    = null;
let chartEmpresas  = null;

/* ─── Firebase ───────────────────────────────────── */
const FIREBASE_CONFIG = {
  // ⚠️  RELLENA ESTOS VALORES con los de tu proyecto Firebase
  // Crea un proyecto en https://console.firebase.google.com
  // → Realtime Database → Crear → modo de prueba
  // → Configuración del proyecto → Tu aplicación web → Copiar config
  apiKey:            "AIzaSyCdcl1rxrFsKHtXis92fGAcNh_Tcbqwqic",
  authDomain:        "moore-market-e1476.firebaseapp.com",
  databaseURL:       "https://moore-market-e1476-default-rtdb.europe-west1.firebasedatabase.app",
  projectId:         "moore-market-e1476",
  storageBucket:     "moore-market-e1476.firebasestorage.app",
  messagingSenderId: "809848515211",
  appId:             "1:809848515211:web:2d702f4ca8aff55523028e",
};

let fbDB = null;
let fbRef = null;
let fbConnected = false;
let dataFirebaseLoaded = false; // true solo cuando Firebase tiene datos reales

// initFirebase definida en el addon Firebase Compat (más abajo)
// Esta función es un placeholder que será sobreescrita
function initFirebase() {
  console.log('initFirebase placeholder - el addon lo sobreescribirá');
}

const STORAGE_KEY = 'holding-tracker-v2';

/* ─── Persistence ────────────────────────────────── */
function loadData() {
  // Firebase cargará los datos vía onValue; localStorage como fallback
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw && !fbConnected) {
      data = JSON.parse(raw);
    } else if (!fbConnected) {
      // Seed data preloaded
      const seed = {"empresas":["Moretamar Inversiones","Grupo Moore 2019","Grupo Moore Market","Yumgu International Group","Serfisan","Serfisit","Aifink Lab","Moore Capital Partners","Inmensia Gestion","VGL Investments"],"personas":["Equipo","Mariano","Victor","Jonatan","Albert","Adrian","Mar","Arthur","Juan Carlos","Mario"],"estrategias":[{"id":"_62y8jjt","nombre":"DESARROLLO DE NEGOCIO (Moore Capital Partners)","empresa":"Moore Capital Partners","responsable":"Mariano","estado":"En Curso","fecha":"2026-06-18","detalle":""},{"id":"_etf3199","nombre":"DESARROLLO DE NEGOCIO (Grupo Moore Market)","empresa":"Grupo Moore Market","responsable":"Mariano","estado":"En Curso","fecha":"2026-06-18","detalle":""},{"id":"_ly30g5m","nombre":"DESARROLLO DE NEGOCIO (Yumgu Internacional Group)","empresa":"Yumgu International Group","responsable":"Mariano","estado":"En Curso","fecha":"2026-06-18","detalle":""},{"id":"_x8ykogy","nombre":"DESARROLLO DE NEGOCIO (Serfisan)","empresa":"Serfisan","responsable":"Mariano","estado":"En Curso","fecha":"2026-06-18","detalle":""},{"id":"_ihdymq0","nombre":"DESARROLLO DE NEGOCIO (Serfisit)","empresa":"Serfisit","responsable":"Mariano","estado":"En Curso","fecha":"2026-06-18","detalle":""},{"id":"_2g5md3i","nombre":"DESARROLLO DE NEGOCIO (Aifink)","empresa":"Aifink Lab","responsable":"Mariano","estado":"En Curso","fecha":"2026-06-18","detalle":""},{"id":"_v1rks3c","nombre":"DESARROLLO DE NEGOCIO (Inmensia Gestión)","empresa":"Inmensia Gestion","responsable":"Mariano","estado":"En Curso","fecha":"2026-06-18","detalle":""},{"id":"_bi8czkn","nombre":"DESARROLLO DE NEGOCIO (VGL Investments)","empresa":"VGL Investments","responsable":"Mariano","estado":"En Curso","fecha":"2026-06-18","detalle":""}],"proyectos":[{"id":"_t29uscs","nombre":"MIRAZUR","estrategia":"_62y8jjt","empresa":"Moore Capital Partners","responsable":"Mariano","estado":"En Curso","prioridad":"Alta","fechaInicio":"2026-06-18","fechaFin":"2026-12-31","descripcion":""},{"id":"_075n6vi","nombre":"Rock Museum","estrategia":"_62y8jjt","empresa":"Moore Capital Partners","responsable":"Mariano","estado":"En Curso","prioridad":"Baja","fechaInicio":"2026-06-18","fechaFin":"2026-12-31","descripcion":""},{"id":"_3bfqt1s","nombre":"Activo Santa Maria","estrategia":"_62y8jjt","empresa":"Moore Capital Partners","responsable":"Mariano","estado":"En Curso","prioridad":"Media","fechaInicio":"2026-06-18","fechaFin":"2026-12-31","descripcion":""},{"id":"_kmqnk1i","nombre":"Pisos Venta Juanjo","estrategia":"_62y8jjt","empresa":"Moore Capital Partners","responsable":"Mariano","estado":"En Curso","prioridad":"Media","fechaInicio":"2026-06-18","fechaFin":"2026-12-31","descripcion":""},{"id":"_atlb3ad","nombre":"Adequita (Josep Adsera)","estrategia":"_62y8jjt","empresa":"Moore Capital Partners","responsable":"Mariano","estado":"En Curso","prioridad":"Alta","fechaInicio":"2026-06-18","fechaFin":"2026-12-31","descripcion":""}],"driveLinks":{"Inmensia Gestion":"https://drive.google.com/drive/folders/14OP9w6qSek27sBthbX8rm9CIqC61evbn","Grupo Moore Market":"https://drive.google.com/drive/folders/1cFCO9tejfbxhU7pxrKVhGW75fuc4PveN"},"tareas":[{"id":"_3r1ubzg","nombre":"Proyecto Eficiencia","proyecto":"_atlb3ad","asignada":"Jonatan","estado":"Cerrado","prioridad":"Alta","fechaInicio":"2026-06-18","fechaFin":"2026-12-31","comentarios":"Eficiencia constante. Configurar Claude conjunto grupo Moore Market"},{"id":"_h6nvx4q","nombre":"LBO 40M ADEQUITA","proyecto":"_atlb3ad","asignada":"Mariano","estado":"En Curso","prioridad":"Alta","fechaInicio":"2026-06-18","fechaFin":"2026-12-31","comentarios":""}]};
      data = seed;
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch(e) {}
    }
  } catch(e) {}
}

/* saveData definida en el addon de Firebase Compat */

/* ─── Utils ──────────────────────────────────────── */
function uid() { return '_' + Math.random().toString(36).slice(2,9); }

function esc(s) {
  return String(s||'')
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

/* ─── Identidad visual por empresa ──────────────────
   Cada empresa del grupo aporta su color de marca a
   las etiquetas donde aparece, para que el panel se
   sienta como un mosaico del holding y no un tono único. */
const EMPRESA_BRAND = {
  'aifink':        { c: '#9D2FD6', d: '#5B21B6' },  // AiFink — violeta/magenta vivo de su propia app
  'inmensia':      { c: '#E4576F', d: '#A83450' },  // Inmensia — coral
  'capital4trade': { c: '#1A3A8C', d: '#0A1D4E' },  // Capital4Trade — navy
  'c4t':           { c: '#1A3A8C', d: '#0A1D4E' },
  'sl propia':     { c: '#B07A2E', d: '#7D5518' },  // SL propia — ámbar
  'personal':      { c: '#0096C7', d: '#075E80' },  // Personal / Otra Mirada — cian
  'otra mirada':   { c: '#0096C7', d: '#075E80' },
  'holding':       { c: '#4C45A5', d: '#3A3480' },  // Holding — morado base de la app
  'moore':         { c: '#2295D8', d: '#1A6FA6' },  // Moore Market — azul de su logo (la "M")
};
const EMPRESA_FALLBACK = [
  { c: '#6E9B4E', d: '#4C6E34' }, { c: '#C1598B', d: '#8A3D63' },
  { c: '#3E8E8B', d: '#2A6360' }, { c: '#B65C3C', d: '#834028' },
  { c: '#6F7FCE', d: '#4A57A0' }, { c: '#A08A2E', d: '#75641F' },
];
function empresaBrand(nombre) {
  if (!nombre) return null;
  const key = nombre.toLowerCase();
  for (const k in EMPRESA_BRAND) { if (key.includes(k)) return EMPRESA_BRAND[k]; }
  let h = 0;
  for (let i = 0; i < nombre.length; i++) h = (h * 31 + nombre.charCodeAt(i)) >>> 0;
  return EMPRESA_FALLBACK[h % EMPRESA_FALLBACK.length];
}
function empBadge(nombre) {
  if (!nombre) return '';
  const b = empresaBrand(nombre);
  const style = b ? ` style="background:${b.c}20;color:${b.d};border-color:${b.c}55;"` : '';
  return `<span class="bdg bdg-empresa"${style}>${esc(nombre)}</span>`;
}

function fmtDate(d) {
  if (!d) return '';
  try {
    return new Date(d+'T00:00:00').toLocaleDateString('es-ES',{day:'2-digit',month:'2-digit',year:'2-digit'});
  } catch(e) { return d; }
}

function isVencido(fechaFin, estado) {
  if (!fechaFin || estado==='Cerrado' || estado==='Descartado') return false;
  return new Date(fechaFin+'T00:00:00') < new Date();
}

function statusClass(s) {
  return { 'En Curso':'s-en-curso','En Pausa':'s-en-pausa','Planificación':'s-planificacion','Cerrado':'s-cerrado','Descartado':'s-descartado' }[s] || '';
}

function calcAvance(proyId) {
  const ts = data.tareas.filter(t=>t.proyecto===proyId);
  if (!ts.length) return 0;
  return Math.round(ts.filter(t=>t.estado==='Cerrado').length / ts.length * 100);
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2500);
}

/* ─── Empresa filter sync ────────────────────────── */
// Devuelve los usuarios como lista de nombres para usar en desplegables de responsable
function getUsuariosNombres() {
  const usuarios = data.usuarios || {};
  return Object.values(usuarios)
    .filter(u => u && u.email)
    .map(u => u.nombre && u.nombre.trim() ? u.nombre.trim() : u.email)
    .filter((v, i, a) => a.indexOf(v) === i) // sin duplicados
    .sort();
}

// Helper para optList con usuarios
function optListUsuarios(selected) {
  return getUsuariosNombres()
    .map(n => `<option value="${esc(n)}" ${selected===n?'selected':''}>${esc(n)}</option>`)
    .join('');
}

function syncEmpresaFilters() {
  ['filter-empresa-dash','filter-empresa','filt-e-empresa','filt-p-empresa'].forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    const cur = sel.value;
    sel.innerHTML = '<option value="">Todas las empresas</option>' +
      getUserEmpresas().map(e=>`<option value="${esc(e)}"${cur===e?' selected':''}>${esc(e)}</option>`).join('');
  });
  // sync persona filters — pestañas + dashboard
  ['filt-e-responsable','filt-p-responsable','filt-t-responsable','filter-resp-dash','okr-filter-resp'].forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    const cur = sel.value;
    sel.innerHTML = '<option value="">Todos los responsables</option>' +
      getUsuariosNombres().map(p=>`<option value="${esc(p)}"${cur===p?' selected':''}>${esc(p)}</option>`).join('');
  });
}

/* ─── Dashboard: KPI cards ───────────────────────── */
function renderKPI() {
  // Usar funciones filtradas por empresa del usuario
  const ps = getProyectosVisibles();
  const ts = getTareasVisibles();
  const emp = (document.getElementById('filter-empresa-dash')||{}).value||'';

  const filtPs = emp ? ps.filter(p=>p.empresa===emp) : ps;
  const filtTs = emp ? ts.filter(t=>{
    const p = ps.find(p=>p.id===t.proyecto);
    return p && p.empresa===emp;
  }) : ts;

  const activos   = filtPs.filter(p=>p.estado==='En Curso').length;
  const vencidos  = filtPs.filter(p=>isVencido(p.fechaFin,p.estado)).length;
  const tEnCurso  = filtTs.filter(t=>t.estado==='En Curso').length;
  const tVencidas = filtTs.filter(t=>isVencido(t.fechaFin,t.estado)).length;
  const estratAll = getEstrategiasVisibles().filter(e=>e.nombre&&e.estado!=='Descartado');
  const estratAct = emp ? estratAll.filter(e=>e.empresa===emp).length : estratAll.length;
  const avanceTotal = filtPs.length ? Math.round(filtPs.reduce((acc,p)=>acc+calcAvance(p.id),0)/filtPs.length) : 0;

  document.getElementById('kpi-grid').innerHTML = `
    <div class="kpi-card kpi-purple kpi-clickable" data-kpi-goto="estrategias" title="Ver estrategias">
      <div class="kpi-icon" style="background:var(--purple-l);color:var(--purple);"><i class="ti ti-target" aria-hidden="true"></i></div>
      <div class="kpi-label">Estrategias activas</div>
      <div class="kpi-val">${estratAct}</div>
      <div class="kpi-sub">${getEstrategiasVisibles().filter(e=>e.nombre).length} totales</div>
    </div>
    <div class="kpi-card kpi-green kpi-clickable" data-kpi-goto="proyectos" data-kpi-filter="En Curso" title="Ver proyectos en curso">
      <div class="kpi-icon" style="background:var(--green-l);color:var(--green);"><i class="ti ti-rocket" aria-hidden="true"></i></div>
      <div class="kpi-label">Proyectos activos</div>
      <div class="kpi-val">${activos}</div>
      <div class="kpi-sub">${vencidos>0?`<span class="kpi-warn">⚠ ${vencidos} vencidos</span>`:`de ${filtPs.length} total`}</div>
    </div>
    <div class="kpi-card kpi-orange kpi-clickable" data-kpi-goto="tareas" data-kpi-filter="En Curso" title="Ver tareas en curso">
      <div class="kpi-icon" style="background:var(--orange-l);color:var(--orange);"><i class="ti ti-checklist" aria-hidden="true"></i></div>
      <div class="kpi-label">Tareas en curso</div>
      <div class="kpi-val">${tEnCurso}</div>
      <div class="kpi-sub">${tVencidas>0?`<span class="kpi-warn">⚠ ${tVencidas} vencidas</span>`:`de ${filtTs.length} total`}</div>
    </div>
`;

  document.querySelectorAll('.kpi-clickable').forEach(card => {
    card.addEventListener('click', () => {
      const goto   = card.dataset.kpiGoto;
      const filter = card.dataset.kpiFilter || '';
      if (goto === 'estrategias') {
        switchTab('estrategia');
      } else {
        switchTab('tree');
        setTimeout(() => {
          const selEst = document.getElementById('filter-estado');
          if (selEst && filter) { selEst.value = filter; }
          renderTree();
        }, 50);
      }
    });
  });
}

/* ─── Dashboard: summary tables ─────────────────── */
function renderDashTables() {
  const emp  = (document.getElementById('filter-empresa-dash')||{}).value||'';
  const resp = (document.getElementById('filter-resp-dash')||{}).value||'';
  // Partir de los datos ya filtrados por empresas del usuario
  const allPs = getProyectosVisibles();
  const allTs = getTareasVisibles();
  const allEs = getEstrategiasVisibles().filter(e=>e.nombre);
  let ps  = emp ? allPs.filter(p=>p.empresa===emp) : allPs;
  let ts  = emp ? allTs.filter(t=>{ const p=allPs.find(p=>p.id===t.proyecto); return p&&p.empresa===emp; }) : allTs;
  let es  = emp ? allEs.filter(e=>e.empresa===emp) : allEs;
  if (resp) {
    ps = ps.filter(p => p.responsable === resp);
    ts = ts.filter(t => t.asignada === resp);
    es = es.filter(e => e.responsable === resp);
  }

  /* Estrategia */
  const eCurso  = es.filter(e=>e.estado&&e.estado!=='Descartado').length;
  const eDesc   = es.filter(e=>e.estado==='Descartado').length;
  const eVacias = es.filter(e=>!e.estado).length;
  document.getElementById('dash-estrategia-table').innerHTML = `
    <div class="sum-list">
      <div class="sum-row sum-clickable" data-goto="estrategia" data-estado="En Curso"><span class="sum-row-label"><span class="sum-dot c-teal"></span>Activas</span><span class="sum-row-num c-teal">${eCurso}</span></div>
      <div class="sum-row sum-clickable" data-goto="estrategia" data-estado=""><span class="sum-row-label"><span class="sum-dot c-blue"></span>Aprobadas</span><span class="sum-row-num c-blue">0</span></div>
      <div class="sum-row sum-clickable" data-goto="estrategia" data-estado=""><span class="sum-row-label"><span class="sum-dot c-amber"></span>En revisión</span><span class="sum-row-num c-amber">${eVacias}</span></div>
      <div class="sum-row sum-clickable" data-goto="estrategia" data-estado=""><span class="sum-row-label"><span class="sum-dot c-gray"></span>Por revisar</span><span class="sum-row-num c-gray">0</span></div>
      <div class="sum-row sum-clickable" data-goto="estrategia" data-estado="Descartado"><span class="sum-row-label"><span class="sum-dot c-red"></span>Descartadas</span><span class="sum-row-num c-red">${eDesc}</span></div>
      <div class="sum-total">${es.length} estrategias${emp?' en '+emp:' en total'} · ${eDesc} descartadas</div>
    </div>`;

  /* Proyectos */
  const pCurso = ps.filter(p=>p.estado==='En Curso').length;
  const pPausa = ps.filter(p=>p.estado==='En Pausa').length;
  const pPlan  = ps.filter(p=>p.estado==='Planificación').length;
  const pCerr  = ps.filter(p=>p.estado==='Cerrado').length;
  const pVenc  = ps.filter(p=>isVencido(p.fechaFin,p.estado)).length;
  document.getElementById('dash-proyectos-table').innerHTML = `
    <div class="sum-list">
      <div class="sum-row sum-clickable" data-goto="proyectos" data-estado="En Curso"><span class="sum-row-label"><span class="sum-dot c-teal"></span>En Curso</span><span class="sum-row-num c-teal">${pCurso}</span></div>
      <div class="sum-row sum-clickable" data-goto="proyectos" data-estado="En Pausa"><span class="sum-row-label"><span class="sum-dot c-amber"></span>En Pausa</span><span class="sum-row-num c-amber">${pPausa}</span></div>
      <div class="sum-row sum-clickable" data-goto="proyectos" data-estado="Planificación"><span class="sum-row-label"><span class="sum-dot c-blue"></span>Planificación</span><span class="sum-row-num c-blue">${pPlan}</span></div>
      <div class="sum-row sum-clickable" data-goto="proyectos" data-estado="Cerrado"><span class="sum-row-label"><span class="sum-dot c-green"></span>Cerrado</span><span class="sum-row-num c-green">${pCerr}</span></div>
      <div class="sum-row sum-clickable" data-goto="proyectos" data-estado="__vencido__"><span class="sum-row-label"><span class="sum-dot c-red"></span>⚠ Vencidos</span><span class="sum-row-num c-red">${pVenc}</span></div>
      <div class="sum-total">${ps.length} proyectos en total</div>
    </div>`;

  /* Tareas */
  const tCurso = ts.filter(t=>t.estado==='En Curso').length;
  const tPausa = ts.filter(t=>t.estado==='En Pausa').length;
  const tPlan  = ts.filter(t=>t.estado==='Planificación').length;
  const tCerr  = ts.filter(t=>t.estado==='Cerrado').length;
  const tVenc  = ts.filter(t=>isVencido(t.fechaFin,t.estado)).length;
  document.getElementById('dash-tareas-table').innerHTML = `
    <div class="sum-list">
      <div class="sum-row sum-clickable" data-goto="tareas" data-estado="En Curso"><span class="sum-row-label"><span class="sum-dot c-teal"></span>En Curso</span><span class="sum-row-num c-teal">${tCurso}</span></div>
      <div class="sum-row sum-clickable" data-goto="tareas" data-estado="En Pausa"><span class="sum-row-label"><span class="sum-dot c-amber"></span>En Pausa</span><span class="sum-row-num c-amber">${tPausa}</span></div>
      <div class="sum-row sum-clickable" data-goto="tareas" data-estado="Planificación"><span class="sum-row-label"><span class="sum-dot c-blue"></span>Planificación</span><span class="sum-row-num c-blue">${tPlan}</span></div>
      <div class="sum-row sum-clickable" data-goto="tareas" data-estado="Cerrado"><span class="sum-row-label"><span class="sum-dot c-green"></span>Cerrado</span><span class="sum-row-num c-green">${tCerr}</span></div>
      <div class="sum-row sum-clickable" data-goto="tareas" data-estado="__vencido__"><span class="sum-row-label"><span class="sum-dot c-red"></span>⚠ Vencidas</span><span class="sum-row-num c-red">${tVenc}</span></div>
      <div class="sum-total">${ts.length} tareas en total</div>
    </div>`;

  /* Wire table cell clicks — navigate with filter pre-applied */
  document.querySelectorAll('.sum-clickable').forEach(cell => {
    cell.addEventListener('click', () => {
      const tab    = cell.dataset.goto;
      const estado = cell.dataset.estado || '';
      // Set the right filter selector for each tab
      if (tab === 'estrategia') {
        const sel = document.getElementById('filt-e-estado');
        if (sel) sel.value = estado;
      } else if (tab === 'proyectos') {
        const selE = document.getElementById('filt-p-estado');
        if (selE) selE.value = (estado === '__vencido__') ? '' : estado;
      } else if (tab === 'tareas') {
        const selE = document.getElementById('filt-t-estado');
        if (selE) selE.value = (estado === '__vencido__') ? '' : estado;
      }
      switchTab(tab);
    });
  });
}

/* ─── Dashboard: charts ──────────────────────────── */
const CHART_COLORS = {
  'En Curso':      '#A07EC8',   /* violeta suave — morado AiFink */
  'En Pausa':      '#D47AB0',   /* rosa/fucsia tenue */
  'Planificación': '#6BAED4',   /* azul suave */
  'Cerrado':       '#5BB8C0',   /* cyan/teal suave */
  'Descartado':    '#B0AABF',   /* gris lavanda */
};

function destroyChart(ref) { if (ref) { try { ref.destroy(); } catch(e){} } return null; }

function buildDonut(canvasId, counts) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;
  const labels = Object.keys(counts).filter(k=>counts[k]>0);
  const values = labels.map(k=>counts[k]);
  const colors = labels.map(k=>CHART_COLORS[k]||'#aaa');
  const total  = values.reduce((a,b)=>a+b,0);

  return new Chart(canvas, {
    type: 'doughnut',
    data: { labels, datasets: [{ data: values, backgroundColor: colors, borderWidth: 2, borderColor: '#fff', hoverOffset: 6 }] },
    options: {
      cutout: '68%',
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ctx => ` ${ctx.label}: ${ctx.raw} (${total ? Math.round(ctx.raw/total*100) : 0}%)`
          }
        }
      }
    }
  });
}

function buildLegend(containerId, counts) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const labels = Object.keys(counts).filter(k=>counts[k]>0);
  const total  = labels.reduce((a,k)=>a+counts[k],0);
  el.innerHTML = labels.map(k=>`
    <span class="legend-item">
      <span class="legend-dot" style="background:${CHART_COLORS[k]||'#aaa'}"></span>
      ${esc(k)}: <strong>${counts[k]}</strong> (${total?Math.round(counts[k]/total*100):0}%)
    </span>`).join('');
}

function buildBarChart(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;
  const empresas = data.empresas;
  const estados = ['En Curso', 'En Pausa', 'Planificación'];
  const stateColors = { 'En Curso': '#A07EC8', 'En Pausa': '#D47AB0', 'Planificación': '#6BAED4' };

  const datasets = estados.map(est => ({
    label: est,
    data: empresas.map(emp => data.proyectos.filter(p=>p.empresa===emp&&p.estado===est).length),
    backgroundColor: stateColors[est],
    borderRadius: 4,
    borderSkipped: false,
  }));

  const maxVal = Math.max(...empresas.map(emp => data.proyectos.filter(p=>p.empresa===emp&&estados.includes(p.estado)).length), 1);

  return new Chart(canvas, {
    type: 'bar',
    data: { labels: empresas, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: true, position: 'bottom', labels: { font:{size:11}, color:'#5C5B60', boxWidth:12, padding:12 } },
        tooltip: { callbacks: { label: ctx => ` ${ctx.dataset.label}: ${ctx.raw}` } }
      },
      scales: {
        y: { beginAtZero: true, stacked: true, max: maxVal+1, ticks: { stepSize: 1, color: '#9B9A9E', font:{size:11} }, grid: { color: '#E2E0DA' } },
        x: { stacked: true, ticks: { color: '#5C5B60', font:{size:11} }, grid: { display: false } }
      }
    }
  });
}

function renderCharts() {
  const emp = (document.getElementById('filter-empresa-dash')||{}).value||'';
  const ps = emp ? data.proyectos.filter(p=>p.empresa===emp) : data.proyectos;
  const ts = data.tareas.filter(t=>{
    if (!emp) return true;
    const p = data.proyectos.find(p=>p.id===t.proyecto);
    return p && p.empresa===emp;
  });

  const pCounts = { 'En Curso':0,'En Pausa':0,'Planificación':0,'Cerrado':0 };
  ps.forEach(p=>{ if (pCounts[p.estado]!==undefined) pCounts[p.estado]++; });

  const tCounts = { 'En Curso':0,'En Pausa':0,'Planificación':0,'Cerrado':0 };
  ts.forEach(t=>{ if (tCounts[t.estado]!==undefined) tCounts[t.estado]++; });

  chartProyectos = destroyChart(chartProyectos);
  chartTareas    = destroyChart(chartTareas);
  chartEmpresas  = destroyChart(chartEmpresas);

  chartProyectos = buildDonut('chart-proyectos', pCounts);
  buildLegend('legend-proyectos', pCounts);

  chartTareas    = buildDonut('chart-tareas', tCounts);
  buildLegend('legend-tareas', tCounts);

  chartEmpresas  = buildBarChart('chart-empresas');
}

/* ─── Tree ───────────────────────────────────────── */
function getFilters() {
  return {
    emp: (document.getElementById('filter-empresa')||{}).value||'',
    est: (document.getElementById('filter-estado')||{}).value||'',
  };
}

function renderTree() {
  const root = document.getElementById('tree-root');
  if (!root) return;
  const { emp, est } = getFilters();
  let html = '';

  getEstrategiasVisibles().forEach(e => {
    if (!e.nombre) return;
    const proys = getProyectosVisibles().filter(p=>p.estrategia===e.id);
    const filtP = proys.filter(p=>(!emp||p.empresa===emp)&&(!est||p.estado===est));
    const eMatch = (!emp||e.empresa===emp)&&(!est||e.estado===est);
    if (!eMatch && !filtP.length) return;

    const eKey  = 'e_'+e.id;
    const eOpen = expanded[eKey]!==false;

    html += `<div class="tree-row strategy">
      <div class="row-header" data-toggle="${eKey}">
        <span class="row-toggle ${eOpen?'open':'closed'}"><i class="ti ti-chevron-down" aria-hidden="true"></i></span>
        <i class="ti ti-target row-icon" style="color:var(--purple)" aria-hidden="true"></i>
        <span class="row-name">${esc(e.nombre)}</span>
        <span class="row-meta">
          ${empBadge(e.empresa)}
          ${e.responsable?`<span class="bdg bdg-resp">${esc(e.responsable)}</span>`:''}
          ${e.estado?`<span class="bdg ${statusClass(e.estado)}">${esc(e.estado)}</span>`:''}
          <div class="row-actions">
            ${currentRole==='admin'?`<button class="row-act-btn" data-edit-e="${e.id}" title="Editar"><i class="ti ti-edit" aria-hidden="true"></i></button>
            <button class="row-act-btn del" data-del-e="${e.id}" title="Eliminar"><i class="ti ti-trash" aria-hidden="true"></i></button>`:''}
          </div>
        </span>
      </div>`;

    if (eOpen) {
      html += `<div class="tree-children">`;
      if (!filtP.length) html += `<div class="empty-sub">Sin proyectos vinculados a esta estrategia.</div>`;

      filtP.forEach(p => {
        const tareas  = data.tareas.filter(t=>t.proyecto===p.id);
        const filtT   = tareas.filter(t=>!est||t.estado===est);
        const pKey    = 'p_'+p.id;
        const pOpen   = expanded[pKey]!==false;
        const avance  = calcAvance(p.id);
        const venc    = isVencido(p.fechaFin,p.estado);

        html += `<div class="tree-row project">
          <div class="row-header" data-toggle="${pKey}">
            <span class="row-toggle ${pOpen?'open':'closed'}"><i class="ti ti-chevron-down" aria-hidden="true"></i></span>
            <i class="ti ti-clipboard-list row-icon" style="color:var(--teal)" aria-hidden="true"></i>
            <span class="row-name">${esc(p.nombre)}</span>
            <span class="row-meta">
              ${empBadge(p.empresa)}
              ${p.responsable?`<span class="bdg bdg-resp">${esc(p.responsable)}</span>`:''}
              ${p.prioridad?`<span class="bdg bdg-prio">${esc(p.prioridad)}</span>`:''}
              ${p.estado?`<span class="bdg ${statusClass(p.estado)}">${esc(p.estado)}</span>`:''}
              ${venc?`<span class="bdg s-vencido">⚠ Vencido</span>`:''}
              ${p.fechaFin?`<span class="bdg bdg-date">${fmtDate(p.fechaFin)}</span>`:''}
              <div class="row-actions">
                <button class="row-act-btn" data-add-task="${p.id}" title="Nueva tarea"><i class="ti ti-plus" aria-hidden="true"></i></button>
                <button class="row-act-btn" data-edit-p="${p.id}" title="Editar"><i class="ti ti-edit" aria-hidden="true"></i></button>
                <button class="row-act-btn del" data-del-p="${p.id}" title="Eliminar"><i class="ti ti-trash" aria-hidden="true"></i></button>
              </div>
            </span>
          </div>
          ${avance>0?`<div class="progress-bar"><div class="progress-fill" style="width:${avance}%"></div></div>`:''}`;

        if (pOpen) {
          html += `<div class="tree-children">`;
          if (!filtT.length) html += `<div class="empty-sub">Sin tareas${tareas.length?` que coincidan con el filtro`:` — usa + para añadir`}.</div>`;
          filtT.forEach(t => {
            const tv = isVencido(t.fechaFin,t.estado);
            html += `<div class="tree-row task">
              <div class="row-header">
                <span class="row-toggle" style="visibility:hidden"><i class="ti ti-chevron-down"></i></span>
                <i class="ti ti-checkbox row-icon" style="color:#E09030" aria-hidden="true"></i>
                <span class="row-name">${esc(t.nombre)}</span>
                <span class="row-meta">
                  ${t.asignada?`<span class="bdg bdg-resp">${esc(t.asignada)}</span>`:''}
                  ${t.prioridad?`<span class="bdg bdg-prio">${esc(t.prioridad)}</span>`:''}
                  ${t.estado?`<span class="bdg ${statusClass(t.estado)}">${esc(t.estado)}</span>`:''}
                  ${tv?`<span class="bdg s-vencido">⚠ Vencida</span>`:''}
                  ${t.fechaFin?`<span class="bdg bdg-date">${fmtDate(t.fechaFin)}</span>`:''}
                  <div class="row-actions">
                    <button class="row-act-btn" data-edit-t="${t.id}" title="Editar"><i class="ti ti-edit" aria-hidden="true"></i></button>
                    <button class="row-act-btn del" data-del-t="${t.id}" title="Eliminar"><i class="ti ti-trash" aria-hidden="true"></i></button>
                  </div>
                </span>
              </div>
            </div>`;
          });
          html += `</div>`;
        }
        html += `</div>`;
      });
      html += `</div>`;
    }
    html += `</div>`;
  });

  if (!html) html = `<div class="empty-state">No hay datos. Usa los botones del panel izquierdo para crear estrategias, proyectos y tareas.</div>`;
  root.innerHTML = html;

  root.querySelectorAll('[data-toggle]').forEach(el => {
    el.addEventListener('click', ev => {
      if (ev.target.closest('[data-edit-e],[data-del-e],[data-edit-p],[data-del-p],[data-add-task],[data-edit-t],[data-del-t]')) return;
      const k = el.dataset.toggle;
      expanded[k] = expanded[k]===false ? true : false;
      renderTree();
    });
  });
  root.querySelectorAll('[data-edit-e]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();openModal('estrategia',b.dataset.editE);}));
  root.querySelectorAll('[data-del-e]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();confirmDelete('estrategia',b.dataset.delE);}));
  root.querySelectorAll('[data-edit-p]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();openModal('proyecto',b.dataset.editP);}));
  root.querySelectorAll('[data-del-p]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();confirmDelete('proyecto',b.dataset.delP);}));
  root.querySelectorAll('[data-add-task]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();openModal('tarea',null,b.dataset.addTask);}));
  root.querySelectorAll('[data-edit-t]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();openModal('tarea',b.dataset.editT);}));
  root.querySelectorAll('[data-del-t]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();confirmDelete('tarea',b.dataset.delT);}));
}

/* ─── Proyectos tab ──────────────────────────────── */
function renderProyectosTab() {
  const el = document.getElementById('proyectos-list');
  if (!el) return;
  syncEmpresaFilters();
  const fEmp  = (document.getElementById('filt-p-empresa')||{}).value||'';
  const fResp = (document.getElementById('filt-p-responsable')||{}).value||'';
  const fEst  = (document.getElementById('filt-p-estado')||{}).value||'';
  const fPrio = (document.getElementById('filt-p-prioridad')||{}).value||'';
  let ps = getProyectosVisibles();
  if (fEmp)  ps = ps.filter(p=>p.empresa===fEmp);
  if (fResp) ps = ps.filter(p=>p.responsable===fResp);
  if (fEst)  ps = ps.filter(p=>p.estado===fEst);
  if (fPrio) ps = ps.filter(p=>p.prioridad===fPrio);
  if (!ps.length) { el.innerHTML='<div class="empty-state">No hay proyectos que coincidan.</div>'; return; }
  el.innerHTML = ps.map(p => {
    const est = data.estrategias.find(e=>e.id===p.estrategia);
    const avance = calcAvance(p.id);
    const venc = isVencido(p.fechaFin, p.estado);
    const tareas = data.tareas.filter(t => t.proyecto === p.id);
    return `
    <div class="estrat-card estrat-drillable" data-drill-p="${p.id}">
      <div class="row-header" style="cursor:pointer" title="Ver tareas de este proyecto">
        <span class="row-toggle"><i class="ti ti-chevron-right" style="font-size:13px;color:var(--text-3)"></i></span>
        <i class="ti ti-clipboard-list row-icon" style="color:var(--teal)" aria-hidden="true"></i>
        <span class="row-name">${esc(p.nombre)}</span>
        <span class="row-meta">
          ${empBadge(p.empresa)}
          ${p.responsable?`<span class="bdg bdg-resp">${esc(p.responsable)}</span>`:''}
          ${p.prioridad?`<span class="bdg bdg-prio">${esc(p.prioridad)}</span>`:''}
          ${p.estado?`<span class="bdg ${statusClass(p.estado)}">${esc(p.estado)}</span>`:''}
          ${venc?`<span class="bdg s-vencido">⚠ Vencido</span>`:''}
          ${p.fechaFin?`<span class="bdg bdg-date">${fmtDate(p.fechaFin)}</span>`:''}
          ${est?`<span class="bdg bdg-empresa" title="Estrategia"><i class="ti ti-target" style="font-size:10px;margin-right:3px"></i>${esc(est.nombre)}</span>`:''}
          <span class="bdg bdg-empresa" style="opacity:0.7">${tareas.length} tarea${tareas.length!==1?'s':''}</span>
          <div class="row-actions" style="opacity:1">
            <button class="row-act-btn" data-edit-p="${p.id}"><i class="ti ti-edit" aria-hidden="true"></i></button>
            <button class="row-act-btn del" data-del-p="${p.id}"><i class="ti ti-trash" aria-hidden="true"></i></button>
          </div>
        </span>
      </div>
      ${avance>0?`<div class="progress-bar"><div class="progress-fill" style="width:${avance}%"></div></div>`:''}
      ${p.descripcion?`<div style="padding:0 14px 10px;font-size:12px;color:var(--text-3)">${esc(p.descripcion)}</div>`:''}
      <div class="drill-panel" id="drill-pt-${p.id}" style="display:none"></div>
    </div>`;
  }).join('');
  
  // Wire drill-down: click row → toggle tareas panel
  el.querySelectorAll('.estrat-drillable').forEach(card => {
    const pId = card.dataset.drillP;
    const header = card.querySelector('.row-header');
    const panel = card.querySelector('.drill-panel');
    const chevron = card.querySelector('.ti-chevron-right');
    header.addEventListener('click', ev => {
      if (ev.target.closest('.row-act-btn')) return;
      const open = panel.style.display !== 'none' && panel.style.display !== '';
      if (open) {
        panel.style.display = 'none';
        chevron.style.transform = '';
      } else {
        panel.style.display = 'block';
        chevron.style.transform = 'rotate(90deg)';
        renderProyectoTareas(pId, panel);
      }
    });
  });
  
  el.querySelectorAll('[data-edit-p]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();openModal('proyecto',b.dataset.editP);}));
  el.querySelectorAll('[data-del-p]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();confirmDelete('proyecto',b.dataset.delP);}));
}

/* ─── Tareas tab ─────────────────────────────────── */
function renderTareasTab() {
  const el = document.getElementById('tareas-list');
  if (!el) return;
  syncEmpresaFilters();
  const fEmp  = (document.getElementById('filt-t-empresa')||{}).value||'';
  const fResp = (document.getElementById('filt-t-responsable')||{}).value||'';
  const fEst  = (document.getElementById('filt-t-estado')||{}).value||'';
  const fPrio = (document.getElementById('filt-t-prioridad')||{}).value||'';
  let ts = getTareasVisibles();
  if (fEmp)  ts = ts.filter(t=>{
    const p = data.proyectos.find(p=>p.id===t.proyecto);
    return p && p.empresa===fEmp;
  });
  if (fResp) ts = ts.filter(t=>t.asignada===fResp);
  if (fEst)  ts = ts.filter(t=>t.estado===fEst);
  if (fPrio) ts = ts.filter(t=>t.prioridad===fPrio);
  if (!ts.length) { el.innerHTML='<div class="empty-state">No hay tareas que coincidan.</div>'; return; }
  el.innerHTML = ts.map(t => {
    const proy = data.proyectos.find(p=>p.id===t.proyecto);
    const tv = isVencido(t.fechaFin, t.estado);
    return `
    <div class="estrat-card" style="border-left-color:#E09030">
      <div class="row-header" style="cursor:default">
        <span class="row-toggle" style="visibility:hidden"></span>
        <i class="ti ti-checkbox row-icon" style="color:#E09030" aria-hidden="true"></i>
        <span class="row-name">${esc(t.nombre)}</span>
        <span class="row-meta">
          ${t.asignada?`<span class="bdg bdg-resp">${esc(t.asignada)}</span>`:''}
          ${t.prioridad?`<span class="bdg bdg-prio">${esc(t.prioridad)}</span>`:''}
          ${t.estado?`<span class="bdg ${statusClass(t.estado)}">${esc(t.estado)}</span>`:''}
          ${tv?`<span class="bdg s-vencido">⚠ Vencida</span>`:''}
          ${t.fechaFin?`<span class="bdg bdg-date">${fmtDate(t.fechaFin)}</span>`:''}
          ${proy?`<span class="bdg bdg-empresa" title="Proyecto"><i class="ti ti-clipboard-list" style="font-size:10px;margin-right:3px"></i>${esc(proy.nombre)}</span>`:''}
          <div class="row-actions" style="opacity:1">
            <button class="row-act-btn" data-edit-t="${t.id}"><i class="ti ti-edit" aria-hidden="true"></i></button>
            <button class="row-act-btn del" data-del-t="${t.id}"><i class="ti ti-trash" aria-hidden="true"></i></button>
          </div>
        </span>
      </div>
      ${t.comentarios?`<div style="padding:0 14px 10px;font-size:12px;color:var(--text-3)">${esc(t.comentarios)}</div>`:''}
    </div>`;
  }).join('');
  el.querySelectorAll('[data-edit-t]').forEach(b=>b.addEventListener('click',()=>openModal('tarea',b.dataset.editT)));
  el.querySelectorAll('[data-del-t]').forEach(b=>b.addEventListener('click',()=>confirmDelete('tarea',b.dataset.delT)));
}


/* ─── Estrategia drill-down: proyectos & tareas ── */
function renderEstrategiaProyectos(eId, container) {
  const proyectos = data.proyectos.filter(p => p.estrategia === eId);
  if (!proyectos.length) {
    container.innerHTML = '<div class="empty-state" style="padding:12px 16px;font-size:12px">No hay proyectos en esta estrategia.</div>';
    return;
  }
  container.innerHTML = `<div style="padding:8px 12px 12px;border-top:1px solid var(--border)">
    ${proyectos.map(p => {
      const avance = calcAvance(p.id);
      const venc = isVencido(p.fechaFin, p.estado);
      const tareas = data.tareas.filter(t => t.proyecto === p.id);
      return `
      <div class="drill-proy-card" style="background:var(--surface-2);border-radius:var(--r);margin-bottom:6px;border:1px solid var(--border)">
        <div class="row-header drill-proy-header" data-drill-p="${p.id}" style="cursor:pointer;padding:10px 12px">
          <span class="row-toggle"><i class="ti ti-chevron-right dp-chev" style="font-size:12px;color:var(--text-3)"></i></span>
          <i class="ti ti-clipboard-list row-icon" style="color:var(--teal)" aria-hidden="true"></i>
          <span class="row-name">${esc(p.nombre)}</span>
          <span class="row-meta">
            ${empBadge(p.empresa)}
            ${p.responsable?`<span class="bdg bdg-resp">${esc(p.responsable)}</span>`:''}
            ${p.estado?`<span class="bdg ${statusClass(p.estado)}">${esc(p.estado)}</span>`:''}
            ${venc?`<span class="bdg s-vencido">⚠ Vencido</span>`:''}
            <span class="bdg bdg-empresa" style="opacity:0.7">${tareas.length} tarea${tareas.length!==1?'s':''}</span>
            <div class="row-actions" style="opacity:1">
              <button class="row-act-btn" data-edit-p="${p.id}" onclick="event.stopPropagation();openModal('proyecto','${p.id}')"><i class="ti ti-edit"></i></button>
              <button class="row-act-btn del" data-del-p="${p.id}" onclick="event.stopPropagation();confirmDelete('proyecto','${p.id}')"><i class="ti ti-trash"></i></button>
            </div>
          </span>
        </div>
        ${avance>0?`<div class="progress-bar" style="margin:0 12px"><div class="progress-fill" style="width:${avance}%"></div></div>`:''}
        <div class="drill-task-panel" id="drill-p-${p.id}" style="display:none"></div>
      </div>`;
    }).join('')}
  </div>`;
  
  // Wire proyecto drill-down
  container.querySelectorAll('.drill-proy-header').forEach(header => {
    const pId = header.dataset.drillP;
    const card = header.closest('.drill-proy-card');
    const panel = card.querySelector('.drill-task-panel');
    const chevron = header.querySelector('.dp-chev');
    header.addEventListener('click', ev => {
      if (ev.target.closest('.row-act-btn')) return;
      const open = panel.style.display !== 'none' && panel.style.display !== '';
      if (open) {
        panel.style.display = 'none';
        chevron.style.transform = '';
      } else {
        panel.style.display = 'block';
        chevron.style.transform = 'rotate(90deg)';
        renderProyectoTareas(pId, panel);
      }
    });
  });
}

function renderProyectoTareas(pId, container) {
  const tareas = data.tareas.filter(t => t.proyecto === pId);
  if (!tareas.length) {
    container.innerHTML = '<div class="empty-state" style="padding:10px 16px;font-size:12px">No hay tareas en este proyecto.</div>';
    return;
  }
  container.innerHTML = `<div style="padding:6px 12px 10px;border-top:1px solid var(--border)">
    ${tareas.map(t => {
      const tv = isVencido(t.fechaFin, t.estado);
      return `
      <div style="display:flex;align-items:center;gap:8px;padding:8px 10px;background:var(--surface);border-radius:var(--r);margin-bottom:4px;border:1px solid var(--border)">
        <i class="ti ti-checkbox" style="color:#E09030;flex-shrink:0" aria-hidden="true"></i>
        <span style="flex:1;font-size:13px;font-weight:500">${esc(t.nombre)}</span>
        <span class="row-meta" style="gap:4px">
          ${t.asignada?`<span class="bdg bdg-resp">${esc(t.asignada)}</span>`:''}
          ${t.prioridad?`<span class="bdg bdg-prio">${esc(t.prioridad)}</span>`:''}
          ${t.estado?`<span class="bdg ${statusClass(t.estado)}">${esc(t.estado)}</span>`:''}
          ${tv?`<span class="bdg s-vencido">⚠</span>`:''}
          <div class="row-actions" style="opacity:1">
            <button class="row-act-btn" onclick="openModal('tarea','${t.id}')"><i class="ti ti-edit"></i></button>
            <button class="row-act-btn del" onclick="confirmDelete('tarea','${t.id}')"><i class="ti ti-trash"></i></button>
          </div>
        </span>
      </div>`;
    }).join('')}
  </div>`;
}

/* ─── Estrategia tab ─────────────────────────────── */
function renderEstrategiaTab() {
  const el = document.getElementById('estrategia-list');
  if (!el) return;
  syncEmpresaFilters(); // actualizar filtros con usuarios actuales
  const fEmp  = (document.getElementById('filt-e-empresa')||{}).value||'';
  const fResp = (document.getElementById('filt-e-responsable')||{}).value||'';
  const fEst  = (document.getElementById('filt-e-estado')||{}).value||'';
  let activas = getEstrategiasVisibles().filter(e=>e.nombre);
  if (fEmp)  activas = activas.filter(e=>e.empresa===fEmp);
  if (fResp) activas = activas.filter(e=>e.responsable===fResp);
  if (fEst)  activas = activas.filter(e=>e.estado===fEst);
  if (!activas.length) { el.innerHTML='<div class="empty-state">No hay estrategias que coincidan.</div>'; return; }
  el.innerHTML = activas.map(e=>{
    const proys = getProyectosVisibles().filter(p=>p.estrategia===e.id);
    return `
    <div class="estrat-card estrat-drillable" data-drill-e="${e.id}">
      <div class="row-header" style="cursor:pointer" title="Ver proyectos de esta estrategia">
        <span class="row-toggle"><i class="ti ti-chevron-right" style="font-size:13px;color:var(--text-3)"></i></span>
        <i class="ti ti-target row-icon" style="color:var(--purple)" aria-hidden="true"></i>
        <span class="row-name">${esc(e.nombre)}</span>
        <span class="row-meta">
          ${empBadge(e.empresa)}
          ${e.responsable?`<span class="bdg bdg-resp">${esc(e.responsable)}</span>`:''}
          ${e.estado?`<span class="bdg ${statusClass(e.estado)}">${esc(e.estado)}</span>`:''}
          ${e.fecha?`<span class="bdg bdg-date">${fmtDate(e.fecha)}</span>`:''}
          <span class="bdg bdg-empresa" style="opacity:0.7">${proys.length} proyecto${proys.length!==1?'s':''}</span>
          <div class="row-actions" style="opacity:1">
            ${currentRole==='admin'?`<button class="row-act-btn" data-edit-e="${e.id}"><i class="ti ti-edit" aria-hidden="true"></i></button>
            <button class="row-act-btn del" data-del-e="${e.id}"><i class="ti ti-trash" aria-hidden="true"></i></button>`:''}
          </div>
        </span>
      </div>
      <div class="drill-panel" id="drill-e-${e.id}" style="display:none"></div>
    </div>`;
  }).join('');
  
  // Wire drill-down: click row → toggle proyectos panel
  el.querySelectorAll('.estrat-drillable').forEach(card => {
    const eId = card.dataset.drillE;
    const header = card.querySelector('.row-header');
    const panel = card.querySelector('.drill-panel');
    const chevron = card.querySelector('.ti-chevron-right');
    header.addEventListener('click', ev => {
      if (ev.target.closest('.row-act-btn')) return;
      const open = panel.style.display !== 'none' && panel.style.display !== '';
      if (open) {
        panel.style.display = 'none';
        chevron.style.transform = '';
      } else {
        panel.style.display = 'block';
        chevron.style.transform = 'rotate(90deg)';
        renderEstrategiaProyectos(eId, panel);
      }
    });
  });
  
  el.querySelectorAll('[data-edit-e]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();openModal('estrategia',b.dataset.editE);}));
  el.querySelectorAll('[data-del-e]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();confirmDelete('estrategia',b.dataset.delE);}));
}

/* ─── Config tab ─────────────────────────────────── */
function renderConfig() {
  ['empresas','personas'].forEach(type => {
    const el = document.getElementById(type+'-chips');
    if (!el) return;
    el.innerHTML = data[type].map((v,i)=>
      `<span class="chip">${esc(v)}<button data-del="${type}:${i}" aria-label="Eliminar ${esc(v)}">×</button></span>`
    ).join('');
    el.querySelectorAll('[data-del]').forEach(b=>b.addEventListener('click',()=>{
      const [t,i] = b.dataset.del.split(':');
      data[t].splice(+i,1);
      saveData(); render();
    }));
  });
}

/* ─── Delete ─────────────────────────────────────── */
function confirmDelete(type, id) {
  if (type==='estrategia' && currentRole!=='admin') {
    alert('No tienes permisos para eliminar estrategias.');
    return;
  }
  const msg = {
    estrategia: '¿Eliminar esta estrategia? Se eliminarán también sus proyectos y tareas asociadas.',
    proyecto: '¿Eliminar este proyecto y todas sus tareas?',
    tarea: '¿Eliminar esta tarea?',
  }[type];
  if (!confirm(msg)) return;

  // Asegurar que los arrays existen antes de filtrar
  if (!Array.isArray(data.estrategias)) data.estrategias = Object.values(data.estrategias||{});
  if (!Array.isArray(data.proyectos))   data.proyectos   = Object.values(data.proyectos||{});
  if (!Array.isArray(data.tareas))      data.tareas      = Object.values(data.tareas||{});
  if (!Array.isArray(data.eventos))     data.eventos     = Object.values(data.eventos||{});

  let tareasEliminadasIds = [];

  if (type==='estrategia') {
    const pIds = data.proyectos.filter(p=>p.estrategia===id).map(p=>p.id);
    tareasEliminadasIds = data.tareas.filter(t=>pIds.includes(t.proyecto)).map(t=>t.id);
    data.tareas      = data.tareas.filter(t=>!pIds.includes(t.proyecto));
    data.proyectos   = data.proyectos.filter(p=>p.estrategia!==id);
    data.estrategias = data.estrategias.filter(e=>e.id!==id);
  } else if (type==='proyecto') {
    tareasEliminadasIds = data.tareas.filter(t=>t.proyecto===id).map(t=>t.id);
    data.tareas    = data.tareas.filter(t=>t.proyecto!==id);
    data.proyectos = data.proyectos.filter(p=>p.id!==id);
  } else {
    tareasEliminadasIds = [id];
    data.tareas = data.tareas.filter(t=>t.id!==id);
  }

  // Eliminar los eventos de agenda vinculados a las tareas borradas
  if (tareasEliminadasIds.length) {
    data.eventos = data.eventos.filter(e => !tareasEliminadasIds.includes(e._tareaId));
  }

  saveData();
  logAction('ELIMINAR', type, id);
  showToast('Eliminado correctamente');
}

/* ─── Modal ──────────────────────────────────────── */
const ESTADOS_FULL  = ['En Curso','En Pausa','Planificación','Cerrado','Descartado'];
const ESTADOS_TAREA = ['En Curso','En Pausa','Planificación','Cerrado'];
const PRIORIDADES   = ['Alta','Media','Baja'];

function optList(list, cur, valKey) {
  return list.map(x=>{
    const val   = valKey ? x[valKey] : x;
    const label = valKey ? (x.nombre||x[valKey]) : x;
    return `<option value="${esc(val)}"${cur===val?' selected':''}>${esc(label)}</option>`;
  }).join('');
}

function openModal(type, id, parentId) {
  if (type==='estrategia' && currentRole!=='admin') {
    alert('No tienes permisos para crear o editar estrategias.');
    return;
  }
  modalMeta = { type, id, parentId };
  let item = null;
  if (id) {
    if (type==='estrategia') item = data.estrategias.find(e=>e.id===id);
    else if (type==='proyecto') item = data.proyectos.find(p=>p.id===id);
    else item = data.tareas.find(t=>t.id===id);
  }

  const titles = { estrategia:'estrategia', proyecto:'proyecto', tarea:'tarea' };
  document.getElementById('modal-title').textContent = (id?'Editar ':'Nueva ')+titles[type];

  let body = '';
  if (type==='estrategia') {
    body = `
      <div class="form-group"><label>Nombre *</label><input id="f-nombre" value="${esc(item?.nombre||'')}" placeholder="Ej. Estrategia de expansión" autofocus></div>
      <div class="form-row">
        <div class="form-group"><label>Empresa</label><select id="f-empresa"><option value="">—</option>${optList(getUserEmpresas(),item?.empresa||'')}</select></div>
        <div class="form-group"><label>Responsable</label><select id="f-responsable"><option value="">—</option>${optListUsuarios(item?.responsable||'')}</select></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Estado</label><select id="f-estado"><option value="">—</option>${optList(ESTADOS_FULL,item?.estado||'')}</select></div>
        <div class="form-group"><label>Fecha</label><input type="date" id="f-fecha" value="${esc(item?.fecha||'')}"></div>
      </div>
      <div class="form-group"><label>Detalle / contexto</label><textarea id="f-detalle" placeholder="Descripción, objetivos…">${esc(item?.detalle||'')}</textarea></div>`;
  } else if (type==='proyecto') {
    const defEmpP = item?.empresa || '';
    const estIniciales = defEmpP
      ? data.estrategias.filter(e=>e.nombre && e.empresa===defEmpP)
      : data.estrategias.filter(e=>e.nombre);
    body = `
      <div class="form-group"><label>Nombre *</label><input id="f-nombre" value="${esc(item?.nombre||'')}" placeholder="Nombre del proyecto" autofocus></div>
      <div class="form-row">
        <div class="form-group"><label>Empresa</label>
          <select id="f-empresa" onchange="_filtrarEstrategiasProyecto()">
            <option value="">—</option>
            ${optList(getUserEmpresas(), defEmpP)}
          </select>
        </div>
        <div class="form-group"><label>Estrategia vinculada</label>
          <select id="f-estrategia">
            <option value="">Sin estrategia</option>
            ${estIniciales.map(e=>`<option value="${e.id}" ${item?.estrategia===e.id?'selected':''}>${esc(e.nombre)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Responsable</label><select id="f-responsable"><option value="">—</option>${optListUsuarios(item?.responsable||'')}</select></div>
        <div class="form-group"><label>Estado</label><select id="f-estado"><option value="">—</option>${optList(ESTADOS_FULL,item?.estado||'')}</select></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Prioridad</label><select id="f-prioridad"><option value="">—</option>${optList(PRIORIDADES,item?.prioridad||'')}</select></div>
        <div class="form-group"><label>Fecha inicio</label><input type="date" id="f-fecha-inicio" value="${esc(item?.fechaInicio||'')}"></div>
      </div>
      <div class="form-group"><label>Fecha fin est.</label><input type="date" id="f-fecha-fin" value="${esc(item?.fechaFin||'')}"></div>
      <div class="form-group"><label>Descripción / objetivo</label><textarea id="f-descripcion" placeholder="Objetivo del proyecto…">${esc(item?.descripcion||'')}</textarea></div>`;
  } else {
    const defP = parentId||item?.proyecto||(getProyectosVisibles()[0]||{}).id||'';
    const defEmp = item?.empresa || (getProyectosVisibles().find(p=>p.id===defP)||{}).empresa || '';
    const proyIniciales = defEmp
      ? getProyectosVisibles().filter(p=>p.empresa===defEmp)
      : getProyectosVisibles();
    body = `
      <div class="form-group"><label>Nombre *</label><input id="f-nombre" value="${esc(item?.nombre||'')}" placeholder="Nombre de la tarea" autofocus></div>
      <div class="form-row">
        <div class="form-group"><label>Empresa</label>
          <select id="f-t-empresa" onchange="_filtrarProyectosTarea()">
            <option value="">— Todas —</option>
            ${optList(getUserEmpresas(), defEmp)}
          </select>
        </div>
        <div class="form-group"><label>Proyecto</label>
          <select id="f-proyecto">
            <option value="">— Sin proyecto —</option>
            ${proyIniciales.map(p=>`<option value="${p.id}" ${defP===p.id?'selected':''}>${esc(p.nombre)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Asignada a</label><select id="f-asignada"><option value="">—</option>${optListUsuarios(item?.asignada||'')}</select></div>
        <div class="form-group"><label>Prioridad</label><select id="f-prioridad"><option value="">—</option>${optList(PRIORIDADES,item?.prioridad||'')}</select></div>
      </div>
      <div class="form-group"><label>Estado</label><select id="f-estado"><option value="">—</option>${optList(ESTADOS_TAREA,item?.estado||'')}</select></div>
      <div class="form-row">
        <div class="form-group"><label>Fecha inicio</label><input type="date" id="f-fecha-inicio" value="${esc(item?.fechaInicio||'')}"></div>
        <div class="form-group"><label>Fecha fin</label><input type="date" id="f-fecha-fin" value="${esc(item?.fechaFin||'')}"></div>
      </div>
      <div class="form-group">
        <label>Fecha próxima acción</label>
        <input type="date" id="f-t-fechaProximaAccion" value="${esc(item?.fechaProximaAccion||'')}">
        <p style="font-size:11px;color:var(--muted);margin:4px 0 0;"><i class="ti ti-calendar-event" style="font-size:12px;"></i> Si la indicas, se crea automáticamente un evento en la Agenda para hacer seguimiento de esta tarea.</p>
      </div>
      <div class="form-group"><label>Comentarios / resultado</label><textarea id="f-comentarios" placeholder="Notas, resultados…">${esc(item?.comentarios||'')}</textarea></div>`;
  }

  document.getElementById('modal-body').innerHTML = body;
  document.getElementById('modal-bg').style.display = 'flex';
  setTimeout(()=>{ const f=document.querySelector('#modal-body input'); if(f)f.focus(); },50);

  // Filtro empresa→estrategia en proyecto: gestionado por _filtrarEstrategiasProyecto() via onchange
  // Filtro empresa→proyecto en tarea: gestionado por _filtrarProyectosTarea() via onchange
}

function closeModal() {
  _modalCustomCallback = null;
  document.getElementById('modal-bg').style.display = 'none';
  document.getElementById('modal-body').innerHTML = '';
  modalMeta = {};
}

function saveModal() {
  // Si hay callback custom (usuario, evento, OKR), ejecutarlo y salir
  if (_modalCustomCallback) { _modalCustomCallback(); return; }

  const { type, id, parentId } = modalMeta;
  const nombre = (document.getElementById('f-nombre')||{}).value?.trim()||'';
  if (!nombre) { alert('El nombre es obligatorio.'); return; }

  if (type==='estrategia') {
    const obj = { id:id||uid(), nombre,
      empresa: document.getElementById('f-empresa')?.value||'',
      responsable: document.getElementById('f-responsable')?.value||'',
      estado: document.getElementById('f-estado')?.value||'',
      fecha: document.getElementById('f-fecha')?.value||'',
      detalle: document.getElementById('f-detalle')?.value||'',
    };
    if (id) { const i=data.estrategias.findIndex(e=>e.id===id); data.estrategias[i]=obj; }
    else data.estrategias.push(obj);
  } else if (type==='proyecto') {
    const estId = document.getElementById('f-estrategia')?.value||'';
    const obj = { id:id||uid(), nombre, estrategia:estId,
      empresa: document.getElementById('f-empresa')?.value||'',
      responsable: document.getElementById('f-responsable')?.value||'',
      estado: document.getElementById('f-estado')?.value||'',
      prioridad: document.getElementById('f-prioridad')?.value||'',
      fechaInicio: document.getElementById('f-fecha-inicio')?.value||'',
      fechaFin: document.getElementById('f-fecha-fin')?.value||'',
      descripcion: document.getElementById('f-descripcion')?.value||'',
    };
    if (id) { const i=data.proyectos.findIndex(p=>p.id===id); data.proyectos[i]=obj; }
    else { data.proyectos.push(obj); if(estId) expanded['e_'+estId]=true; }
  } else {
    const pId = document.getElementById('f-proyecto')?.value||parentId||'';
    const obj = { id:id||uid(), nombre, proyecto:pId,
      empresa:  document.getElementById('f-t-empresa')?.value||'',
      asignada: document.getElementById('f-asignada')?.value||'',
      estado: document.getElementById('f-estado')?.value||'',
      prioridad: document.getElementById('f-prioridad')?.value||'',
      fechaInicio: document.getElementById('f-fecha-inicio')?.value||'',
      fechaFin: document.getElementById('f-fecha-fin')?.value||'',
      fechaProximaAccion: document.getElementById('f-t-fechaProximaAccion')?.value||'',
      comentarios: document.getElementById('f-comentarios')?.value||'',
    };
    if (id) { const i=data.tareas.findIndex(t=>t.id===id); data.tareas[i]=obj; }
    else { data.tareas.push(obj); if(pId) expanded['p_'+pId]=true; }

    // Crear/actualizar/eliminar evento de agenda vinculado a la fecha de próxima acción
    if (!Array.isArray(data.eventos)) data.eventos = [];
    const evId = 'ev_tarea_' + obj.id; // id determinista y estable por tarea
    if (obj.fechaProximaAccion) {
      obj._eventoAgendaId = evId;
      const proy = (data.proyectos||[]).find(p=>p.id===obj.proyecto);
      const eventoAgenda = {
        id: evId,
        titulo: '[Tarea] ' + obj.nombre + (proy ? ' — ' + proy.nombre : ''),
        fecha: obj.fechaProximaAccion,
        hora: '',
        empresa: obj.empresa || '',
        responsable: obj.asignada || '',
        estado: 'Pendiente',
        notas: 'Próxima acción de la tarea: ' + obj.nombre,
        _tareaId: obj.id
      };
      const evIdx = data.eventos.findIndex(e => e.id === evId);
      if (evIdx >= 0) data.eventos[evIdx] = eventoAgenda;
      else data.eventos.push(eventoAgenda);
    } else {
      delete obj._eventoAgendaId;
      const evIdx = data.eventos.findIndex(e => e.id === evId);
      if (evIdx >= 0) data.eventos.splice(evIdx, 1);
    }
  }

  saveData();
  closeModal();
  render();
  showToast('Guardado correctamente');
}

/* ─── Export / Import ────────────────────────────── */
function exportData() {
  const blob = new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `holding-${new Date().toISOString().slice(0,10)}.json`;
  a.click();
}
function importData(file) {
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const parsed = JSON.parse(e.target.result);
      if (!parsed.estrategias||!parsed.proyectos||!parsed.tareas) throw new Error('Formato inválido');
      data = parsed;
      saveData(); render();
      showToast('Datos importados');
    } catch(err) { alert('Error al importar: '+err.message); }
  };
  reader.readAsText(file);
}

/* ─── Full render ────────────────────────────────── */
function renderDashboard() {
  syncEmpresaFilters(); // asegura que el selector de responsable tenga usuarios
  renderKPI();
  renderDashTables();
  renderCharts();
}

function render() {
  applyRoleUI();
  syncEmpresaFilters();
  renderDashboard();
  renderTree();
  renderEstrategiaTab();
  renderProyectosTab();
  renderTareasTab();
  renderConfig();
  renderDriveLinks();
  renderUsuariosConfig();
}

/* ─── Tab switching ──────────────────────────────── */
const CONFIG_SUBTABS = ['configuracion','config-drive'];

function switchTab(tab) {
  document.querySelectorAll('.nav-item:not(.nav-item-parent)').forEach(n=>n.classList.toggle('active', n.dataset.tab===tab));
  document.querySelectorAll('.nav-subitem').forEach(n=>n.classList.toggle('active', n.dataset.tab===tab));
  document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active', p.id==='tab-'+tab));

  // Grupo "Configuración": resaltar el toggle y mantener el submenú abierto
  // cuando estamos en cualquiera de sus dos subpáginas.
  const navGroupConfig = document.getElementById('nav-group-config');
  const navConfigToggle = document.getElementById('nav-config-toggle');
  if (navGroupConfig && navConfigToggle) {
    const isConfigSubtab = CONFIG_SUBTABS.includes(tab);
    navConfigToggle.classList.toggle('active', isConfigSubtab);
    if (isConfigSubtab) navGroupConfig.classList.add('open');
  }

  currentTab = tab;
  if (tab==='dashboard')     renderDashboard();
  if (tab==='proyectos')     renderProyectosTab();
  if (tab==='tareas')        renderTareasTab();
  if (tab==='estrategia')    renderEstrategiaTab();
  if (tab==='agenda')        { initAgenda(); renderAgenda(); }
  if (tab==='okrs')          { initOKRFilters(); renderOKRs(); }
  if (tab==='historial')     renderHistorial();
  if (tab==='configuracion') { renderConfig(); renderPrescriptores(); renderUsuariosConfig(); }
  if (tab==='config-drive')  { renderDriveLinks(); }
  if (tab==='crm')           { renderCRM(); }
  if (tab==='documentacion') renderDocumentacion();
  if (tab==='mya') { renderMyADashboard(); renderMyAPipeline(); renderMyAConfig(); renderMyASubadvisor(); }
}

/* ─── Init ───────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  loadData();
  render();

  // Firebase
  initFirebase();

  /* Navigation */
  document.querySelectorAll('.nav-item:not(.nav-item-parent)').forEach(n=>n.addEventListener('click',()=>switchTab(n.dataset.tab)));

  /* Submenú de Configuración (Empresas/Usuarios · Drive/Manuales/Procesos) */
  document.querySelectorAll('.nav-subitem').forEach(n=>n.addEventListener('click',()=>switchTab(n.dataset.tab)));
  document.getElementById('nav-config-toggle')?.addEventListener('click',()=>{
    document.getElementById('nav-group-config')?.classList.toggle('open');
  });

  /* Quick-nav buttons (sidebar desktop) */
  document.querySelectorAll('.quicknav-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  /* Mobile nav buttons */
  document.querySelectorAll('.mob-nav-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  /* Mobile top bar — botón Inicio */
  document.querySelectorAll('.mobile-topbar-inicio').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  document.getElementById('mob-btn-estrategia')?.addEventListener('click',()=>{ switchTab('estrategia'); setTimeout(()=>openModal('estrategia',null),50); });
  document.getElementById('mob-btn-proyecto')?.addEventListener('click',()=>{ switchTab('proyectos'); setTimeout(()=>openModal('proyecto',null),50); });
  document.getElementById('mob-btn-tarea')?.addEventListener('click',()=>{ switchTab('tareas'); setTimeout(()=>openModal('tarea',null),50); });

  /* Create buttons in sidebar — open modal directly */
  document.getElementById('btn-new-estrategia')?.addEventListener('click',()=>{ switchTab('estrategia'); setTimeout(()=>openModal('estrategia',null),50); });
  document.getElementById('btn-new-proyecto')?.addEventListener('click',()=>{ switchTab('proyectos'); setTimeout(()=>openModal('proyecto',null),50); });
  document.getElementById('btn-new-tarea')?.addEventListener('click',()=>{ switchTab('tareas'); setTimeout(()=>openModal('tarea',null),50); });

  /* M&A */
  document.getElementById('btn-new-mya')?.addEventListener('click',()=>{ switchTab('mya'); setTimeout(()=>openModalMyAPipeline(null),50); });
  document.getElementById('btn-new-mya-pipeline')?.addEventListener('click',()=>openModalMyAPipeline(null));
  document.getElementById('btn-new-mya-inversor')?.addEventListener('click',()=>openModalMyAInversor(null));
  document.getElementById('btn-new-mya-subadvisor')?.addEventListener('click',()=>openModalMyASubadvisor(null));
  document.getElementById('mya-pipe-filter-tier')?.addEventListener('change', renderMyAPipeline);

  /* Estrategia tab button */
  document.getElementById('btn-add-strat')?.addEventListener('click',()=>openModal('estrategia',null));

  /* Proyectos tab button */
  document.getElementById('btn-add-proyecto-page')?.addEventListener('click',()=>openModal('proyecto',null));

  /* Tareas tab button */
  document.getElementById('btn-add-tarea-page')?.addEventListener('click',()=>openModal('tarea',null));

  /* Filters — dashboard */
  document.getElementById('filter-empresa-dash')?.addEventListener('change',()=>renderDashboard());
  document.getElementById('filter-resp-dash')?.addEventListener('change',()=>renderDashTables());
  document.getElementById('filter-empresa')?.addEventListener('change',()=>renderTree());
  document.getElementById('filter-estado')?.addEventListener('change',()=>renderTree());

  /* Filters — Estrategia tab */
  ['filt-e-empresa','filt-e-responsable','filt-e-estado'].forEach(id=>{
    document.getElementById(id)?.addEventListener('change',()=>renderEstrategiaTab());
  });
  /* Filters — Proyectos tab */
  ['filt-p-empresa','filt-p-responsable','filt-p-estado','filt-p-prioridad'].forEach(id=>{
    document.getElementById(id)?.addEventListener('change',()=>renderProyectosTab());
  });
  /* Filters — Tareas tab */
  ['filt-t-empresa','filt-t-responsable','filt-t-estado','filt-t-prioridad'].forEach(id=>{
    document.getElementById(id)?.addEventListener('change',()=>renderTareasTab());
  });

  /* Expand/collapse */
  document.getElementById('btn-expand-all')?.addEventListener('click',()=>{
    data.estrategias.forEach(e=>expanded['e_'+e.id]=true);
    data.proyectos.forEach(p=>expanded['p_'+p.id]=true);
    renderTree();
  });
  document.getElementById('btn-collapse-all')?.addEventListener('click',()=>{
    data.estrategias.forEach(e=>expanded['e_'+e.id]=false);
    data.proyectos.forEach(p=>expanded['p_'+p.id]=false);
    renderTree();
  });

  /* Modal */
  document.getElementById('modal-close').addEventListener('click',closeModal);
  document.getElementById('modal-cancel').addEventListener('click',closeModal);
  document.getElementById('modal-save').addEventListener('click',saveModal);
  // Modal NO se cierra al hacer click fuera — solo con Cancelar o Guardar
  document.addEventListener('keydown',e=>{
    // Escape desactivado — usar botón Cancelar para cerrar el modal
    if (e.key==='Enter'&&e.ctrlKey&&document.getElementById('modal-bg').style.display!=='none') saveModal();
  });

  /* Config inputs */
  ['empresa','persona'].forEach(type=>{
    document.getElementById('btn-add-'+type).addEventListener('click',()=>{
      const inp = document.getElementById('new-'+type);
      const v = inp.value.trim();
      const key = type+'s';
      if (v && !data[key].includes(v)) { data[key].push(v); saveData(); render(); inp.value=''; }
    });
    document.getElementById('new-'+type).addEventListener('keydown',e=>{ if(e.key==='Enter') document.getElementById('btn-add-'+type).click(); });
  });

  /* Export/Import/Reset — hidden from UI but kept for data safety */
  const btnExport = document.getElementById('btn-export');
  const btnImport = document.getElementById('btn-import');
  const btnReset  = document.getElementById('btn-reset');
  if (btnExport) btnExport.addEventListener('click',exportData);
  if (btnImport) btnImport.addEventListener('change',e=>{ if(e.target.files[0]) importData(e.target.files[0]); });
  if (btnReset)  btnReset.addEventListener('click',()=>{
    if (!confirm('¿Restaurar datos de demo? Se perderán los cambios actuales.')) return;
    data = JSON.parse(JSON.stringify(DEFAULT_DATA));
    expanded = {};
    saveData(); render();
    showToast('Datos de demo restaurados');
  });
});


/* ═══════════════════════════════════════════════════
   VARIABLES GLOBALES AUTH + ROLES
   ═══════════════════════════════════════════════════ */

let fbAuth = null;
let currentUser = null;
let currentRole = 'viewer';
let currentUserEmpresas = [];
let currentUserAccesoMyA = false; // permiso propio para el módulo M&A, independiente de las empresas asignadas
let currentUserAccesoCRM = false; // permiso propio para el módulo CRM, independiente de las empresas asignadas
let currentUserNombre = ''; // nombre del usuario logueado, para filtrar "sus" tareas/contactos en Agenda

const PERMS = {
  admin:  { canEdit:true,  canDelete:true,  canConfig:true,  canStrategy:true,  canUsers:true  },
  editor: { canEdit:true,  canDelete:false, canConfig:false, canStrategy:false, canUsers:false },
  viewer: { canEdit:false, canDelete:false, canConfig:false, canStrategy:false, canUsers:false }
};
function can(perm) { return PERMS[currentRole]?.[perm] || false; }

function getUserEmpresas() {
  if (currentRole === 'admin') return data.empresas || [];
  if (!currentUserEmpresas?.length) return [];
  return (data.empresas || []).filter(e => currentUserEmpresas.includes(e));
}
function getEstrategiasVisibles() {
  if (currentRole === 'admin') return data.estrategias || [];
  return (data.estrategias || []).filter(e => getUserEmpresas().includes(e.empresa));
}
function getProyectosVisibles() {
  if (currentRole === 'admin') return data.proyectos || [];
  return (data.proyectos || []).filter(p => getUserEmpresas().includes(p.empresa));
}
function getTareasVisibles() {
  if (currentRole === 'admin') return data.tareas || [];
  const ids = getProyectosVisibles().map(p=>p.id);
  return (data.tareas || []).filter(t => ids.includes(t.proyecto));
}

/* ═══════════════════════════════════════════════════
   FIREBASE COMPAT INIT
   ═══════════════════════════════════════════════════ */

async function initFirebase() {
  try {
    if (FIREBASE_CONFIG.apiKey === 'TU_API_KEY') { console.warn('Firebase no configurado'); return; }
    firebase.initializeApp(FIREBASE_CONFIG);
    const db   = firebase.database();
    const auth = firebase.auth();
    fbAuth = auth;

    // FORZAR que la sesión NO persista entre recargas de página
    // SESSION = solo dura mientras el tab esté abierto
    await auth.setPersistence(firebase.auth.Auth.Persistence.SESSION);

    // Cerrar cualquier sesión activa al cargar la app
    // Esto garantiza que siempre se pida login al recargar
    await auth.signOut();

    fbConnected = true;
    const holdingRef = db.ref('holding-data');
    fbRef = holdingRef;

    holdingRef.on('value', snap => {
      const val = snap.val();
      if (val) {
        data = val;
        dataFirebaseLoaded = true;
        dataFirebaseLoaded = true; // Firebase tiene datos reales
        // Normalizar: Firebase puede devolver objetos en vez de arrays
        // cuando los arrays se almacenaron con índices numéricos
        const toArray = v => {
          if (!v) return [];
          if (Array.isArray(v)) return v.filter(Boolean);
          return Object.values(v).filter(Boolean);
        };
        data.estrategias = toArray(data.estrategias);
        data.proyectos   = toArray(data.proyectos);
        data.tareas      = toArray(data.tareas);
        data.eventos     = toArray(data.eventos);
        data.okrs        = toArray(data.okrs);
        data.visitas     = toArray(data.visitas);
        data.empresas    = toArray(data.empresas);
        data.contactos      = toArray(data.contactos);
        data.prescriptores  = toArray(data.prescriptores);
        data.contactos      = toArray(data.contactos);
        data.prescriptores  = toArray(data.prescriptores);
        if (!data.driveLinks) data.driveLinks = {
          "Inmensia Gestion": "https://drive.google.com/drive/folders/14OP9w6qSek27sBthbX8rm9CIqC61evbn",
          "Grupo Moore Market": "https://drive.google.com/drive/folders/1cFCO9tejfbxhU7pxrKVhGW75fuc4PveN"
        };
        if (!data.usuarios) data.usuarios = {};
        if (!data.prescriptores || !data.prescriptores.length) {
          data.prescriptores = [
  {
    "nombre": "Fernando Urrutia",
    "rol": "Autónomo",
    "zona": "Norte (Cantabria, País Vasco, Asturias y Galicia)",
    "telefono": "673185375",
    "email": "furrutia@grupovisalia.com",
    "propuestaEnviada": "SÍ",
    "obs": "Demo realizada junto con Alfredo Gargallo. Mario envía propuesta para MM."
  },
  {
    "nombre": "Sergio Moreu",
    "rol": "Autónomo",
    "zona": "Catalunya y Aragón",
    "telefono": "664416430",
    "email": "smoreu@grupovisalia.com",
    "propuestaEnviada": "SÍ",
    "obs": ""
  },
  {
    "nombre": "José Antonio Alzaga",
    "rol": "Empleado",
    "zona": "Castilla y León",
    "telefono": "692142557",
    "email": "jaalzaga@grupovisalia.com",
    "propuestaEnviada": "NO",
    "obs": "Pendiente de que Mario le presente la propuesta."
  },
  {
    "nombre": "Alfredo Gargallo",
    "rol": "Empleado",
    "zona": "Cargo intermedio",
    "telefono": "658950335",
    "email": "agargallo@grupovisalia.com",
    "propuestaEnviada": "NO",
    "obs": "Demo realizada de Aifink. Muy buena impresión."
  },
  {
    "nombre": "Ángel / Javier",
    "rol": "Autónomo",
    "zona": "Madrid",
    "telefono": "",
    "email": "atello@grupovisalia.com",
    "propuestaEnviada": "NO",
    "obs": "200 AAFF, media 40 CCPP. Posible proveedor Marketplace."
  },
  {
    "nombre": "Clemente Gálve",
    "rol": "Director Comercial Norte-Centro",
    "zona": "Todas",
    "telefono": "626315317",
    "email": "cgalve@grupovisalia.com",
    "propuestaEnviada": "",
    "obs": "Director comercial en contacto con Mariano."
  },
  {
    "nombre": "Iñaki (Equipo Urrutia)",
    "rol": "50% Visalia / 50% Urrutia",
    "zona": "Álava",
    "telefono": "686403478",
    "email": "igaldos@grupovisalia.com",
    "propuestaEnviada": "",
    "obs": ""
  },
  {
    "nombre": "Ángel (Equipo Urrutia)",
    "rol": "Autónomo",
    "zona": "Asturias y Huelva",
    "telefono": "605919923",
    "email": "avazquez@grupovisalia.com",
    "propuestaEnviada": "",
    "obs": ""
  },
  {
    "nombre": "Eufemia Vigo",
    "rol": "Delegada Comercial",
    "zona": "Madrid / Levante",
    "telefono": "669074954",
    "email": "evigo@grupovisalia.com",
    "propuestaEnviada": "",
    "obs": "AAFF con 1.000 CCPP en Levante. Demo muy satisfactoria."
  }
];
          fbRef.child('prescriptores').set(data.prescriptores);
        }
        // Seed prescriptores Visalia si no existen
        if (!data.prescriptores || !data.prescriptores.length) {
          data.prescriptores = [{"nombre": "Fernando Urrutia", "rol": "Autónomo", "zona": "Norte (Cantabria, País Vasco, Asturias y Galicia)", "telefono": "673185375", "email": "furrutia@grupovisalia.com", "propuestaEnviada": "SÍ", "obs": "Demo realizada junto con Alfredo Gargallo. Mario le envía propuesta de colaboración para MM."}, {"nombre": "Sergio Moreu", "rol": "Autónomo", "zona": "Catalunya y Aragón", "telefono": "664416430", "email": "smoreu@grupovisalia.com", "propuestaEnviada": "SÍ", "obs": ""}, {"nombre": "José Antonio Alzaga", "rol": "Empleado", "zona": "Castilla y León", "telefono": "692142557", "email": "jaalzaga@grupovisalia.com", "propuestaEnviada": "NO", "obs": "Pendiente de que Mario le presente la propuesta."}, {"nombre": "Alfredo Gargallo", "rol": "Empleado", "zona": "Cargo intermedio", "telefono": "658950335", "email": "agargallo@grupovisalia.com", "propuestaEnviada": "NO", "obs": "Demo realizada de Aifink y muy buena impresión. Le pasaremos propuesta."}, {"nombre": "Ángel / Javier", "rol": "Autónomo", "zona": "Madrid", "telefono": "", "email": "atello@grupovisalia.com / gmendivil@grupovisalia.com", "propuestaEnviada": "NO", "obs": "Tienen miedos a migración. Tienen 200 AAFF con media de 40 CCPP. Posible proveedor en Marketplace."}, {"nombre": "Clemente Gálve", "rol": "Director Comercial Zona Norte-Centro", "zona": "Todas", "telefono": "626315317", "email": "cgalve@grupovisalia.com", "propuestaEnviada": "", "obs": "Director comercial zona Norte-Centro. En contacto con Mariano, pasa AAFF de confianza."}, {"nombre": "Iñaki (Equipo Urrutia)", "rol": "50% Visalia / 50% empresa Urrutia", "zona": "Álava", "telefono": "686403478", "email": "igaldos@grupovisalia.com", "propuestaEnviada": "", "obs": ""}, {"nombre": "Ángel (Equipo Urrutia)", "rol": "Autónomo", "zona": "Asturias y Huelva", "telefono": "605919923", "email": "avazquez@grupovisalia.com", "propuestaEnviada": "", "obs": ""}, {"nombre": "Eufemia Vigo", "rol": "Delegada Comercial Madrid", "zona": "Madrid / Levante", "telefono": "669074954", "email": "evigo@grupovisalia.com", "propuestaEnviada": "", "obs": "Lleva Levante. AAFF con 1.000 CCPP tentado por otras plataformas. Demo realizada, muy satisfecha."}];
          fbRef.child('prescriptores').set(data.prescriptores);
        }

        // Migrar personas de data.personas a data.usuarios si no existen aún
        // Esto asegura que los responsables históricos aparezcan en la tabla
        if (Array.isArray(data.personas) && data.personas.length) {
          const emailsExistentes = new Set(Object.values(data.usuarios).map(u => u.nombre || u.email));
          let huboMigracion = false;
          data.personas.forEach(nombre => {
            if (!emailsExistentes.has(nombre)) {
              const fakeKey = 'persona_' + nombre.toLowerCase().replace(/[^a-z0-9]/g,'_');
              if (!data.usuarios[fakeKey]) {
                data.usuarios[fakeKey] = {
                  nombre: nombre,
                  email: '',
                  cargo: '',
                  rol: 'viewer',
                  empresas: [],
                  _sinAuth: true // marca que no tiene cuenta Firebase Auth
                };
                huboMigracion = true;
              }
            }
          });
          if (huboMigracion) {
            holdingRef.child('usuarios').set(data.usuarios);
          }
        }
      } else {
        loadData();
      }
      // Solo renderizar si hay sesión activa
      if (currentUser) setTimeout(() => render(), 50);
    });

    // onAuthStateChanged solo actúa tras login manual (el signOut inicial lo pone a null)
    auth.onAuthStateChanged(async user => {
      if (user && currentUser) {
        // Usuario ya autenticado manualmente — cargar rol y mostrar app
        try {
          const snap = await db.ref('holding-data/usuarios/' + user.uid).once('value');
          const ud = snap.val();
          currentRole = ud?.rol || 'viewer';
          currentUserEmpresas = Array.isArray(ud?.empresas) ? ud.empresas : [];
          currentUserAccesoMyA = !!ud?.accesoMyA;
          currentUserAccesoCRM = !!ud?.accesoCRM;
          currentUserNombre = (ud?.nombre && ud.nombre.trim()) ? ud.nombre.trim() : (ud?.email || user.email || '');
        } catch(e) {
          currentRole = 'viewer';
        }
        hideLogin();
        applyRoleUI();
        setTimeout(() => render(), 300);
      } else if (!user) {
        // Sin sesión → mostrar login
        currentUser = null;
        currentRole = 'viewer';
        currentUserEmpresas = [];
        currentUserNombre = '';
        showLogin();
      }
    });

  } catch(e) { console.error('Firebase error:', e); loadData(); render(); }
}

function saveData() {
  // PROTECCIÓN DOBLE: solo guardar si Firebase ya confirmó tener datos
  // Esto evita sobreescribir Firebase con datos vacíos del localStorage
  if (fbConnected && fbRef && !dataFirebaseLoaded) {
    console.warn('saveData bloqueado: Firebase aún no ha cargado datos');
    return;
  }
  const tieneEstrategias = (data.estrategias||[]).length > 0;
  const tieneProyectos   = (data.proyectos||[]).length > 0;
  const tieneEmpresas    = (data.empresas||[]).length > 0;
  const tieneUsuarios    = Object.keys(data.usuarios||{}).length > 0;
  const hayDatos = tieneEstrategias || tieneProyectos || tieneEmpresas || tieneUsuarios;

  // Asegurar que los arrays son arrays antes de guardar
  if (!Array.isArray(data.estrategias)) data.estrategias = Object.values(data.estrategias||{}).filter(Boolean);
  if (!Array.isArray(data.proyectos))   data.proyectos   = Object.values(data.proyectos||{}).filter(Boolean);
  if (!Array.isArray(data.tareas))      data.tareas      = Object.values(data.tareas||{}).filter(Boolean);
  if (!Array.isArray(data.eventos))     data.eventos     = Object.values(data.eventos||{}).filter(Boolean);
  if (!Array.isArray(data.okrs))        data.okrs        = Object.values(data.okrs||{}).filter(Boolean);

  // Guardar en localStorage como fallback
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch(e) {}

  // Guardar en Firebase SOLO si hay datos reales cargados
  if (fbConnected && fbRef) {
    if (!hayDatos) {
      console.warn('saveData: datos vacíos, no se guarda en Firebase para evitar sobreescribir');
      return;
    }
    try { fbRef.set(data); } catch(e) { console.error('Firebase save error:', e); }
    return;
  }
  render();
}

/* ═══════════════════════════════════════════════════
   LOGIN UI
   ═══════════════════════════════════════════════════ */

function showLogin() { document.getElementById('login-screen').style.display='flex'; document.querySelector('.layout').style.display='none'; }
function hideLogin() { document.getElementById('login-screen').style.display='none'; document.querySelector('.layout').style.display='flex'; }

function applyRoleUI() {
  const isAdmin  = currentRole==='admin';
  const isEditor = currentRole==='editor';
  // Ocultar Configuración (grupo completo: Empresas/Usuarios y Drive/Manuales/Procesos) para Editor y Viewer
  const navGroupConfigRole = document.getElementById('nav-group-config');
  if (navGroupConfigRole) navGroupConfigRole.style.display = isAdmin ? '' : 'none';
  const navHistorial = document.getElementById('nav-historial');
  if (navHistorial) navHistorial.style.display = isAdmin ? '' : 'none';
  const btnEst = document.getElementById('btn-new-estrategia');
  if (btnEst) btnEst.style.display = isAdmin ? '' : 'none';
  const btnAddStrat = document.getElementById('btn-add-strat');
  if (btnAddStrat) btnAddStrat.style.display = isAdmin ? '' : 'none';
  const btnProy = document.getElementById('btn-new-proyecto');
  if (btnProy) btnProy.style.display = (isAdmin||isEditor) ? '' : 'none';
  const btnTarea = document.getElementById('btn-new-tarea');
  if (btnTarea) btnTarea.style.display = (isAdmin||isEditor) ? '' : 'none';
  const sidebarUser = document.getElementById('sidebar-user');
  if (sidebarUser) sidebarUser.style.display = 'flex';
  const un = document.getElementById('sidebar-user-name');
  if (un && currentUser) un.textContent = currentUser.email;
  const ur = document.getElementById('sidebar-user-role');
  if (ur) ur.textContent = {admin:'👑 Admin', editor:'✏️ Editor', viewer:'👁 Viewer'}[currentRole] || currentRole;

  // M&A: visible solo para admin o usuarios con el permiso explícito
  // "Acceso M&A" marcado en su ficha (Configuración → Usuarios).
  // No depende del nombre de ninguna empresa, para evitar que un
  // renombrado o borrado accidental de la empresa rompa el acceso.
  const tieneAccesoMyA = isAdmin || currentUserAccesoMyA;
  const quicknavMyA = document.getElementById('quicknav-mya');
  if (quicknavMyA) quicknavMyA.style.display = tieneAccesoMyA ? '' : 'none';
  const mobNavMyA = document.getElementById('mob-nav-mya');
  if (mobNavMyA) mobNavMyA.style.display = tieneAccesoMyA ? '' : 'none';

  // CRM (Aifink / Moore Market): mismo mecanismo que M&A — permiso propio
  // de la persona, marcado en su ficha (Configuración → Usuarios).
  const tieneAccesoCRM = isAdmin || currentUserAccesoCRM;
  const quicknavCRM = document.getElementById('quicknav-crm');
  if (quicknavCRM) quicknavCRM.style.display = tieneAccesoCRM ? '' : 'none';
  const mobNavCRM = document.getElementById('mob-nav-crm');
  if (mobNavCRM) mobNavCRM.style.display = tieneAccesoCRM ? '' : 'none';
}

function logAction(accion, entidad, detalle) {
  if (!currentUser || !fbRef) return;
  firebase.database().ref('holding-data/trazabilidad/'+Date.now()).set({
    usuario: currentUser.email, uid: currentUser.uid,
    accion, entidad, detalle: detalle||'', fecha: new Date().toISOString()
  });
}

// Aplicar autocomplete=off a TODOS los inputs del DOM globalmente
// Esto evita el menú de @ en cualquier campo de la app
document.addEventListener('focusin', e => {
  const el = e.target;
  if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
    el.setAttribute('autocomplete', 'off');
    el.setAttribute('autocorrect', 'off');
    el.setAttribute('autocapitalize', 'off');
    el.setAttribute('spellcheck', 'false');
  }
});

// Aplicar autocomplete=off a TODOS los inputs globalmente (evita menú @ en toda la app)
document.addEventListener('focusin', e => {
  const el = e.target;
  if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
    el.setAttribute('autocomplete', 'off');
    el.setAttribute('autocorrect', 'off');
    el.setAttribute('autocapitalize', 'off');
    el.setAttribute('spellcheck', 'false');
  }
});


window.addEventListener('load', () => {
  const loginBtn   = document.getElementById('login-btn');
  const loginEmail = document.getElementById('login-email');
  const loginPass  = document.getElementById('login-password');
  const loginErr   = document.getElementById('login-error');
  const btnLogout  = document.getElementById('btn-logout');
  const toggleBtn  = document.getElementById('toggle-password');
  const toggleIcon = document.getElementById('toggle-password-icon');

  // Siempre mostrar login al cargar - Firebase decidirá si hay sesión activa
  showLogin();
  // Ocultar la app hasta que Firebase confirme autenticación
  const layout = document.querySelector('.layout');
  if (layout) layout.style.display = 'none';
  initFirebase();

  if (loginBtn) {
    loginBtn.addEventListener('click', async () => {
      const email = loginEmail?.value?.trim();
      const pass  = loginPass?.value;
      if (!email||!pass) { loginErr.textContent='Introduce email y contraseña.'; loginErr.style.display='block'; return; }
      loginBtn.disabled=true; loginBtn.textContent='Entrando...';
      try {
        const cred = await fbAuth.signInWithEmailAndPassword(email, pass);
        currentUser = cred.user;
        const snap = await firebase.database().ref('holding-data/usuarios/'+cred.user.uid).once('value');
        const ud = snap.val();
        currentRole = ud?.rol||'viewer';
        currentUserEmpresas = Array.isArray(ud?.empresas) ? ud.empresas : [];
        currentUserAccesoMyA = !!ud?.accesoMyA;
        currentUserAccesoCRM = !!ud?.accesoCRM;
        currentUserNombre = (ud?.nombre && ud.nombre.trim()) ? ud.nombre.trim() : (ud?.email || cred.user.email || '');
        // Si el usuario no existe en data.usuarios, crearlo automáticamente
        if (!ud) {
          const isFirstAdmin = !data.usuarios || Object.keys(data.usuarios).length === 0;
          if (!data.usuarios) data.usuarios = {};
        // Seed prescriptores Visalia si no existen
        if (!data.prescriptores || !data.prescriptores.length) {
          data.prescriptores = [{"nombre": "Fernando Urrutia", "rol": "Autónomo", "zona": "Norte (Cantabria, País Vasco, Asturias y Galicia)", "telefono": "673185375", "email": "furrutia@grupovisalia.com", "propuestaEnviada": "SÍ", "obs": "Demo realizada junto con Alfredo Gargallo. Mario le envía propuesta de colaboración para MM."}, {"nombre": "Sergio Moreu", "rol": "Autónomo", "zona": "Catalunya y Aragón", "telefono": "664416430", "email": "smoreu@grupovisalia.com", "propuestaEnviada": "SÍ", "obs": ""}, {"nombre": "José Antonio Alzaga", "rol": "Empleado", "zona": "Castilla y León", "telefono": "692142557", "email": "jaalzaga@grupovisalia.com", "propuestaEnviada": "NO", "obs": "Pendiente de que Mario le presente la propuesta."}, {"nombre": "Alfredo Gargallo", "rol": "Empleado", "zona": "Cargo intermedio", "telefono": "658950335", "email": "agargallo@grupovisalia.com", "propuestaEnviada": "NO", "obs": "Demo realizada de Aifink y muy buena impresión. Le pasaremos propuesta."}, {"nombre": "Ángel / Javier", "rol": "Autónomo", "zona": "Madrid", "telefono": "", "email": "atello@grupovisalia.com / gmendivil@grupovisalia.com", "propuestaEnviada": "NO", "obs": "Tienen miedos a migración. Tienen 200 AAFF con media de 40 CCPP. Posible proveedor en Marketplace."}, {"nombre": "Clemente Gálve", "rol": "Director Comercial Zona Norte-Centro", "zona": "Todas", "telefono": "626315317", "email": "cgalve@grupovisalia.com", "propuestaEnviada": "", "obs": "Director comercial zona Norte-Centro. En contacto con Mariano, pasa AAFF de confianza."}, {"nombre": "Iñaki (Equipo Urrutia)", "rol": "50% Visalia / 50% empresa Urrutia", "zona": "Álava", "telefono": "686403478", "email": "igaldos@grupovisalia.com", "propuestaEnviada": "", "obs": ""}, {"nombre": "Ángel (Equipo Urrutia)", "rol": "Autónomo", "zona": "Asturias y Huelva", "telefono": "605919923", "email": "avazquez@grupovisalia.com", "propuestaEnviada": "", "obs": ""}, {"nombre": "Eufemia Vigo", "rol": "Delegada Comercial Madrid", "zona": "Madrid / Levante", "telefono": "669074954", "email": "evigo@grupovisalia.com", "propuestaEnviada": "", "obs": "Lleva Levante. AAFF con 1.000 CCPP tentado por otras plataformas. Demo realizada, muy satisfecha."}];
          fbRef.child('prescriptores').set(data.prescriptores);
        }
          data.usuarios[cred.user.uid] = {
            email: cred.user.email,
            nombre: cred.user.displayName || '',
            cargo: '',
            rol: isFirstAdmin ? 'admin' : 'viewer',
            empresas: []
          };
          currentRole = isFirstAdmin ? 'admin' : 'viewer';
          firebase.database().ref('holding-data/usuarios/'+cred.user.uid).set(data.usuarios[cred.user.uid]);
        }
        hideLogin(); applyRoleUI(); render();
        logAction('LOGIN','sistema','Inicio de sesión');
      } catch(err) {
        const msgs = {'auth/user-not-found':'Usuario no encontrado.','auth/wrong-password':'Contraseña incorrecta.','auth/invalid-email':'Email no válido.','auth/invalid-credential':'Email o contraseña incorrectos.'};
        loginErr.textContent = msgs[err.code]||'Error al iniciar sesión.';
        loginErr.style.display='block';
      } finally { loginBtn.disabled=false; loginBtn.textContent='Entrar'; }
    });
    [loginEmail,loginPass].forEach(el=>el?.addEventListener('keydown',e=>{if(e.key==='Enter')loginBtn.click();}));
  }

  if (toggleBtn && loginPass) {
    toggleBtn.addEventListener('click', () => {
      const hidden = loginPass.type==='password';
      loginPass.type = hidden?'text':'password';
      if (toggleIcon) toggleIcon.className = hidden?'ti ti-eye-off':'ti ti-eye';
    });
  }

  if (btnLogout) {
    btnLogout.addEventListener('click', async () => {
      logAction('LOGOUT','sistema','Cierre de sesión');
      await fbAuth.signOut();
      showLogin();
    });
  }

  // Listeners CRM
  document.getElementById('btn-new-crm')?.addEventListener('click',()=>openModalCRM(null));
  document.getElementById('btn-new-crm-sidebar')?.addEventListener('click',()=>{ switchTab('crm'); setTimeout(()=>openModalCRM(null),50); });
  document.getElementById('crm-filter-empresa')?.addEventListener('change',()=>renderCRMFiltrosTabla());
  document.getElementById('crm-filter-etapa')?.addEventListener('change',()=>renderCRMFiltrosTabla());
  document.getElementById('crm-filter-resp')?.addEventListener('change',()=>renderCRMFiltrosTabla());
  document.getElementById('crm-filter-aifink')?.addEventListener('change',()=>renderCRMFiltrosTabla());
  document.getElementById('crm-filter-prescriptor')?.addEventListener('change',()=>renderCRMFiltrosTabla());
  document.getElementById('crm-filter-motivo')?.addEventListener('change',()=>renderCRMFiltrosTabla());
  document.getElementById('crm-dash-filter-empresa')?.addEventListener('change',()=>renderCRMFiltrosDashboard());
  document.getElementById('crm-dash-filter-resp')?.addEventListener('change',()=>renderCRMFiltrosDashboard());
  document.getElementById('crm-dash-filter-prescriptor')?.addEventListener('change',()=>renderCRMFiltrosDashboard());
  document.getElementById('mya-pipe-filter-tier')?.addEventListener('change',()=>renderMyAPipeline());
  document.getElementById('mya-pipe-filter-etapa')?.addEventListener('change',()=>renderMyAPipeline());
  document.getElementById('mya-pipe-filter-gestor')?.addEventListener('change',()=>renderMyAPipeline());
  document.getElementById('mya-pipe-filter-subadvisor')?.addEventListener('change',()=>renderMyAPipeline());
  document.getElementById('mya-pipe-filter-empresa')?.addEventListener('change',()=>renderMyAPipeline());
});

/* ═══════════════════════════════════════════════════
   MODAL CUSTOM (para usuarios, visitas, OKRs)
   ═══════════════════════════════════════════════════ */

let _modalCustomCallback = null;

function openModalCustom(title, body) {
  // NO resetear _modalCustomCallback aquí — se asigna justo después de llamar esta función
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = body;
  document.getElementById('modal-bg').style.display = 'flex';
  // Desactivar autocompletado del navegador en todos los campos del modal
  document.querySelectorAll('#modal-body input, #modal-body textarea, #modal-body select').forEach(el => {
    el.setAttribute('autocomplete', 'off');
  });
}



/* ═══════════════════════════════════════════════════
   GESTIÓN DE USUARIOS
   ═══════════════════════════════════════════════════ */

function renderUsuariosConfig() {
  const card = document.getElementById('usuarios-config-card');
  const esAdmin = currentRole === 'admin';
  if (card) card.style.display = esAdmin ? '' : 'none';
  if (!esAdmin) return;
  const container = document.getElementById('usuarios-list');
  if (!container) return;
  const usuarios = data.usuarios || {};
  const uids = Object.keys(usuarios).filter(k => usuarios[k] && typeof usuarios[k] === 'object');

  const RCOL = {
    admin:  {bg:'#EDE9FE', color:'#5B21B6', label:'👑 Admin'},
    editor: {bg:'#DBEAFE', color:'#1D4ED8', label:'✏️ Editor'},
    viewer: {bg:'#F3F4F6', color:'#374151', label:'👁 Viewer'}
  };

  let html = `<div style="overflow-x:auto;">
    <table style="width:100%;border-collapse:collapse;font-size:13px;">
      <thead>
        <tr style="background:var(--bg);border-bottom:2px solid var(--border);">
          <th style="text-align:left;padding:10px 12px;color:var(--muted);font-weight:600;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;white-space:nowrap;">Nombre</th>
          <th style="text-align:left;padding:10px 12px;color:var(--muted);font-weight:600;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;white-space:nowrap;">Email</th>
          <th style="text-align:left;padding:10px 12px;color:var(--muted);font-weight:600;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;white-space:nowrap;">Cargo</th>
          <th style="text-align:left;padding:10px 12px;color:var(--muted);font-weight:600;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;white-space:nowrap;">Perfil</th>
          <th style="text-align:left;padding:10px 12px;color:var(--muted);font-weight:600;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;">Empresas autorizadas</th>
          <th style="text-align:center;padding:10px 12px;color:var(--muted);font-weight:600;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;white-space:nowrap;">M&amp;A</th>
          <th style="text-align:center;padding:10px 12px;color:var(--muted);font-weight:600;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;white-space:nowrap;">CRM</th>
          <th style="padding:10px 12px;width:70px;"></th>
        </tr>
      </thead>
      <tbody>`;

  if (!uids.length) {
    html += `<tr><td colspan="7" style="padding:24px;color:var(--muted);text-align:center;font-style:italic;">
      No hay usuarios. Pulsa "+ Nuevo usuario" para añadir.
    </td></tr>`;
  } else {
    // Ordenar: admins primero, luego editors, luego viewers, luego sin rol
    const orden = {admin:0, editor:1, viewer:2};
    const sorted = [...uids].sort((a,b) => {
      const ra = orden[usuarios[a]?.rol] ?? 3;
      const rb = orden[usuarios[b]?.rol] ?? 3;
      return ra - rb || (usuarios[a]?.nombre||'').localeCompare(usuarios[b]?.nombre||'');
    });

    sorted.forEach(k => {
      const u = usuarios[k] || {};
      const emps = Array.isArray(u.empresas) ? u.empresas : [];
      const rc = RCOL[u.rol] || {bg:'#F3F4F6', color:'#374151', label:'—'};
      const sinAuth = u._sinAuth;

      // Empresas: mostrar todas como chips pequeños
      const empsHtml = emps.length
        ? emps.map(e => `<span style="display:inline-block;background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:1px 7px;font-size:11px;margin:1px 2px 1px 0;white-space:nowrap;">${esc(e)}</span>`).join('')
        : `<span style="font-size:11px;color:var(--muted);font-style:italic;">${u.rol==='admin'?'Todas (admin)':'Sin restricción'}</span>`;

      html += `<tr style="border-bottom:1px solid var(--border);" onmouseover="this.style.background='var(--surface)'" onmouseout="this.style.background=''">
        <td style="padding:10px 12px;">
          <div style="font-weight:600;font-size:13px;">${esc(u.nombre||'—')}</div>
          ${sinAuth ? '<div style="font-size:10px;color:var(--purple);margin-top:2px;">⚠ Sin acceso a la app</div>' : ''}
        </td>
        <td style="padding:10px 12px;font-size:12px;color:var(--muted);">${esc(u.email||'—')}</td>
        <td style="padding:10px 12px;font-size:12px;color:var(--muted);">${esc(u.cargo||'—')}</td>
        <td style="padding:10px 12px;">
          <span style="display:inline-block;font-size:11px;font-weight:600;padding:3px 10px;border-radius:20px;background:${rc.bg};color:${rc.color};white-space:nowrap;">${rc.label}</span>
        </td>
        <td style="padding:10px 12px;line-height:1.8;">${empsHtml}</td>
        <td style="padding:10px 12px;text-align:center;">
          ${(u.rol==='admin'||u.accesoMyA)
            ? `<span title="${u.rol==='admin'?'Admin ve todo':'Acceso M&A concedido'}" style="display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:6px;background:var(--purple-l);color:var(--purple);"><i class="ti ti-check" style="font-size:13px;" aria-hidden="true"></i></span>`
            : `<span style="color:var(--text-3);font-size:12px;">—</span>`}
        </td>
        <td style="padding:10px 12px;text-align:center;">
          ${(u.rol==='admin'||u.accesoCRM)
            ? `<span title="${u.rol==='admin'?'Admin ve todo':'Acceso CRM concedido'}" style="display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:6px;background:var(--purple-l);color:var(--purple);"><i class="ti ti-check" style="font-size:13px;" aria-hidden="true"></i></span>`
            : `<span style="color:var(--text-3);font-size:12px;">—</span>`}
        </td>
        <td style="padding:10px 12px;text-align:right;">
          <button onclick="abrirEditorUsuario('${k}')" class="btn-sm" title="Editar ${k}">
            <i class="ti ti-edit" style="font-size:12px;" aria-hidden="true"></i>
          </button>
        </td>
      </tr>`;
    });
  }

  html += `</tbody></table></div>`;
  container.innerHTML = html;

  const btnAdd = document.getElementById('btn-add-usuario');
  if (btnAdd) {
    const newBtn = btnAdd.cloneNode(true);
    btnAdd.parentNode.replaceChild(newBtn, btnAdd);
    newBtn.addEventListener('click', () => abrirEditorUsuario(null));
  }
}

// Editor de usuario — usa el modal con campos claros y guarda correctamente
function abrirEditorUsuario(uid) {
  const u = uid ? (data.usuarios?.[uid] || {}) : {};
  const asignadas = Array.isArray(u.empresas) ? u.empresas : [];

  const empresasHTML = (data.empresas || []).map(emp => `
    <label style="display:flex;align-items:center;gap:10px;padding:7px 4px;border-bottom:1px solid var(--border);cursor:pointer;font-size:13px;">
      <input type="checkbox" value="${esc(emp)}" ${asignadas.includes(emp) ? 'checked' : ''} style="width:16px;height:16px;accent-color:var(--purple);">
      <span>${esc(emp)}</span>
    </label>`).join('');

  const body = `
    <div class="form-row">
      <div class="form-group">
        <label>Nombre</label>
        <input id="eu-nombre" autocomplete="off" value="${esc(u.nombre||'')}" placeholder="Nombre completo">
      </div>
      <div class="form-group">
        <label>Cargo</label>
        <input id="eu-cargo" autocomplete="off" value="${esc(u.cargo||'')}" placeholder="Ej. Director, Gestor...">
      </div>
    </div>
    <div class="form-group">
      <label>Email${uid ? '' : ' *'}</label>
      <input id="eu-email" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" inputmode="email" value="${esc(u.email||'')}" placeholder="usuario@empresa.com">
    </div>
    <div class="form-group">
      <label>${uid ? 'Nueva contraseña (vacío = no cambiar)' : 'Contraseña *'}</label>
      <input id="eu-pass" autocomplete="new-password" type="password" placeholder="••••••••">
    </div>
    <div class="form-group">
      <label>Nivel de acceso</label>
      <select id="eu-rol" style="width:100%;">
        <option value="viewer" ${(!u.rol||u.rol==='viewer')?'selected':''}>👁 Viewer — solo lectura</option>
        <option value="editor" ${u.rol==='editor'?'selected':''}>✏️ Editor — crea proyectos y tareas</option>
        <option value="admin"  ${u.rol==='admin'?'selected':''}>👑 Admin — acceso total</option>
      </select>
    </div>
    <div class="form-group" id="eu-empresas-wrap">
      <label>Empresas con acceso</label>
      <p style="font-size:12px;color:var(--muted);margin:0 0 6px;">Solo verá la información de las empresas marcadas. Admin ve todo.</p>
      <div id="eu-empresas-list" style="border:1px solid var(--border);border-radius:var(--r);max-height:220px;overflow-y:auto;padding:0 4px;">
        ${empresasHTML}
      </div>
    </div>
    <div class="form-group" id="eu-mya-wrap">
      <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
        <input type="checkbox" id="eu-acceso-mya" ${u.accesoMyA ? 'checked' : ''} style="width:16px;height:16px;accent-color:var(--purple);">
        Acceso al módulo M&amp;A
      </label>
      <p style="font-size:12px;color:var(--muted);margin:4px 0 0;">Permiso independiente de las empresas asignadas — se concede a la persona, no a una empresa. Admin lo tiene siempre.</p>
    </div>
    <div class="form-group" id="eu-crm-wrap">
      <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
        <input type="checkbox" id="eu-acceso-crm" ${u.accesoCRM ? 'checked' : ''} style="width:16px;height:16px;accent-color:var(--purple);">
        Acceso al módulo CRM (Aifink / Moore Market)
      </label>
      <p style="font-size:12px;color:var(--muted);margin:4px 0 0;">Permiso independiente de las empresas asignadas — se concede a la persona, no a una empresa. Admin lo tiene siempre.</p>
    </div>
    ${uid ? `<div style="text-align:right;margin-top:8px;">
      <button onclick="eliminarUsuario('${uid}')" style="font-size:12px;color:var(--danger);background:none;border:none;cursor:pointer;">
        <i class="ti ti-trash"></i> Eliminar usuario
      </button>
    </div>` : ''}`;

  // Abrir modal
  document.getElementById('modal-title').textContent = uid ? 'Editar usuario' : 'Nuevo usuario';
  document.getElementById('modal-body').innerHTML = body;
  document.getElementById('modal-bg').style.display = 'flex';
  setTimeout(() => {
    document.querySelectorAll('#modal-body input, #modal-body textarea').forEach(el => {
      el.setAttribute('autocomplete', 'off');
    });
  }, 10);
  document.querySelectorAll('#modal-body input, #modal-body textarea').forEach(el => {
    el.setAttribute('autocomplete', 'off');
  });

  // Ocultar lista empresas si es Admin
  setTimeout(() => {
    const selRol = document.getElementById('eu-rol');
    const wrap = document.getElementById('eu-empresas-wrap');
    const wrapMyA = document.getElementById('eu-mya-wrap');
    const wrapCRM = document.getElementById('eu-crm-wrap');
    const toggle = () => {
      const esAdmin = selRol?.value === 'admin';
      if (wrap) wrap.style.opacity = esAdmin ? '0.4' : '1';
      if (wrapMyA) wrapMyA.style.opacity = esAdmin ? '0.4' : '1';
      if (wrapCRM) wrapCRM.style.opacity = esAdmin ? '0.4' : '1';
    };
    toggle();
    selRol?.addEventListener('change', toggle);
  }, 80);

  // Asignar callback de guardado
  _modalCustomCallback = async () => {
    const nombre = document.getElementById('eu-nombre')?.value?.trim() || '';
    const cargo  = document.getElementById('eu-cargo')?.value?.trim() || '';
    const email  = document.getElementById('eu-email')?.value?.trim() || '';
    const pass   = document.getElementById('eu-pass')?.value || '';
    const rol    = document.getElementById('eu-rol')?.value || 'viewer';
    const emps   = rol === 'admin' ? [] :
      Array.from(document.querySelectorAll('#eu-empresas-list input:checked')).map(cb => cb.value);
    const accesoMyA = document.getElementById('eu-acceso-mya')?.checked || false;
    const accesoCRM = document.getElementById('eu-acceso-crm')?.checked || false;

    if (!uid && !email) { showToast('El email es obligatorio'); return; }
    if (!uid && !pass)  { showToast('La contraseña es obligatoria'); return; }

    try {
      let targetUid = uid;
      // Si es una persona migrada (_sinAuth) y tiene email+pass, crear cuenta Auth
      const esSinAuth = uid && u._sinAuth && email && pass;

      if (!uid || esSinAuth) {
        // Crear en Firebase Auth usando segunda instancia para no perder sesión Admin
        const _appName = 'secondary_' + Date.now();
        const _secondApp = firebase.initializeApp(FIREBASE_CONFIG, _appName);
        const _secondAuth = _secondApp.auth();
        try {
          const cred = await _secondAuth.createUserWithEmailAndPassword(email, pass);
          targetUid = cred.user.uid;
          await _secondAuth.signOut();
        } catch(authErr) {
          await _secondApp.delete();
          if (authErr.code === 'auth/email-already-in-use') {
            // El usuario ya existe en Firebase Auth — buscar su UID en data.usuarios
            const existing = Object.entries(data.usuarios || {}).find(([k,v]) => v.email === email);
            if (existing) {
              targetUid = existing[0];
              showToast('ℹ️ Email ya registrado — actualizando datos del usuario');
            } else {
              // Existe en Auth pero no en data.usuarios — hacer sign-in temporal para obtener UID
              showToast('Error: este email ya existe en Firebase Auth pero no en la base de datos. Contacta al administrador.');
              return;
            }
          } else {
            throw authErr;
          }
        }
        if (!targetUid) return;
        try { await _secondApp.delete(); } catch(e) {}
      }
      if (!data.usuarios) data.usuarios = {};
      const usuarioData = {
        email: email || u.email || '',  // usar el email del formulario siempre
        nombre, cargo, rol, empresas: emps, accesoMyA, accesoCRM
        // _sinAuth se elimina al asignar Auth real
      };
      // Si era entrada sin Auth y ahora tiene UID real, eliminar la entrada antigua
      if (esSinAuth && targetUid !== uid) {
        delete data.usuarios[uid];
        fbRef.child('usuarios').child(uid).remove();
      }
      data.usuarios[targetUid] = usuarioData;

      // Guardar SOLO el nodo del usuario, no todo data
      // Esto evita conflictos con el listener onValue
      await new Promise((res, rej) => {
        if (fbConnected && fbRef) {
          fbRef.child('usuarios').child(targetUid).set(usuarioData, err => err ? rej(err) : res());
        } else {
          try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); res(); } catch(e) { rej(e); }
        }
      });
      closeModal();
      renderUsuariosConfig();
      showToast(uid ? 'Usuario actualizado ✓' : 'Usuario creado ✓');
      logAction(uid ? 'EDITAR' : 'CREAR', 'usuario', email || u.email);
    } catch(err) {
      console.error('Error guardando usuario:', err);
      showToast('Error: ' + (err.message || err.code || String(err)));
    }
  };
}

function enviarResetPassword(email) {
  if (!email) { showToast('Este usuario no tiene email configurado'); return; }
  if (!fbAuth) { showToast('Firebase no disponible'); return; }
  fbAuth.sendPasswordResetEmail(email)
    .then(() => showToast('📧 Email de restablecimiento enviado a ' + email))
    .catch(err => showToast('Error: ' + (err.message || err.code)));
}

function enviarResetPassword(email) {
  if (!email) { showToast('Este usuario no tiene email configurado'); return; }
  if (!fbAuth) { showToast('Firebase no disponible'); return; }
  fbAuth.sendPasswordResetEmail(email)
    .then(() => showToast('📧 Email enviado a ' + email))
    .catch(err => showToast('Error: ' + (err.message || err.code)));
}


function eliminarUsuario(uid) {
  if (!confirm('¿Eliminar este usuario? Esta acción no se puede deshacer.')) return;
  if (!data.usuarios) { showToast('Error: no hay usuarios cargados'); return; }
  if (!uid) { showToast('Error: uid inválido'); return; }

  if (!dataFirebaseLoaded) { showToast('Espera a que carguen los datos'); return; }
  const nombreUsuario = data.usuarios[uid]?.nombre || data.usuarios[uid]?.email || uid;

  // Eliminar del objeto local
  delete data.usuarios[uid];

  const onSuccess = () => {
    closeModal();
    renderUsuariosConfig();
    showToast('Usuario "' + nombreUsuario + '" eliminado ✓');
    logAction('ELIMINAR', 'usuario', nombreUsuario);
  };

  const onError = (err) => {
    // Si Firebase falla, restaurar el usuario localmente
    showToast('Error Firebase: ' + (err?.message || err?.code || String(err)));
    console.error('Error al eliminar usuario:', err);
  };

  if (fbConnected && fbRef) {
    // Guardar el objeto usuarios completo sin el uid eliminado
    // Este método es el más compatible con todas las reglas de Firebase
    fbRef.child('usuarios').set(data.usuarios)
      .then(onSuccess)
      .catch(err => {
        console.error('Intento 1 fallido:', err);
        // Intento 2: usar update con null para ese nodo
        const update = {};
        update['usuarios/' + uid] = null;
        fbRef.root ? fbRef.root.update(update).then(onSuccess).catch(onError)
                   : onError(err);
      });
  } else {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch(e) {}
    onSuccess();
  }
}

function openModalUsuario(uid) {
  const u = uid ? (data.usuarios?.[uid]||{}) : {};
  const asignadas = Array.isArray(u.empresas) ? u.empresas : [];
  const empresasOpts = (data.empresas||[]).map(emp=>`
    <label style="display:flex;align-items:center;gap:10px;font-size:13px;cursor:pointer;padding:8px 4px;border-bottom:1px solid var(--border);">
      <input type="checkbox" value="${esc(emp)}" ${asignadas.includes(emp)?'checked':''} style="width:16px;height:16px;cursor:pointer;">
      <span>${esc(emp)}</span>
    </label>`).join('');
  const body = `
    <div class="form-row">
      <div class="form-group"><label>Nombre</label>
        <input id="f-user-nombre" value="${esc(u.nombre||'')}" placeholder="Nombre completo">
      </div>
      <div class="form-group"><label>Cargo / Puesto</label>
        <input id="f-user-cargo" value="${esc(u.cargo||'')}" placeholder="Ej. Director, Gestor...">
      </div>
    </div>
    <div class="form-group"><label>Email ${uid?'':'*'}</label>
      <input id="f-user-email" type="email" autocomplete="off" value="${esc(u.email||'')}" placeholder="usuario@empresa.com" ${uid?'disabled style="opacity:0.7;background:var(--bg);"':''}>
    </div>
    <div class="form-group"><label>${uid?'Nueva contraseña (vacío = no cambiar)':'Contraseña *'}</label>
      <input id="f-user-password" type="password" placeholder="••••••••">
    </div>
    <div class="form-group"><label>Nivel de acceso</label>
      <select id="f-user-rol">
        <option value="viewer" ${(!u.rol||u.rol==='viewer')?'selected':''}>👁 Viewer — solo lectura</option>
        <option value="editor" ${u.rol==='editor'?'selected':''}>✏️ Editor — crea proyectos y tareas</option>
        <option value="admin"  ${u.rol==='admin'?'selected':''}>👑 Admin — acceso total</option>
      </select>
    </div>
    <div class="form-group" id="f-empresas-section">
      <label>Empresas con acceso</label>
      <p style="font-size:12px;color:var(--muted);margin:0 0 8px;">Solo ve información de las empresas seleccionadas. Los Admins ven todo.</p>
      <div style="border:1px solid var(--border);border-radius:var(--r);max-height:220px;overflow-y:auto;" id="f-user-empresas-list">
        ${empresasOpts}
      </div>
    </div>
    ${uid?`<div style="text-align:right;margin-top:8px;"><button onclick="deleteUsuario('${uid}')" style="font-size:12px;color:var(--danger);background:none;border:none;cursor:pointer;"><i class='ti ti-trash'></i> Eliminar usuario</button></div>`:''}`;

  openModalCustom(uid?'Editar usuario':'Nuevo usuario', body);

  _modalCustomCallback = async () => {
    const email = document.getElementById('f-user-email')?.value?.trim();
    const pass  = document.getElementById('f-user-password')?.value;
    const rol   = document.getElementById('f-user-rol')?.value;
    const emps  = rol==='admin' ? [] : Array.from(document.querySelectorAll('#f-user-empresas-list input:checked')).map(cb=>cb.value);
    if (!uid && (!email||!pass)) { showToast('Email y contraseña son obligatorios'); return; }
    const nombre = document.getElementById('f-user-nombre')?.value?.trim()||'';
    try {
      if (!uid) {
        // Crear segunda instancia de Firebase para no perder sesión del Admin
        const secondApp = firebase.initializeApp(FIREBASE_CONFIG, 'secondApp_' + Date.now());
        const secondAuth = secondApp.auth();
        let newUid;
        try {
          const cred = await secondAuth.createUserWithEmailAndPassword(email, pass);
          newUid = cred.user.uid;
          await secondAuth.signOut();
        } finally {
          await secondApp.delete();
        }
        if (!data.usuarios) data.usuarios={};
        const cargo = document.getElementById('f-user-cargo')?.value?.trim()||'';
        data.usuarios[newUid] = {email, nombre, cargo, rol, empresas:emps};
        logAction('CREAR','usuario',`${email} (${rol})`);
      } else {
        if (!data.usuarios) data.usuarios={};
        const cargo = document.getElementById('f-user-cargo')?.value?.trim()||'';
        data.usuarios[uid] = {email:u.email, nombre, cargo, rol, empresas:emps};
        logAction('EDITAR','usuario',`${u.email} → ${rol}`);
      }
      saveData(); closeModal(); renderUsuariosConfig();
      showToast(uid?'Usuario actualizado':'Usuario creado');
    } catch(err) { showToast('Error: '+(err.message||err.code)); }
  };

  setTimeout(()=>{
    const sr=document.getElementById('f-user-rol');
    const se=document.getElementById('f-empresas-section');
    const toggle=()=>{ if(sr&&se) se.style.opacity=sr.value==='admin'?'0.4':'1'; };
    toggle(); sr?.addEventListener('change',toggle);
  },100);
}

function deleteUsuario(uid) {
  if (!confirm('¿Eliminar este usuario?')) return;
  eliminarUsuario(uid);
}

/* ═══════════════════════════════════════════════════
   DRIVE EN CONFIGURACIÓN
   ═══════════════════════════════════════════════════ */

function renderDriveLinks() {
  const container = document.getElementById('drive-links-list');
  if (!container) return;
  const driveLinks = data.driveLinks || {};
  container.innerHTML = (data.empresas||[]).map(emp => {
    const url = driveLinks[emp]||'';
    return `<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">
      <span style="min-width:180px;font-size:13px;font-weight:500;">${esc(emp)}</span>
      <input type="text" class="drive-link-input" data-empresa="${esc(emp)}" value="${esc(url)}" placeholder="https://drive.google.com/drive/folders/..." style="flex:1;font-size:12px;" ${can('canConfig')?'':'disabled'}>
      ${can('canConfig')?`<button class="btn-sm btn-drive-save" data-empresa="${esc(emp)}"><i class="ti ti-check"></i></button>`:''}
    </div>`;
  }).join('');
  container.querySelectorAll('.btn-drive-save').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const emp = btn.dataset.empresa;
      const url = container.querySelector(`.drive-link-input[data-empresa="${emp}"]`)?.value?.trim()||'';
      if (!data.driveLinks) data.driveLinks={};
      data.driveLinks[emp]=url;
      saveData(); showToast('Link Drive actualizado');
      logAction('EDITAR','Drive',emp);
    });
  });
}


/* ─── Documentación / Drive ─────────────────────── */
function renderDocumentacion() {
  const grid = document.getElementById('drive-cards-grid');
  if (!grid) return;
  const driveLinks = data.driveLinks || {};
  // Admin siempre ve todas las empresas
  const empresas = currentRole === 'admin' ? (data.empresas || []) : getUserEmpresas();
  console.log('renderDocumentacion - rol:', currentRole, 'empresas:', empresas.length, 'driveLinks:', Object.keys(driveLinks));
  const conLink  = empresas.filter(e=>driveLinks[e]);
  const sinLink  = empresas.filter(e=>!driveLinks[e]);
  let html = '';
  conLink.forEach(emp=>{
    const url=driveLinks[emp];
    html+=`<div onclick="window.open('${esc(url)}','_blank')" style="background:var(--surface);border:1px solid var(--border);border-radius:var(--r);padding:20px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;" onmouseover="this.style.borderColor='#4C45A5'" onmouseout="this.style.borderColor='var(--border)'">
      <i class="ti ti-brand-google-drive" style="font-size:32px;color:#1a73e8;" aria-hidden="true"></i>
      <p style="font-size:13px;font-weight:500;color:var(--text);margin:0;">${esc(emp)}</p>
      <p style="font-size:12px;color:var(--purple);margin:0;"><i class="ti ti-external-link" style="font-size:11px;" aria-hidden="true"></i> Abrir en Drive</p>
    </div>`;
  });
  if (currentRole==='admin') {
    sinLink.forEach(emp=>{
      html+=`<div style="background:var(--surface);border:1px solid var(--border);border-radius:var(--r);padding:20px;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;opacity:0.4;">
        <i class="ti ti-folder-off" style="font-size:32px;color:var(--muted);" aria-hidden="true"></i>
        <p style="font-size:13px;font-weight:500;color:var(--text);margin:0;">${esc(emp)}</p>
        <p style="font-size:12px;color:var(--muted);margin:0;">Sin carpeta configurada</p>
      </div>`;
    });
  }
  if (!html) html='<p style="color:var(--muted);font-size:14px;">No hay carpetas de Drive configuradas. El administrador puede añadirlas desde Configuración.</p>';
  grid.innerHTML = html;
  grid.style.display = 'grid';
  grid.style.gridTemplateColumns = 'repeat(auto-fill,minmax(160px,1fr))';
  grid.style.gap = '16px';
}

/* ═══════════════════════════════════════════════════
   DRIVE EN DASHBOARD
   ═══════════════════════════════════════════════════ */

function renderDriveDashboard() {
  const section = document.getElementById('drive-dashboard-section');
  const grid    = document.getElementById('drive-dashboard-grid');
  if (!section||!grid) return;
  const driveLinks = data.driveLinks||{};
  const empresas = getUserEmpresas();
  const conLink  = empresas.filter(e=>driveLinks[e]);
  const sinLink  = empresas.filter(e=>!driveLinks[e]);
  section.style.display = empresas.length ? '' : 'none';
  let html = '';
  conLink.forEach(emp=>{
    const url = driveLinks[emp];
    html+=`<div onclick="window.open('${esc(url)}','_blank')" style="background:var(--surface);border:0.5px solid var(--border);border-radius:var(--r);padding:12px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;" onmouseover="this.style.borderColor='#4C45A5'" onmouseout="this.style.borderColor='var(--border)'">
      <i class="ti ti-brand-google-drive" style="font-size:26px;color:#1a73e8;" aria-hidden="true"></i>
      <p style="font-size:11px;font-weight:500;color:var(--text);margin:0;">${esc(emp)}</p>
      <p style="font-size:10px;color:var(--purple);margin:0;"><i class="ti ti-external-link" style="font-size:10px;" aria-hidden="true"></i> Abrir</p>
    </div>`;
  });
  if (currentRole==='admin') {
    sinLink.forEach(emp=>{
      html+=`<div style="background:var(--surface);border:0.5px solid var(--border);border-radius:var(--r);padding:12px;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;opacity:0.4;">
        <i class="ti ti-folder-off" style="font-size:26px;color:var(--muted);" aria-hidden="true"></i>
        <p style="font-size:11px;font-weight:500;color:var(--text);margin:0;">${esc(emp)}</p>
        <p style="font-size:10px;color:var(--muted);margin:0;">Sin configurar</p>
      </div>`;
    });
  }
  grid.innerHTML = html;
}

/* ═══════════════════════════════════════════════════
   FILTROS POR EMPRESA EN RENDERS
   ═══════════════════════════════════════════════════ */

function syncEmpresaFilters() {
  const empresasVisibles = getUserEmpresas();
  // Rellenar todos los selectores de empresa
  ['filter-empresa-dash','filter-empresa','filt-e-empresa','filt-p-empresa','filt-t-empresa'].forEach(id=>{
    const sel=document.getElementById(id);
    if(!sel) return;
    const cur=sel.value;
    sel.innerHTML='<option value="">Todas las empresas</option>'+
      empresasVisibles.map(e=>`<option value="${esc(e)}"${cur===e?' selected':''}>${esc(e)}</option>`).join('');
  });
  // Rellenar TODOS los selectores de responsable con los usuarios actuales
  const nombresUsuarios = getUsuariosNombres();
  const optsResp = '<option value="">Todos los responsables</option>' +
    nombresUsuarios.map(p=>`<option value="${esc(p)}">${esc(p)}</option>`).join('');
  ['filter-resp-dash','filter-empresa-resp','filt-e-responsable','filt-p-responsable','filt-t-responsable','okr-filter-resp'].forEach(id=>{
    const sel=document.getElementById(id);
    if(!sel) return;
    const cur=sel.value;
    sel.innerHTML = optsResp;
    // Restaurar valor seleccionado si sigue siendo válido
    if(cur && nombresUsuarios.includes(cur)) sel.value = cur;
  });
}

/* ═══════════════════════════════════════════════════
   AGENDA
   ═══════════════════════════════════════════════════ */

let agendaView='mes', agendaDate=new Date();
const MESES=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const DIAS_S=['D','L','M','X','J','V','S'];
const DIAS_L=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
const VEST_COLOR={'Pendiente':{bg:'#FFF3CD',color:'#856404'},'Confirmada':{bg:'#D1FAE5',color:'#065F46'},'Realizada':{bg:'#DBEAFE',color:'#1E40AF'},'Cancelada':{bg:'#FEE2E2',color:'#991B1B'}};
// Color del evento en la Agenda:
// - Eventos generados desde el CRM (próxima acción de un contacto) → azul, para diferenciarlos
// - Eventos generados desde una Tarea, o eventos normales → color habitual según su estado (naranja para "Pendiente")
function getEventColor(v) {
  if (v && v._crmContactoId) return {bg:'#DBEAFE', color:'#1D4ED8'};
  if (v && v._myaId) return {bg:'#DCFCE7', color:'#15803D'};
  return VEST_COLOR[v?.estado] || {bg:'#eee', color:'#333'};
}

function isSameDay(a,b){ return a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate(); }

// ── Filtros de la Agenda ──────────────────────────────────────────────────────
// Editor/Viewer: por defecto solo ven SUS tareas/contactos (asignados a ellos),
//                con filtro de empresa y de tipo (tareas / CRM).
// Admin: ve todo, con filtro de tipo, empresa y empleado asignado.
let agendaFiltroTipo = '';      // '' = todos | 'tarea' | 'crm'
let agendaFiltroEmpresa = '';
let agendaFiltroAsignado = '';  // solo aplica para Admin

function renderAgendaFiltros() {
  const cont = document.getElementById('agenda-filtros');
  if (!cont) return;

  const tipoOpts = `
    <option value="" ${agendaFiltroTipo===''?'selected':''}>Tareas, contactos y M&amp;A</option>
    <option value="tarea" ${agendaFiltroTipo==='tarea'?'selected':''}>Solo tareas</option>
    <option value="crm" ${agendaFiltroTipo==='crm'?'selected':''}>Solo contactos CRM</option>
    <option value="mya" ${agendaFiltroTipo==='mya'?'selected':''}>Solo M&amp;A</option>`;

  const empresaOpts = getUserEmpresas().map(e =>
    `<option value="${esc(e)}" ${agendaFiltroEmpresa===e?'selected':''}>${esc(e)}</option>`).join('');

  let asignadoHTML = '';
  if (currentRole === 'admin') {
    const asignadoOpts = getUsuariosNombres().map(n =>
      `<option value="${esc(n)}" ${agendaFiltroAsignado===n?'selected':''}>${esc(n)}</option>`).join('');
    asignadoHTML = `<select id="agenda-filter-asignado" class="select-sm">
      <option value="">Todos los empleados</option>
      ${asignadoOpts}
    </select>`;
  }

  cont.innerHTML = `
    <i class="ti ti-filter" style="color:var(--muted);font-size:14px;"></i>
    <span style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;">${currentRole==='admin' ? 'Ver de:' : 'Mostrar:'}</span>
    <select id="agenda-filter-tipo" class="select-sm">${tipoOpts}</select>
    <select id="agenda-filter-empresa" class="select-sm">
      <option value="">Todas las empresas</option>
      ${empresaOpts}
    </select>
    ${asignadoHTML}
    <button onclick="limpiarFiltrosAgenda()" style="font-size:11px;color:var(--muted);background:none;border:1px solid var(--border);border-radius:var(--r);cursor:pointer;padding:4px 10px;"><i class="ti ti-x"></i> Limpiar</button>`;

  document.getElementById('agenda-filter-tipo')?.addEventListener('change', e => { agendaFiltroTipo = e.target.value; renderAgenda(); });
  document.getElementById('agenda-filter-empresa')?.addEventListener('change', e => { agendaFiltroEmpresa = e.target.value; renderAgenda(); });
  document.getElementById('agenda-filter-asignado')?.addEventListener('change', e => { agendaFiltroAsignado = e.target.value; renderAgenda(); });
}

function limpiarFiltrosAgenda() {
  agendaFiltroTipo = ''; agendaFiltroEmpresa = ''; agendaFiltroAsignado = '';
  renderAgenda();
}

let agendaListenersBound = false;
function initAgenda(){
  // Activar botón mes por defecto
  document.querySelectorAll('.agenda-view-btn').forEach(b=>{
    const isActive = b.dataset.view === agendaView;
    b.style.background = isActive ? 'var(--purple)' : 'transparent';
    b.style.color = isActive ? '#fff' : 'var(--muted)';
  });
  // Los listeners solo se enlazan una vez: initAgenda() se llama cada vez que se
  // entra en la pestaña Agenda, y volver a añadirlos aquí duplicaba los clics
  // (p. ej. al 3ª visita, "Mes siguiente" avanzaba 3 meses en vez de 1).
  if (agendaListenersBound) return;
  agendaListenersBound = true;
  document.querySelectorAll('.agenda-view-btn').forEach(btn=>{
    btn.addEventListener('click',()=>{
      agendaView=btn.dataset.view;
      document.querySelectorAll('.agenda-view-btn').forEach(b=>{
        b.style.background=b===btn?'var(--purple)':'transparent';
        b.style.color=b===btn?'#fff':'var(--muted)';
      });
      renderAgenda();
    });
  });
  document.getElementById('agenda-prev')?.addEventListener('click',()=>moveAgenda(-1));
  document.getElementById('agenda-next')?.addEventListener('click',()=>moveAgenda(1));
  document.getElementById('agenda-hoy')?.addEventListener('click',()=>{agendaDate=new Date();renderAgenda();});
  document.getElementById('btn-new-evento')?.addEventListener('click',()=>openModalEvento(null));
}

function moveAgenda(dir){
  const d=new Date(agendaDate);
  if(agendaView==='dia') d.setDate(d.getDate()+dir);
  if(agendaView==='semana') d.setDate(d.getDate()+dir*7);
  if(agendaView==='mes') d.setMonth(d.getMonth()+dir);
  agendaDate=d; renderAgenda();
}

function renderAgenda(){
  const el=document.getElementById('agenda-content');
  const per=document.getElementById('agenda-periodo');
  if(!el) return;

  renderAgendaFiltros();

  let visitas = data.eventos || [];

  if (currentRole === 'admin') {
    // Admin: ve todo por defecto; el filtro de empleado asignado lo acota si se usa
    if (agendaFiltroAsignado) visitas = visitas.filter(v => v.responsable === agendaFiltroAsignado);
  } else {
    // Editor/Viewer: por defecto solo SUS tareas y contactos (asignados a ellos)
    visitas = visitas.filter(v => v.responsable && v.responsable === currentUserNombre);
  }

  if (agendaFiltroTipo === 'tarea') visitas = visitas.filter(v => !!v._tareaId);
  else if (agendaFiltroTipo === 'crm') visitas = visitas.filter(v => !!v._crmContactoId);
  else if (agendaFiltroTipo === 'mya') visitas = visitas.filter(v => !!v._myaId);

  if (agendaFiltroEmpresa) visitas = visitas.filter(v => v.empresa === agendaFiltroEmpresa);

  if(agendaView==='dia'){
    if(per) per.textContent=`${DIAS_L[agendaDate.getDay()]} ${agendaDate.getDate()} de ${MESES[agendaDate.getMonth()]} ${agendaDate.getFullYear()}`;
    const dvs=visitas.filter(v=>v.fecha&&isSameDay(new Date(v.fecha),agendaDate)).sort((a,b)=>(a.hora||'').localeCompare(b.hora||''));
    el.innerHTML=dvs.length?`<div style="display:flex;flex-direction:column;gap:8px;">${dvs.map(v=>visitaCard(v)).join('')}</div>`:'<div class="empty-state"><i class="ti ti-calendar-off"></i><p>Sin visitas este día</p></div>';
  }

  if(agendaView==='semana'){
    const lun=new Date(agendaDate); lun.setDate(agendaDate.getDate()-((agendaDate.getDay()+6)%7));
    const dom=new Date(lun); dom.setDate(lun.getDate()+6);
    if(per) per.textContent=`${lun.getDate()} ${MESES[lun.getMonth()]} — ${dom.getDate()} ${MESES[dom.getMonth()]} ${dom.getFullYear()}`;
    let html='<div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px;">';
    for(let i=0;i<7;i++){
      const d=new Date(lun); d.setDate(lun.getDate()+i);
      const hoy=isSameDay(d,new Date());
      const dvs=visitas.filter(v=>v.fecha&&isSameDay(new Date(v.fecha),d)).sort((a,b)=>(a.hora||'').localeCompare(b.hora||''));
      html+=`<div style="background:var(--surface);border:1px solid ${hoy?'var(--purple)':'var(--border)'};border-radius:var(--r);padding:10px;min-height:120px;min-width:0;overflow:hidden;box-sizing:border-box;">
        <p style="font-size:11px;font-weight:500;color:${hoy?'var(--purple)':'var(--muted)'};margin:0 0 8px;">${DIAS_S[d.getDay()]} ${d.getDate()}</p>
        ${dvs.map(v=>{const ec=getEventColor(v);return`<div onclick="openModalEvento('${v.id}')" style="background:${ec.bg};border-radius:4px;padding:4px 6px;margin-bottom:4px;cursor:pointer;max-width:100%;box-sizing:border-box;"><p style="font-size:11px;font-weight:500;color:${ec.color};margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(v.titulo||'Visita')}</p><p style="font-size:10px;color:var(--muted);margin:0;">${esc(v.hora||'')}</p></div>`;}).join('')}
      </div>`;
    }
    el.innerHTML=html+'</div>';
  }

  if(agendaView==='mes'){
    const año=agendaDate.getFullYear(),mes=agendaDate.getMonth();
    if(per) per.textContent=`${MESES[mes]} ${año}`;
    const primer=new Date(año,mes,1);
    const diasMes=new Date(año,mes+1,0).getDate();
    const offset=(primer.getDay()+6)%7;
    let html='<div class="agenda-month-grid" style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin-bottom:8px;">'+['L','M','X','J','V','S','D'].map(d=>`<div style="font-size:11px;color:var(--muted);text-align:center;padding:4px 0;">${d}</div>`).join('')+'</div>';
    html+='<div class="agenda-month-grid" style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;">';
    for(let i=0;i<offset;i++) html+='<div></div>';
    for(let d=1;d<=diasMes;d++){
      const fecha=new Date(año,mes,d);
      const hoy=isSameDay(fecha,new Date());
      const dvs=visitas.filter(v=>v.fecha&&isSameDay(new Date(v.fecha),fecha));
      html+=`<div class="agenda-day-cell" style="background:transparent;border:1px solid ${hoy?'var(--purple)':'var(--border)'};border-radius:var(--r);padding:6px;min-height:56px;min-width:0;overflow:hidden;box-sizing:border-box;cursor:pointer;" onclick="agendaDate=new Date(${año},${mes},${d});document.querySelector('[data-view=dia]').click();">
        <p class="agenda-day-num" style="font-size:12px;font-weight:${hoy?600:400};color:${hoy?'var(--purple)':'var(--text)'};margin:0 0 3px;">${d}</p>
        ${dvs.slice(0,3).map(v=>{const ec=getEventColor(v);const vinculado=v._crmContactoId||v._tareaId||v._myaId;return`<div class="agenda-day-chip" onclick="event.stopPropagation();openModalEvento('${v.id}')" style="background:${ec.bg};border-radius:3px;padding:1px 5px;margin-bottom:2px;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%;box-sizing:border-box;${vinculado?'border-left:2px solid #5B21B6;':''}"><span style="font-size:10px;font-weight:500;color:${ec.color};">${vinculado?'🔗 ':''}${esc(v.titulo||'Evento')}</span></div>`;}).join('')}
        ${dvs.length>3?`<span style="font-size:10px;color:var(--muted);padding-left:2px;">+${dvs.length-3} más</span>`:''}
      </div>`;
    }
    el.innerHTML=html+'</div>';
  }
}

function visitaCard(v){
  const ec=getEventColor(v);
  const proy=v.proyecto?(data.proyectos||[]).find(p=>p.id===v.proyecto):null;
  return `<div class="dash-card" style="cursor:pointer;" onclick="openModalEvento('${v.id}')">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
      <div style="flex:1;">
        <p style="font-size:14px;font-weight:500;color:var(--text);margin:0 0 6px;">${esc(v.titulo||'Visita')}</p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;font-size:12px;color:var(--muted);">
          ${v.hora?`<span><i class="ti ti-clock" aria-hidden="true"></i> ${esc(v.hora)}</span>`:''}
          ${v.empresa?`<span><i class="ti ti-building" aria-hidden="true"></i> ${esc(v.empresa)}</span>`:''}
          ${v.responsable?`<span><i class="ti ti-user" aria-hidden="true"></i> ${esc(v.responsable)}</span>`:''}
          ${proy?`<span><i class="ti ti-clipboard-list" aria-hidden="true"></i> ${esc(proy.nombre)}</span>`:''}
        </div>
        ${v.notas?`<p style="font-size:12px;color:var(--muted);margin:6px 0 0;">${esc(v.notas)}</p>`:''}
      </div>
      <span style="font-size:11px;padding:3px 10px;border-radius:var(--r);background:${ec.bg};color:${ec.color};white-space:nowrap;">${esc(v.estado||'Pendiente')}</span>
    </div>
  </div>`;
}

// Función global para filtrar proyectos por empresa en modal evento
function _filtrarProyectosEvento() {
  const selEmp  = document.getElementById('f-e-empresa');
  const selProy = document.getElementById('f-e-proyecto');
  if (!selEmp || !selProy) return;
  const empSel = selEmp.value;
  const proyFiltrados = empSel
    ? getProyectosVisibles().filter(p => p.empresa === empSel)
    : getProyectosVisibles();
  const curVal = selProy.value;
  selProy.innerHTML = '<option value="">Sin vincular</option>' +
    proyFiltrados.map(p => `<option value="${p.id}" ${curVal===p.id?'selected':''}>${esc(p.nombre)}</option>`).join('');
  if (curVal && !proyFiltrados.find(p=>p.id===curVal)) selProy.value = '';
}

function _filtrarProyectosCRM() {
  const selEmp  = document.getElementById('crm-empresa');
  const selProy = document.getElementById('crm-proyecto_id');
  if (!selEmp || !selProy) return;
  const empSel = selEmp.value;
  const proyFiltrados = empSel
    ? getProyectosVisibles().filter(p => p.empresa === empSel)
    : getProyectosVisibles();
  const curVal = selProy.value;
  selProy.innerHTML = '<option value="">— Sin vincular —</option>' +
    proyFiltrados.map(p => `<option value="${p.id}" ${curVal===p.id?'selected':''}>${esc(p.nombre)}${p.empresa?' ('+p.empresa+')':''}</option>`).join('');
  if (curVal && !proyFiltrados.find(p=>p.id===curVal)) selProy.value = '';
}

function openModalEvento(id){
  const v=id?(data.eventos||[]).find(x=>x.id===id)||{}:{};
  const emps = getUserEmpresas();
  const proyTodos = getProyectosVisibles();
  // Mostrar todos los proyectos inicialmente, filtrar cuando se seleccione empresa
  const proyOpts = (v.empresa
    ? proyTodos.filter(p => p.empresa === v.empresa)
    : proyTodos
  ).map(p=>`<option value="${p.id}" ${v.proyecto===p.id?'selected':''}>${esc(p.nombre)}</option>`).join('');

  const body=`
    <div class="form-group"><label>Título *</label>
      <input id="f-e-titulo" value="${esc(v.titulo||'')}" placeholder="Ej. Reunión con cliente" autofocus>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Fecha *</label><input type="date" id="f-e-fecha" value="${esc(v.fecha||'')}"></div>
      <div class="form-group"><label>Hora</label><input type="time" id="f-e-hora" value="${esc(v.hora||'')}"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Empresa</label>
        <select id="f-e-empresa" onchange="_filtrarProyectosEvento()">
          <option value="">— Selecciona empresa —</option>
          ${emps.map(e=>`<option value="${esc(e)}" ${v.empresa===e?'selected':''}>${esc(e)}</option>`).join('')}
        </select>
      </div>
      <div class="form-group"><label>Responsable</label>
        <select id="f-e-resp">
          <option value="">—</option>
          ${optListUsuarios(v.responsable||'')}
        </select>
      </div>
    </div>
    <div class="form-group"><label>Proyecto vinculado</label>
      <select id="f-e-proyecto">
        <option value="">Sin vincular</option>
        ${proyOpts}
      </select>
    </div>
    <div class="form-group"><label>Estado</label>
      <select id="f-e-estado">
        ${['Pendiente','Confirmada','Realizada','Cancelada'].map(e=>`<option ${v.estado===e?'selected':''}>${e}</option>`).join('')}
      </select>
    </div>
    <div class="form-group"><label>Notas</label><textarea id="f-e-notas">${esc(v.notas||'')}</textarea></div>
    ${v._crmContactoId ? `<div style="margin-top:8px;padding:10px;background:var(--purple-l);border-radius:var(--r);display:flex;align-items:center;gap:8px;">
      <i class="ti ti-users" style="color:var(--purple);"></i>
      <span style="font-size:13px;color:var(--purple);font-weight:500;">Este evento está vinculado a un contacto CRM</span>
      <button onclick="closeModal();switchTab('crm');setTimeout(()=>openModalCRM('${v._crmContactoId}'),100)" style="margin-left:auto;font-size:12px;font-weight:600;color:var(--purple);background:none;border:1px solid var(--purple);border-radius:var(--r);padding:3px 10px;cursor:pointer;">
        Ver contacto →
      </button>
    </div>` : ''}
    ${v._tareaId ? `<div style="margin-top:8px;padding:10px;background:var(--purple-l);border-radius:var(--r);display:flex;align-items:center;gap:8px;">
      <i class="ti ti-checkbox" style="color:var(--purple);"></i>
      <span style="font-size:13px;color:var(--purple);font-weight:500;">Este evento está vinculado a una tarea</span>
      <button onclick="closeModal();switchTab('tareas');setTimeout(()=>openModal('tarea','${v._tareaId}'),100)" style="margin-left:auto;font-size:12px;font-weight:600;color:var(--purple);background:none;border:1px solid var(--purple);border-radius:var(--r);padding:3px 10px;cursor:pointer;">
        Ver tarea →
      </button>
    </div>` : ''}
    ${v._myaId ? `<div style="margin-top:8px;padding:10px;background:#DCFCE7;border-radius:var(--r);display:flex;align-items:center;gap:8px;">
      <i class="ti ti-building-bank" style="color:#15803D;"></i>
      <span style="font-size:13px;color:#15803D;font-weight:500;">Este evento está vinculado a una operación M&amp;A</span>
      <button onclick="closeModal();switchTab('mya');setTimeout(()=>{switchMyASubTab('pipeline');openModalMyAPipeline('${v._myaId}');},100)" style="margin-left:auto;font-size:12px;font-weight:600;color:#15803D;background:none;border:1px solid #15803D;border-radius:var(--r);padding:3px 10px;cursor:pointer;">
        Ver operación →
      </button>
    </div>` : ''}
    ${id?`<div style="text-align:right;margin-top:8px;"><button onclick="deleteEvento('${id}')" style="font-size:12px;color:var(--danger);background:none;border:none;cursor:pointer;"><i class='ti ti-trash'></i> Eliminar evento</button></div>`:''}`;

  openModalCustom(id?'Editar evento':'Nuevo evento', body);
  _modalCustomCallback = () => {
    const titulo = document.getElementById('f-e-titulo')?.value?.trim();
    const fecha  = document.getElementById('f-e-fecha')?.value;
    if (!titulo) { showToast('El título es obligatorio'); return; }
    if (!fecha)  { showToast('La fecha es obligatoria'); return; }
    if (!data.eventos) data.eventos = [];
    const obj = {
      titulo, fecha,
      hora:        document.getElementById('f-e-hora')?.value || '',
      empresa:     document.getElementById('f-e-empresa')?.value || '',
      responsable: document.getElementById('f-e-resp')?.value || '',
      proyecto:    document.getElementById('f-e-proyecto')?.value || '',
      estado:      document.getElementById('f-e-estado')?.value || 'Pendiente',
      notas:       document.getElementById('f-e-notas')?.value || ''
    };
    const eventoId = id || ('ev' + Date.now());
    obj.id = eventoId;
    if (!data.eventos) data.eventos = [];
    if (id) {
      const idx = data.eventos.findIndex(x=>x.id===id);
      if (idx>=0) data.eventos[idx] = {...data.eventos[idx], ...obj};
      else data.eventos.push(obj);
    } else {
      data.eventos.push(obj);
    }
    // Guardar directamente en el nodo de eventos para evitar race conditions
    if (fbConnected && fbRef) {
      fbRef.child('eventos').set(data.eventos, err => {
        if (err) { showToast('Error guardando: ' + err.message); return; }
        logAction(id?'EDITAR':'CREAR','evento',titulo);
        closeModal(); renderAgenda();
        showToast(id ? 'Evento actualizado ✓' : 'Evento creado ✓');
      });
    } else {
      saveData(); closeModal(); renderAgenda();
      showToast(id ? 'Evento actualizado ✓' : 'Evento creado ✓');
    }
  };
}
function deleteEvento(id){
  if (!confirm('¿Eliminar este evento?')) return;
  data.eventos = (data.eventos||[]).filter(v=>v.id!==id);
  if (fbConnected && fbRef) {
    fbRef.child('eventos').set(data.eventos);
  } else { saveData(); }
  closeModal(); renderAgenda();
  logAction('ELIMINAR','evento',id);
}

/* ═══════════════════════════════════════════════════
   OKRs
   ═══════════════════════════════════════════════════ */

const OKR_PERIODOS=['Q1 2026','Q2 2026','Q3 2026','Q4 2026','Anual 2026','Q1 2027','Q2 2027','Q3 2027','Q4 2027','Anual 2027'];

function calcPctTiempo(periodo){
  if(!periodo) return 50;
  const now=new Date(), año=parseInt(periodo.match(/\d{4}/)?.[0])||now.getFullYear();
  let inicio,fin;
  if(periodo.startsWith('Q1')){inicio=new Date(año,0,1);fin=new Date(año,2,31);}
  else if(periodo.startsWith('Q2')){inicio=new Date(año,3,1);fin=new Date(año,5,30);}
  else if(periodo.startsWith('Q3')){inicio=new Date(año,6,1);fin=new Date(año,8,30);}
  else if(periodo.startsWith('Q4')){inicio=new Date(año,9,1);fin=new Date(año,11,31);}
  else{inicio=new Date(año,0,1);fin=new Date(año,11,31);}
  return Math.min(100,Math.max(0,Math.round(((now-inicio)/(fin-inicio))*100)));
}

function calcOKRProgreso(okr){
  const krs=okr.krs||[];
  if(!krs.length) return 0;
  return Math.round(krs.reduce((acc,kr)=>acc+Math.min(100,(parseFloat(kr.actual)||0)/(parseFloat(kr.objetivo)||1)*100),0)/krs.length);
}

function calcOKREstado(okr){
  if(okr.estadoManual==='Conseguido') return 'Conseguido';
  if(okr.estadoManual==='Cancelado') return 'Cancelado';
  const p=calcOKRProgreso(okr);
  if(p>=100) return 'Conseguido';
  if(calcPctTiempo(okr.periodo)-p>15) return 'En riesgo';
  return 'En curso';
}

function initOKRFilters(){
  const sp=document.getElementById('okr-filter-periodo');
  const se=document.getElementById('okr-filter-empresa');
  const sr=document.getElementById('okr-filter-resp');
  if(sp){sp.innerHTML='<option value="">Todos los períodos</option>'+OKR_PERIODOS.map(p=>`<option>${p}</option>`).join('');sp.addEventListener('change',renderOKRs);}
  if(se){se.innerHTML='<option value="">Todas las empresas</option>'+(getUserEmpresas()||[]).map(e=>`<option>${esc(e)}</option>`).join('');se.addEventListener('change',renderOKRs);}
  if(sr){sr.innerHTML='<option value="">Todos los responsables</option>'+getUsuariosNombres().map(p=>`<option>${esc(p)}</option>`).join('');sr.addEventListener('change',renderOKRs);}
  document.getElementById('btn-new-okr')?.addEventListener('click',()=>openModalOKR(null));
}

function renderOKRs(){
  const el=document.getElementById('okr-list');
  if(!el) return;
  const fP=document.getElementById('okr-filter-periodo')?.value||'';
  const fE=document.getElementById('okr-filter-empresa')?.value||'';
  const fR=document.getElementById('okr-filter-resp')?.value||'';
  let okrs=(data.okrs||[]);
  if(currentRole!=='admin') okrs=okrs.filter(o=>getUserEmpresas().includes(o.empresa));
  if(fP) okrs=okrs.filter(o=>o.periodo===fP);
  if(fE) okrs=okrs.filter(o=>o.empresa===fE);
  if(fR) okrs=okrs.filter(o=>o.responsable===fR);
  if(!okrs.length){el.innerHTML='<div class="empty-state"><i class="ti ti-target"></i><p>No hay objetivos para este período</p></div>';return;}
  const EC={'En curso':{bg:'#D1FAE5',color:'#065F46'},'En riesgo':{bg:'#FEF3C7',color:'#92400E'},'Conseguido':{bg:'#DBEAFE',color:'#1E40AF'},'Cancelado':{bg:'#F3F4F6',color:'#6B7280'}};
  el.innerHTML=okrs.map(okr=>{
    const p=calcOKRProgreso(okr),est=calcOKREstado(okr),ec=EC[est]||EC['En curso'],pt=calcPctTiempo(okr.periodo);
    return `<div class="dash-card" style="margin-bottom:12px;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding-bottom:12px;border-bottom:1px solid var(--border);margin-bottom:12px;">
        <div style="display:flex;align-items:center;gap:10px;flex:1;">
          <div style="width:38px;height:38px;background:${ec.bg};border-radius:var(--r);display:flex;align-items:center;justify-content:center;">
            <i class="ti ti-target" style="font-size:18px;color:${ec.color};" aria-hidden="true"></i>
          </div>
          <div>
            <p style="font-size:14px;font-weight:500;color:var(--text);margin:0 0 3px;">${esc(okr.titulo||'')}</p>
            <p style="font-size:11px;color:var(--muted);margin:0;">${esc(okr.empresa||'')} · ${esc(okr.responsable||'')} · ${esc(okr.periodo||'')}</p>
          </div>
        </div>
        <div style="text-align:right;">
          <p style="font-size:22px;font-weight:500;color:${ec.color};margin:0;">${p}%</p>
          <span style="font-size:11px;padding:2px 10px;border-radius:var(--r);background:${ec.bg};color:${ec.color};">${est}</span>
        </div>
      </div>
      <div style="margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--muted);margin-bottom:4px;"><span>Tiempo del período</span><span>${pt}%</span></div>
        <div style="height:4px;background:var(--border);border-radius:4px;overflow:hidden;"><div style="height:100%;width:${pt}%;background:var(--muted);border-radius:4px;"></div></div>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px;">
        ${(okr.krs||[]).map((kr,i)=>{const max=parseFloat(kr.objetivo)||1,act=parseFloat(kr.actual)||0,pct=Math.min(100,Math.round(act/max*100)),bar=pct>=70?'#10B981':pct>=40?'#F59E0B':'#EF4444';return`<div><div style="display:flex;justify-content:space-between;margin-bottom:4px;"><p style="font-size:12px;color:var(--text-2);margin:0;flex:1;">KR${i+1} — ${esc(kr.descripcion||'')}</p><p style="font-size:12px;font-weight:500;color:var(--text);margin:0;white-space:nowrap;margin-left:12px;">${esc(String(act))} / ${esc(String(kr.objetivo||'?'))} ${esc(kr.unidad||'')} <span style="color:var(--muted);font-weight:400;">— ${pct}%</span></p></div><div style="height:6px;background:var(--border);border-radius:4px;overflow:hidden;"><div style="height:100%;width:${pct}%;background:${bar};border-radius:4px;"></div></div></div>`;}).join('')}
      </div>
      <div style="margin-top:12px;display:flex;gap:8px;justify-content:flex-end;">
        <button class="btn-ghost" style="font-size:12px;" onclick="openModalOKR('${okr.id}')"><i class="ti ti-edit" aria-hidden="true"></i> Editar</button>
        <button class="btn-ghost" style="font-size:12px;" onclick="openModalProgreso('${okr.id}')"><i class="ti ti-refresh" aria-hidden="true"></i> Actualizar</button>
      </div>
    </div>`;
  }).join('');
}

// Función global para filtrar proyectos por empresa en modal OKR
function _filtrarProyectosTarea() {
  const selEmp  = document.getElementById('f-t-empresa');
  const selProy = document.getElementById('f-proyecto');
  if (!selEmp || !selProy) return;
  const empSel = selEmp.value;
  const proyFiltrados = empSel
    ? getProyectosVisibles().filter(p => p.empresa === empSel)
    : getProyectosVisibles();
  const curVal = selProy.value;
  selProy.innerHTML = '<option value="">— Sin proyecto —</option>' +
    proyFiltrados.map(p => `<option value="${p.id}" ${curVal===p.id?'selected':''}>${esc(p.nombre)}</option>`).join('');
  if (curVal && !proyFiltrados.find(p=>p.id===curVal)) selProy.value = '';
}

function _filtrarProyectosOKR() {
  const selEmp  = document.getElementById('f-okr-empresa');
  const selProy = document.getElementById('f-okr-proyecto');
  if (!selEmp || !selProy) return;
  const empSel = selEmp.value;
  const proyFiltrados = empSel
    ? getProyectosVisibles().filter(p => p.empresa === empSel)
    : getProyectosVisibles();
  const curVal = selProy.value;
  selProy.innerHTML = '<option value="">Sin vincular</option>' +
    proyFiltrados.map(p => `<option value="${p.id}" ${curVal===p.id?'selected':''}>${esc(p.nombre)}</option>`).join('');
  if (curVal && !proyFiltrados.find(p=>p.id===curVal)) selProy.value = '';
}

// Función global para filtrar proyectos por empresa en modal OKR
function _filtrarProyectosTarea() {
  const selEmp  = document.getElementById('f-t-empresa');
  const selProy = document.getElementById('f-proyecto');
  if (!selEmp || !selProy) return;
  const empSel = selEmp.value;
  const proyFiltrados = empSel
    ? getProyectosVisibles().filter(p => p.empresa === empSel)
    : getProyectosVisibles();
  const curVal = selProy.value;
  selProy.innerHTML = '<option value="">— Sin proyecto —</option>' +
    proyFiltrados.map(p => `<option value="${p.id}" ${curVal===p.id?'selected':''}>${esc(p.nombre)}</option>`).join('');
  if (curVal && !proyFiltrados.find(p=>p.id===curVal)) selProy.value = '';
}

function _filtrarProyectosOKR() {
  const selEmp  = document.getElementById('f-okr-empresa');
  const selProy = document.getElementById('f-okr-proyecto');
  if (!selEmp || !selProy) return;
  const empSel = selEmp.value;
  const proyFiltrados = empSel
    ? getProyectosVisibles().filter(p => p.empresa === empSel)
    : getProyectosVisibles();
  const curVal = selProy.value;
  selProy.innerHTML = '<option value="">Sin vincular</option>' +
    proyFiltrados.map(p => `<option value="${p.id}" ${curVal===p.id?'selected':''}>${esc(p.nombre)}</option>`).join('');
  if (curVal && !proyFiltrados.find(p=>p.id===curVal)) selProy.value = '';
}

// Función global para filtrar estrategias por empresa en modal proyecto
function _filtrarEstrategiasProyecto() {
  const selEmp = document.getElementById('f-empresa');
  const selEst = document.getElementById('f-estrategia');
  if (!selEmp || !selEst) return;
  const empSel = selEmp.value;
  const estFiltradas = empSel
    ? data.estrategias.filter(e => e.nombre && e.empresa === empSel)
    : data.estrategias.filter(e => e.nombre);
  const curVal = selEst.value;
  selEst.innerHTML = '<option value="">Sin estrategia</option>' +
    estFiltradas.map(e => `<option value="${e.id}" ${curVal===e.id?'selected':''}>${esc(e.nombre)}</option>`).join('');
  if (curVal && !estFiltradas.find(e=>e.id===curVal)) selEst.value = '';
}


function openModalOKR(id){
  const okr=id?(data.okrs||[]).find(o=>o.id===id)||{}:{};
  const krs=okr.krs||[{descripcion:'',objetivo:'',actual:'0',unidad:''}];
  const krsHTML=krs.map((kr,i)=>{
    const act = parseFloat(kr.actual)||0;
    const obj = parseFloat(kr.objetivo)||0;
    const pct = obj > 0 ? Math.min(100, Math.round(act/obj*100)) : 0;
    const barColor = pct>=70?'#10B981':pct>=40?'#F59E0B':'#EF4444';
    return `<div class="kr-row" style="background:var(--bg);border:1px solid var(--border);border-radius:var(--r);padding:12px;margin-bottom:8px;">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <p style="font-size:12px;font-weight:600;color:var(--purple);margin:0;">Resultado clave ${i+1}</p>
      <button type="button" onclick="this.closest('.kr-row').remove()" style="background:none;border:none;cursor:pointer;color:var(--muted);font-size:14px;"><i class='ti ti-x'></i></button>
    </div>
    <div class="form-group"><input placeholder="¿Qué resultado medible quieres conseguir?" value="${esc(kr.descripcion||'')}" class="kr-desc" style="font-size:13px;"></div>
    <div class="form-row">
      <div class="form-group"><label>Valor objetivo</label><input type="number" class="kr-obj" value="${esc(String(kr.objetivo||''))}" placeholder="100" style="font-size:12px;" oninput="updateKRProgress(this)"></div>
      <div class="form-group"><label>Valor actual</label><input type="number" class="kr-act" value="${esc(String(kr.actual||'0'))}" placeholder="0" style="font-size:12px;font-weight:600;color:var(--purple);" oninput="updateKRProgress(this)"></div>
      <div class="form-group"><label>Unidad</label><input class="kr-uni" value="${esc(kr.unidad||'')}" placeholder="€, %, captaciones..." style="font-size:12px;"></div>
    </div>
    <div class="form-group" style="margin-bottom:4px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
        <label style="margin:0;">Progreso</label>
        <span class="kr-pct-label" style="font-size:12px;font-weight:600;color:${barColor};">${pct}%</span>
      </div>
      <div style="height:8px;background:var(--border);border-radius:4px;overflow:hidden;">
        <div class="kr-pct-bar" style="height:100%;width:${pct}%;background:${barColor};border-radius:4px;transition:width 0.3s;"></div>
      </div>
    </div>
    <div class="form-group"><label>Fecha límite del KR</label><input type="date" class="kr-fecha" value="${esc(kr.fecha||'')}" style="font-size:12px;"></div>
  </div>`;
  }).join('');
  const proyectosOKR = getProyectosVisibles();
  const proyOptsOKR = proyectosOKR.map(p=>`<option value="${p.id}" ${okr.proyecto===p.id?'selected':''} data-empresa="${esc(p.empresa||'')}">${esc(p.nombre)}</option>`).join('');

  const body=`
    <div class="form-group"><label>Título *</label><input id="f-okr-titulo" value="${esc(okr.titulo||'')}" placeholder="Objetivo principal" autofocus></div>
    <div class="form-row">
      <div class="form-group"><label>Empresa</label><select id="f-okr-empresa" onchange="_filtrarProyectosOKR()"><option value="">—</option>${optList(getUserEmpresas(),okr.empresa||'')}</select></div>
      <div class="form-group"><label>Responsable</label><select id="f-okr-resp"><option value="">—</option>${optListUsuarios(okr.responsable||'')}</select></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Período</label><select id="f-okr-periodo">${OKR_PERIODOS.map(p=>`<option ${okr.periodo===p?'selected':''}>${p}</option>`).join('')}</select></div>
      <div class="form-group"><label>Estado manual</label><select id="f-okr-estado"><option value="">Automático</option>${['Conseguido','Cancelado'].map(e=>`<option ${okr.estadoManual===e?'selected':''}>${e}</option>`).join('')}</select></div>
    </div>
    <div class="form-group"><label>Proyecto vinculado</label>
      <select id="f-okr-proyecto"><option value="">Sin vincular</option>${proyOptsOKR}</select>
    </div>
    <div id="krs-container">${krsHTML}</div>
    <button type="button" onclick="addKRRow()" style="font-size:12px;color:var(--purple);background:none;border:none;cursor:pointer;"><i class='ti ti-plus'></i> Añadir KR</button>
    ${id?`<div style="text-align:right;margin-top:8px;"><button onclick="deleteOKR('${id}')" style="font-size:12px;color:var(--danger);background:none;border:none;cursor:pointer;"><i class='ti ti-trash'></i> Eliminar</button></div>`:''}`;
  openModalCustom(id?'Editar objetivo':'Nuevo objetivo',body);

  // No necesita setTimeout - el filtro es inline via onchange
  _modalCustomCallback=()=>{
    const titulo=document.getElementById('f-okr-titulo')?.value?.trim();
    if(!titulo){showToast('El título es obligatorio');return;}
    const krsData=Array.from(document.querySelectorAll('.kr-row')).map(row=>({descripcion:row.querySelector('.kr-desc')?.value?.trim()||'',objetivo:row.querySelector('.kr-obj')?.value||'100',actual:row.querySelector('.kr-act')?.value||'0',unidad:row.querySelector('.kr-uni')?.value?.trim()||'',fecha:row.querySelector('.kr-fecha')?.value||''})).filter(k=>k.descripcion);
    const obj={titulo,empresa:document.getElementById('f-okr-empresa')?.value||'',responsable:document.getElementById('f-okr-resp')?.value||'',periodo:document.getElementById('f-okr-periodo')?.value||'',estadoManual:document.getElementById('f-okr-estado')?.value||'',proyecto:document.getElementById('f-okr-proyecto')?.value||'',krs:krsData};
    if(!data.okrs) data.okrs=[];
    const okrId = id || ('okr'+Date.now());
    obj.id = okrId;
    if(id){
      const idx=data.okrs.findIndex(o=>o.id===id);
      if(idx>=0) data.okrs[idx]={...data.okrs[idx],...obj};
      else data.okrs.push(obj);
    } else {
      data.okrs.push(obj);
    }
    // Guardar directamente en el nodo de okrs
    if (fbConnected && fbRef) {
      fbRef.child('okrs').set(data.okrs, err => {
        if (err) { showToast('Error guardando: ' + err.message); return; }
        logAction(id?'EDITAR':'CREAR','OKR',titulo);
        closeModal(); renderOKRs();
        showToast(id ? 'OKR actualizado ✓' : 'OKR creado ✓');
      });
    } else {
      saveData(); closeModal(); renderOKRs();
      showToast(id ? 'OKR actualizado ✓' : 'OKR creado ✓');
    }
  };
}

function addKRRow(){
  const c=document.getElementById('krs-container');
  if(!c) return;
  const i=c.querySelectorAll('.kr-row').length;
  const div=document.createElement('div');
  div.className='kr-row';
  div.style.cssText='background:var(--bg);border:1px solid var(--border);border-radius:var(--r);padding:10px;margin-bottom:8px;';
  div.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><p style="font-size:12px;font-weight:600;color:var(--purple);margin:0;">Resultado clave ${i+1}</p><button type="button" onclick="this.closest('.kr-row').remove()" style="background:none;border:none;cursor:pointer;color:var(--muted);font-size:14px;"><i class='ti ti-x'></i></button></div><div class="form-group"><input placeholder="¿Qué resultado medible quieres conseguir?" class="kr-desc" style="font-size:13px;"></div><div class="form-row"><div class="form-group"><label>Valor objetivo</label><input type="number" class="kr-obj" placeholder="100" style="font-size:12px;"></div><div class="form-group"><label>Unidad</label><input class="kr-uni" placeholder="€, %, clientes..." style="font-size:12px;"></div></div><div class="form-group"><label>Fecha límite del KR</label><input type="date" class="kr-fecha" style="font-size:12px;"></div>`;
  c.appendChild(div);
}

function openModalProgreso(id){
  const okr=(data.okrs||[]).find(o=>o.id===id);
  if(!okr) return;

  // Usar IDs únicos con el id del OKR para evitar colisiones con otros modales
  const krsHtml = (okr.krs||[]).map((kr,i) => {
    const pct = kr.objetivo>0 ? Math.min(100,Math.round((parseFloat(kr.actual)||0)/(parseFloat(kr.objetivo)||1)*100)) : 0;
    const barColor = pct>=70?'#10B981':pct>=40?'#F59E0B':'#EF4444';
    return `<div style="background:var(--bg);border:1px solid var(--border);border-radius:var(--r);padding:12px;margin-bottom:10px;">
      <label style="font-size:12px;font-weight:600;color:var(--text);display:block;margin-bottom:8px;">KR${i+1} — ${esc(kr.descripcion)}</label>
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
        <input type="number" id="prog-kr-${i}"
          value="${parseFloat(kr.actual)||0}"
          style="width:100px;font-size:15px;font-weight:700;color:var(--purple);text-align:center;"
          oninput="(()=>{
            const v=parseFloat(this.value)||0;
            const obj=${parseFloat(kr.objetivo)||1};
            const p=Math.min(100,Math.round(v/obj*100));
            const c=p>=70?'#10B981':p>=40?'#F59E0B':'#EF4444';
            document.getElementById('prog-bar-${i}').style.width=p+'%';
            document.getElementById('prog-bar-${i}').style.background=c;
            document.getElementById('prog-pct-${i}').textContent=p+'%';
            document.getElementById('prog-pct-${i}').style.color=c;
          })()">
        <span style="font-size:13px;color:var(--muted);">/ ${esc(String(kr.objetivo||'?'))} ${esc(kr.unidad||'')}</span>
        <span id="prog-pct-${i}" style="font-size:13px;font-weight:700;color:${barColor};margin-left:auto;">${pct}%</span>
      </div>
      <div style="height:8px;background:var(--border);border-radius:4px;overflow:hidden;">
        <div id="prog-bar-${i}" style="height:100%;width:${pct}%;background:${barColor};border-radius:4px;transition:width 0.2s;"></div>
      </div>
    </div>`;
  }).join('');

  const body = `<p style="font-size:13px;color:var(--muted);margin:0 0 12px;">Introduce el valor actual de cada resultado clave de <strong>${esc(okr.titulo)}</strong></p>${krsHtml}`;

  _modalCustomCallback = () => {
    // Normalizar por si Firebase devolvió objeto en vez de array
    if (!Array.isArray(data.okrs)) data.okrs = Object.values(data.okrs||{}).filter(Boolean);
    const okrIdx = data.okrs.findIndex(o=>o.id===id);
    if (okrIdx < 0) { showToast('OKR no encontrado (id: '+id+')'); return; }
    // Leer valores actualizados por ID único garantizado
    const krsActualizados = (data.okrs[okrIdx].krs||[]).map((kr,i) => {
      const inputEl = document.getElementById('prog-kr-'+i);
      const newVal = inputEl ? inputEl.value : (kr.actual||'0');
      return { ...kr, actual: newVal };
    });
    data.okrs[okrIdx] = { ...data.okrs[okrIdx], krs: krsActualizados };
    if (fbConnected && fbRef) {
      fbRef.child('okrs').set(data.okrs, err => {
        if (err) { showToast('Error Firebase: '+err.message); return; }
        logAction('ACTUALIZAR','OKR',data.okrs[okrIdx].titulo);
        closeModal(); renderOKRs();
        showToast('Progreso actualizado ✓');
      });
    } else {
      saveData(); closeModal(); renderOKRs();
      showToast('Progreso actualizado ✓');
    }
  };

  openModalCustom('Actualizar progreso', body);
}

function deleteOKR(id){
  if(!confirm('¿Eliminar objetivo?'))return;
  data.okrs=(data.okrs||[]).filter(o=>o.id!==id);
  if(fbConnected&&fbRef){ fbRef.child('okrs').set(data.okrs); } else { saveData(); }
  closeModal(); renderOKRs();
}

/* ═══════════════════════════════════════════════════
   HISTORIAL
   ═══════════════════════════════════════════════════ */

function renderHistorial(){
  const el=document.getElementById('historial-list');
  if(!el) return;
  const traz=data.trazabilidad||{};
  const entries=Object.entries(traz).map(([ts,v])=>({ts:parseInt(ts),...v})).sort((a,b)=>b.ts-a.ts).slice(0,100);
  if(!entries.length){el.innerHTML='<div class="empty-state"><i class="ti ti-history"></i><p>No hay actividad registrada aún</p></div>';return;}
  const IC={CREAR:'ti-plus',EDITAR:'ti-edit',ELIMINAR:'ti-trash',LOGIN:'ti-login',LOGOUT:'ti-logout',ACTUALIZAR:'ti-refresh'};
  const CC={CREAR:'#10B981',EDITAR:'#3B82F6',ELIMINAR:'#EF4444',LOGIN:'#8B5CF6',LOGOUT:'#8B5CF6',ACTUALIZAR:'#F59E0B'};
  el.innerHTML='<div style="display:flex;flex-direction:column;gap:8px;">'+entries.map(e=>{
    const fecha=new Date(e.ts),ic=IC[e.accion]||'ti-activity',cc=CC[e.accion]||'var(--muted)';
    return `<div class="dash-card" style="display:flex;align-items:center;gap:12px;padding:10px 14px;">
      <div style="width:32px;height:32px;border-radius:50%;background:${cc}20;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
        <i class="ti ${ic}" style="font-size:14px;color:${cc};" aria-hidden="true"></i>
      </div>
      <div style="flex:1;">
        <p style="font-size:13px;color:var(--text);margin:0;"><strong style="font-weight:500;">${esc(e.accion||'')}</strong> — ${esc(e.entidad||'')} <span style="color:var(--muted);">${esc(e.detalle||'')}</span></p>
        <p style="font-size:11px;color:var(--muted);margin:2px 0 0;">${esc(e.usuario||'')} · ${fecha.toLocaleDateString('es-ES')} ${fecha.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})}</p>
      </div>
      <span style="font-size:11px;padding:2px 8px;border-radius:var(--r);background:${cc}20;color:${cc};">${esc(e.accion||'')}</span>
    </div>`;
  }).join('')+'</div>';
}





/* ═══════════════════════════════════════════════════════════════════════════
   CRM — CONTACTOS COMERCIALES
   ═══════════════════════════════════════════════════════════════════════════ */

const CRM_ETAPAS = ['Pendiente Contacto','Pendiente Respuesta','En Seguimiento','En Proceso de Implantación','Cliente Captado','Descartado'];
const CRM_ETAPA_COLOR = {
  'Pendiente Contacto':          {bg:'#F3F4F6', color:'#6B7280'},
  'Pendiente Respuesta':         {bg:'#FEF3C7', color:'#D97706'},
  'En Seguimiento':              {bg:'#E0E7FF', color:'#4338CA'},
  'En Proceso de Implantación':  {bg:'#DBEAFE', color:'#1D4ED8'},
  'Cliente Captado':              {bg:'#D1FAE5', color:'#065F46'},
  'Descartado':                  {bg:'#FEE2E2', color:'#991B1B'},
};

function getCRMVisibles() {
  const todos = data.contactos || [];
  if (currentRole === 'admin') return todos;
  const emps = getUserEmpresas();
  return todos.filter(c => !c.empresa || emps.includes(c.empresa));
}

// ── RENDER PRINCIPAL ─────────────────────────────────────────────────────────
function renderCRM() {
  renderCRMFiltrosDashboard();
  renderCRMFiltrosTabla();
}

// ── Filtro superior: afecta SOLO al dashboard (Pipeline / Seguimiento) ──
function renderCRMFiltrosDashboard() {
  const selEmp   = document.getElementById('crm-dash-filter-empresa');
  const selResp  = document.getElementById('crm-dash-filter-resp');
  const selPresc = document.getElementById('crm-dash-filter-prescriptor');

  if (selEmp) {
    const cur = selEmp.value;
    selEmp.innerHTML = '<option value="">Todas las empresas</option>' +
      getUserEmpresas().map(e => `<option value="${esc(e)}" ${cur===e?'selected':''}>${esc(e)}</option>`).join('');
  }
  if (selResp) {
    const cur = selResp.value;
    selResp.innerHTML = '<option value="">Todos los empleados</option>' +
      getUsuariosNombres().map(n => `<option value="${esc(n)}" ${cur===n?'selected':''}>${esc(n)}</option>`).join('');
  }
  if (selPresc) {
    const cur = selPresc.value;
    const prescriptores = [...new Set((data.contactos||[]).map(c=>c.prescriptorVisalia).filter(Boolean))].sort();
    selPresc.innerHTML = '<option value="">Todos los prescriptores Visalia</option>' +
      prescriptores.map(p => `<option value="${esc(p)}" ${cur===p?'selected':''}>${esc(p)}</option>`).join('');
  }

  const fEmp   = selEmp?.value   || '';
  const fResp  = selResp?.value  || '';
  const fPresc = selPresc?.value || '';

  let contactos = getCRMVisibles();
  if (fEmp)   contactos = contactos.filter(c => c.empresa === fEmp);
  if (fResp)  contactos = contactos.filter(c => c.responsable === fResp);
  if (fPresc) contactos = contactos.filter(c => c.prescriptorVisalia === fPresc);

  renderCRMDashboard(contactos);
}

function limpiarFiltrosCRMDash() {
  ['crm-dash-filter-empresa','crm-dash-filter-resp','crm-dash-filter-prescriptor'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  renderCRMFiltrosDashboard();
}

// ── Filtro de la tabla de detalle: afecta SOLO a la lista de contactos ──
function renderCRMFiltrosTabla() {
  const selEmp   = document.getElementById('crm-filter-empresa');
  const selEtapa = document.getElementById('crm-filter-etapa');
  const selResp  = document.getElementById('crm-filter-resp');
  const selAifink = document.getElementById('crm-filter-aifink');
  const selPresc  = document.getElementById('crm-filter-prescriptor');

  if (selEmp) {
    const cur = selEmp.value;
    selEmp.innerHTML = '<option value="">Todas las empresas</option>' +
      getUserEmpresas().map(e => `<option value="${esc(e)}" ${cur===e?'selected':''}>${esc(e)}</option>`).join('');
  }
  if (selEtapa) {
    const cur = selEtapa.value;
    selEtapa.innerHTML = '<option value="">Todas las etapas</option>' +
      CRM_ETAPAS.map(e => `<option value="${esc(e)}" ${cur===e?'selected':''}>${esc(e)}</option>`).join('');
  }
  if (selResp) {
    const cur = selResp.value;
    selResp.innerHTML = '<option value="">Todos los responsables</option>' +
      getUsuariosNombres().map(n => `<option value="${esc(n)}" ${cur===n?'selected':''}>${esc(n)}</option>`).join('');
  }
  if (selPresc) {
    const cur = selPresc.value;
    const prescriptores = [...new Set((data.contactos||[]).map(c=>c.prescriptorVisalia).filter(Boolean))].sort();
    selPresc.innerHTML = '<option value="">Todos los prescriptores</option>' +
      prescriptores.map(p => `<option value="${esc(p)}" ${cur===p?'selected':''}>${esc(p)}</option>`).join('');
  }

  const fEmp    = selEmp?.value    || '';
  const fEtapa  = selEtapa?.value  || '';
  const fResp   = selResp?.value   || '';
  const fAifink = selAifink?.value || '';
  const fPresc  = selPresc?.value  || '';

  let contactos = getCRMVisibles();
  if (fEmp)    contactos = contactos.filter(c => c.empresa === fEmp);
  if (fEtapa)  contactos = contactos.filter(c => c.etapa === fEtapa);
  if (fResp)   contactos = contactos.filter(c => c.responsable === fResp);
  if (fAifink) contactos = contactos.filter(c => c.interesadoAifink === fAifink);
  if (fPresc)  contactos = contactos.filter(c => c.prescriptorVisalia === fPresc);
  const fMotivo = document.getElementById('crm-filter-motivo')?.value || '';
  if (fMotivo) contactos = contactos.filter(c => c.etapa === 'Descartado' && c.motivoNoCont === fMotivo);

  renderCRMList(contactos);
}

function limpiarFiltrosCRM() {
  ['crm-filter-empresa','crm-filter-etapa','crm-filter-resp','crm-filter-aifink','crm-filter-prescriptor','crm-filter-motivo'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  renderCRMFiltrosTabla();
}

// ── Sub-tabs de la página CRM: Pipeline/Seguimiento vs Detalle Contactos ──
function switchCRMSubTab(view) {
  document.querySelectorAll('.crm-subtab-btn').forEach(b => b.classList.toggle('active', b.dataset.crmview === view));
  const vDash = document.getElementById('crm-view-dashboard');
  const vDet  = document.getElementById('crm-view-detalle');
  if (vDash) vDash.style.display = view === 'dashboard' ? '' : 'none';
  if (vDet)  vDet.style.display  = view === 'detalle'   ? '' : 'none';
  if (view === 'dashboard') renderCRMFiltrosDashboard();
  if (view === 'detalle')   renderCRMFiltrosTabla();
}

// ── DASHBOARD CRM ─────────────────────────────────────────────────────────────
function renderCRMDashboard(contactos) {
  const el = document.getElementById('crm-dashboard');
  if (!el) return;

  const todos = contactos;

  // KPIs
  const total     = todos.length;
  const activos   = todos.filter(c => !['Cliente Captado','Descartado'].includes(c.etapa)).length;
  // AAFF en gestión = contactos activos (sin Cliente Captado ni Descartado)
  const enGestion      = todos.filter(c => c.etapa !== 'Cliente Captado' && c.etapa !== 'Descartado');
  const captados       = todos.filter(c => c.etapa === 'Cliente Captado');
  const noCaptados     = todos.filter(c => c.etapa === 'Descartado');

  const aaffEnGestion  = enGestion.length;
  const ccppEnGestion  = enGestion.reduce((s,c)  => s + (parseInt(c.ccppCaptadas)||0), 0);
  const aaffCaptTotal  = captados.length;
  const ccppCaptTotal  = captados.reduce((s,c)   => s + (parseInt(c.ccppCaptadas)||0), 0);
  const aaffNoCapt     = noCaptados.length;
  const ccppNoCapt     = noCaptados.reduce((s,c) => s + (parseInt(c.ccppCaptadas)||0), 0);


  // Funnel por etapa (incluye Descartado, para ver el pipeline completo)
  const funnelHTML = CRM_ETAPAS.map(etapa => {
    const n = todos.filter(c => c.etapa === etapa).length;
    const pct = total > 0 ? Math.round(n/total*100) : 0;
    const ec = CRM_ETAPA_COLOR[etapa] || {bg:'#F3F4F6', color:'#6B7280'};
    return `<div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;">
      <span style="font-size:11px;width:140px;flex-shrink:0;color:var(--text);">${esc(etapa)}</span>
      <div style="flex:1;height:20px;background:var(--border);border-radius:4px;overflow:hidden;">
        <div style="height:100%;width:${pct}%;background:${ec.bg};border-right:2px solid ${ec.color};transition:width 0.4s;"></div>
      </div>
      <span style="font-size:12px;font-weight:600;color:${ec.color};width:24px;text-align:right;">${n}</span>
    </div>`;
  }).join('');

  // Cierre de contactos: % captados vs % descartados sobre el total de cerrados,
  // y desglose de los descartados por motivo
  const cerrados     = aaffCaptTotal + aaffNoCapt;
  const pctCaptados   = cerrados > 0 ? Math.round(aaffCaptTotal / cerrados * 100) : 0;
  const pctDescartados = cerrados > 0 ? 100 - pctCaptados : 0;
  const MOTIVOS = ['Precio','Servicio','Relacional','Otros'];
  const motivosBreakdown = MOTIVOS.map(m => {
    const n = noCaptados.filter(c => c.motivoNoCont === m).length;
    const pct = aaffNoCapt > 0 ? Math.round(n / aaffNoCapt * 100) : 0;
    return { motivo: m, n, pct };
  });
  const sinMotivo = noCaptados.filter(c => !c.motivoNoCont).length;

  const cierreHTML = cerrados === 0
    ? `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;color:var(--muted);font-size:12px;text-align:center;padding:20px 0;">
        <i class="ti ti-target-arrow" style="font-size:22px;margin-bottom:6px;"></i>
        Aún no hay contactos cerrados<br>(Cliente Captado / Descartado)
      </div>`
    : `
      <div style="display:flex;height:22px;border-radius:6px;overflow:hidden;margin-bottom:8px;">
        <div style="width:${pctCaptados}%;background:#7FB89A;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:#fff;">${pctCaptados > 12 ? pctCaptados+'%' : ''}</div>
        <div style="width:${pctDescartados}%;background:#D98C8C;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:#fff;">${pctDescartados > 12 ? pctDescartados+'%' : ''}</div>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:14px;">
        <span style="color:#3E7259;font-weight:600;"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#7FB89A;margin-right:4px;"></span>Captados: ${pctCaptados}% (${aaffCaptTotal})</span>
        <span style="color:#A15A56;font-weight:600;"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#D98C8C;margin-right:4px;"></span>Descartados: ${pctDescartados}% (${aaffNoCapt})</span>
      </div>
      ${aaffNoCapt > 0 ? `
      <div style="font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;margin-bottom:8px;padding-top:8px;border-top:1px solid var(--border);">Motivo de descarte</div>
      ${motivosBreakdown.map(mb => `
        <div style="display:flex;align-items:center;gap:6px;margin-bottom:5px;">
          <span style="font-size:11px;width:64px;flex-shrink:0;color:var(--text);">${esc(mb.motivo)}</span>
          <div style="flex:1;height:10px;background:var(--border);border-radius:4px;overflow:hidden;">
            <div style="height:100%;width:${mb.pct}%;background:#F6E7E6;border-right:2px solid #A15A56;"></div>
          </div>
          <span style="font-size:11px;font-weight:700;color:#A15A56;width:52px;text-align:right;">${mb.n} · ${mb.pct}%</span>
        </div>`).join('')}
      ${sinMotivo > 0 ? `<div style="font-size:10px;color:var(--muted);margin-top:4px;">${sinMotivo} descartado(s) sin motivo indicado</div>` : ''}
      ` : ''}`;

  // Filtros rápidos encima de tabla (se añaden al final del dashboard)
  const fAifinkActual    = document.getElementById('crm-filter-aifink')?.value || '';
  const fMotivo = document.getElementById('crm-filter-motivo')?.value || '';

  el.innerHTML = `
    <!-- KPIs + Cierre de contactos -->
    <div style="display:flex;gap:12px;margin-bottom:16px;flex-wrap:wrap;align-items:stretch;">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;flex:2 1 380px;">
        <div class="kpi-card" style="border-top:3px solid var(--purple);">
          <div class="kpi-icon-row"><i class="ti ti-users" style="color:var(--purple)" aria-hidden="true"></i><div class="kpi-label">TOTAL CONTACTOS</div></div>
          <div class="kpi-value">${total}</div>
          <div class="kpi-sub">${activos} activos</div>
        </div>
        <div class="kpi-card" style="border-top:3px solid #F59E0B;">
          <div class="kpi-icon-row"><i class="ti ti-building" style="color:#F59E0B" aria-hidden="true"></i><div class="kpi-label">AAFF EN GESTIÓN</div></div>
          <div class="kpi-value">${aaffEnGestion}</div>
          <div class="kpi-sub">${ccppEnGestion} CCPP gestionadas</div>
        </div>
        <div class="kpi-card" style="border-top:3px solid #7FB89A;">
          <div class="kpi-icon-row"><i class="ti ti-circle-check" style="color:#7FB89A" aria-hidden="true"></i><div class="kpi-label">AAFF CAPTADOS</div></div>
          <div class="kpi-value">${aaffCaptTotal}</div>
          <div class="kpi-sub">${ccppCaptTotal} CCPP captadas</div>
        </div>
        <div class="kpi-card" style="border-top:3px solid #D98C8C;">
          <div class="kpi-icon-row"><i class="ti ti-circle-x" style="color:#D98C8C" aria-hidden="true"></i><div class="kpi-label">AAFF DESCARTADOS</div></div>
          <div class="kpi-value">${aaffNoCapt}</div>
          <div class="kpi-sub">${ccppNoCapt} CCPP descartadas</div>
        </div>
      </div>
      <div class="dash-card" style="flex:1 1 260px;margin:0;">
        <div class="dash-card-header">
          <i class="ti ti-target-arrow" aria-hidden="true"></i>
          <span>Cierre de Contactos</span>
        </div>
        <div style="margin-top:12px;">${cierreHTML}</div>
      </div>
    </div>
    <!-- Funnel + Servicios -->
    <div class="crm-funnel-servicios" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
      <div class="dash-card">
        <div class="dash-card-header">
          <i class="ti ti-filter" aria-hidden="true"></i>
          <span>Pipeline por Estado AAFF</span>
        </div>
        <div style="margin-top:12px;">${funnelHTML}</div>
        <div class="pipeline-resumen" style="margin-top:12px;padding-top:10px;border-top:1px solid var(--border);display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
          <div style="text-align:center;background:var(--bg);border-radius:var(--r);padding:8px;">
            <div style="font-size:16px;font-weight:700;color:#F59E0B;">${aaffEnGestion}</div>
            <div style="font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;">AAFF en gestión</div>
            <div style="font-size:10px;color:var(--muted);">${ccppEnGestion} CCPP</div>
          </div>
          <div style="text-align:center;background:var(--bg);border-radius:var(--r);padding:8px;">
            <div style="font-size:16px;font-weight:700;color:#7FB89A;">${aaffCaptTotal}</div>
            <div style="font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;">AAFF captados</div>
            <div style="font-size:10px;color:var(--muted);">${ccppCaptTotal} CCPP</div>
          </div>
          <div style="text-align:center;background:var(--bg);border-radius:var(--r);padding:8px;">
            <div style="font-size:16px;font-weight:700;color:#D98C8C;">${aaffNoCapt}</div>
            <div style="font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;">AAFF no captados</div>
            <div style="font-size:10px;color:var(--muted);">${ccppNoCapt} CCPP</div>
          </div>
        </div>
      </div>
      <div class="dash-card">
        <div class="dash-card-header">
          <i class="ti ti-chart-pie" aria-hidden="true"></i>
          <span>Seguimiento de servicios</span>
        </div>
        <div style="margin-top:12px;display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <!-- OFERTADOS -->
          <div>
            <div style="font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;margin-bottom:10px;padding-bottom:4px;border-bottom:2px solid var(--border);">📋 Ofertados</div>
            <div style="font-size:11px;font-weight:700;color:#1D4ED8;margin-bottom:6px;">Aifink</div>
            ${(()=>{const n=todos.filter(c=>c.srv_aifink).length;const pct=total>0?Math.round(n/total*100):0;return '<div style="display:flex;align-items:center;gap:6px;margin-bottom:8px;"><div style="flex:1;height:12px;background:var(--border);border-radius:4px;overflow:hidden;"><div style="height:100%;width:'+pct+'%;background:#DBEAFE;border-right:2px solid #1D4ED8;"></div></div><span style="font-size:12px;font-weight:700;color:#1D4ED8;width:20px;">'+n+'</span></div>';})()}
            <div style="font-size:11px;font-weight:700;color:var(--purple);margin-bottom:6px;">Moore Market</div>
            ${(()=>{
              return [['CAE','srv_cae'],['Cert.','srv_certificados'],['RGPD','srv_rgpd'],['CAE+RGPD','srv_cae_rgpd'],['Pack','srv_pack_completo']].map(([label,key])=>{
                const n=todos.filter(c=>c[key]).length;
                const pct=total>0?Math.round(n/total*100):0;
                return '<div style="display:flex;align-items:center;gap:6px;margin-bottom:5px;"><span style="font-size:11px;width:60px;flex-shrink:0;color:var(--text);">'+label+'</span><div style="flex:1;height:10px;background:var(--border);border-radius:4px;overflow:hidden;"><div style="height:100%;width:'+pct+'%;background:#EDE9FE;border-right:2px solid #5B21B6;"></div></div><span style="font-size:11px;font-weight:700;color:#5B21B6;width:18px;">'+n+'</span></div>';
              }).join('');
            })()}
          </div>
          <!-- CONTRATADOS (solo Cliente Captado) -->
          <div style="background:#F3F7F4;border-radius:var(--r);padding:10px;">
            <div style="font-size:10px;font-weight:700;color:#3E7259;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:10px;padding-bottom:4px;border-bottom:2px solid #7FB89A;">✅ Contratados</div>
            <div style="font-size:11px;font-weight:700;color:#1D4ED8;margin-bottom:6px;">Aifink</div>
            ${(()=>{const n=captados.filter(c=>c.srv_aifink).length;const pct=captados.length>0?Math.round(n/captados.length*100):0;return '<div style="display:flex;align-items:center;gap:6px;margin-bottom:8px;"><div style="flex:1;height:12px;background:#E6F2EB;border-radius:4px;overflow:hidden;"><div style="height:100%;width:'+pct+'%;background:#A9CFBB;border-right:2px solid #5C9E7C;"></div></div><span style="font-size:12px;font-weight:700;color:#3E7259;width:20px;">'+n+'</span></div>';})()}
            <div style="font-size:11px;font-weight:700;color:var(--purple);margin-bottom:6px;">Moore Market</div>
            ${(()=>{
              return [['CAE','srv_cae'],['Cert.','srv_certificados'],['RGPD','srv_rgpd'],['CAE+RGPD','srv_cae_rgpd'],['Pack','srv_pack_completo']].map(([label,key])=>{
                const n=captados.filter(c=>c[key]).length;
                const pct=captados.length>0?Math.round(n/captados.length*100):0;
                return '<div style="display:flex;align-items:center;gap:6px;margin-bottom:5px;"><span style="font-size:11px;width:60px;flex-shrink:0;color:var(--text);">'+label+'</span><div style="flex:1;height:10px;background:#E6F2EB;border-radius:4px;overflow:hidden;"><div style="height:100%;width:'+pct+'%;background:#A9CFBB;border-right:2px solid #5C9E7C;"></div></div><span style="font-size:11px;font-weight:700;color:#3E7259;width:18px;">'+n+'</span></div>';
              }).join('');
            })()}
          </div>
        </div>
      </div>
    </div>`;
}

// ── LISTA DE CONTACTOS ────────────────────────────────────────────────────────
function renderCRMList(contactos) {
  const el = document.getElementById('crm-list');
  if (!el) return;

  if (!contactos.length) {
    el.innerHTML = `<div class="empty-state"><i class="ti ti-users"></i><p>No hay contactos comerciales. Pulsa "+ Nuevo contacto" para añadir.</p></div>`;
    return;
  }

  const ordenEtapa = Object.fromEntries(CRM_ETAPAS.map((e,i) => [e,i]));
  contactos = [...contactos].sort((a,b) => (ordenEtapa[a.etapa]??99) - (ordenEtapa[b.etapa]??99));

  // Helper badges servicios
  const srvBadges = c => {
    const items = [];
    if (c.srv_aifink)        items.push('<span style="background:#DBEAFE;color:#1D4ED8;" class="crm-badge">Aifink</span>');
    if (c.srv_cae)           items.push('<span style="background:#EDE9FE;color:#5B21B6;" class="crm-badge">CAE</span>');
    if (c.srv_certificados)  items.push('<span style="background:#EDE9FE;color:#5B21B6;" class="crm-badge">Cert.</span>');
    if (c.srv_rgpd)          items.push('<span style="background:#EDE9FE;color:#5B21B6;" class="crm-badge">RGPD</span>');
    if (c.srv_cae_rgpd)      items.push('<span style="background:#EDE9FE;color:#5B21B6;" class="crm-badge">CAE+RGPD</span>');
    if (c.srv_pack_completo) items.push('<span style="background:#5B21B6;color:#fff;" class="crm-badge">Pack</span>');
    return items.join('');
  };

  const aifinkBadge = c => {
    if (c.interesadoAifink === 'SI')                        return '<span style="background:#DBEAFE;color:#1D4ED8;" class="crm-badge">✅ Sí</span>';
    if (c.interesadoAifink === 'NO')                        return '<span style="background:#FEE2E2;color:#991B1B;" class="crm-badge">❌ No</span>';
    if (c.interesadoAifink === 'A la espera de contabilidad') return '<span style="background:#FEF3C7;color:#B45309;" class="crm-badge">⏳ Contab.</span>';
    return '<span style="color:var(--muted);font-size:11px;">—</span>';
  };

  // ── VISTA DESKTOP: tabla ────────────────────────────────────────────────
  const tablaHTML = `
    <div class="crm-table-wrap">
      <table class="crm-table">
        <thead>
          <tr>
            <th>AAFF / Empresa</th>
            <th>Contacto</th>
            <th>Prescriptor / Responsable</th>
            <th>Etapa</th>
            <th>Aifink</th>
            <th>Servicios MM</th>
            <th>CCPP</th>
            <th>Próx. acción</th>
            <th style="width:70px;"></th>
          </tr>
        </thead>
        <tbody>
          ${contactos.map(c => {
            const ec = CRM_ETAPA_COLOR[c.etapa] || {bg:'#F3F4F6', color:'#6B7280'};
            return `<tr class="crm-tr" onclick="openModalCRM('${c.id}')">
              <td>
                <div class="crm-cell-main">${esc(c.empresa_cliente||'—')}</div>
                ${c.empresa ? `<div class="crm-cell-sub">${esc(c.empresa)}</div>` : ''}
                ${c.etapa==='Descartado'&&c.motivoNoCont ? `<div class="crm-cell-sub" style="color:#991B1B;">✗ ${esc(c.motivoNoCont)}</div>` : ''}
              </td>
              <td>
                <div class="crm-cell-main">${esc(c.contacto||'—')}</div>
                ${c.telefono ? `<div class="crm-cell-sub"><i class="ti ti-phone" style="font-size:10px;"></i> ${esc(c.telefono)}</div>` : ''}
              </td>
              <td class="crm-cell-sub">
                ${c.prescriptorVisalia ? `<div><i class="ti ti-star" style="color:#F59E0B;font-size:10px;"></i> ${esc(c.prescriptorVisalia)}</div>` : '—'}
                ${c.responsable ? `<div style="color:var(--purple);"><i class="ti ti-user" style="font-size:10px;"></i> ${esc(c.responsable)}</div>` : ''}
              </td>
              <td>
                <span style="background:${ec.bg};color:${ec.color};font-size:11px;font-weight:600;padding:3px 8px;border-radius:20px;white-space:nowrap;">${esc(c.etapa||'—')}</span>
              </td>
              <td>${aifinkBadge(c)}</td>
              <td>${srvBadges(c) || '<span style="color:var(--muted);font-size:11px;">—</span>'}</td>
              <td class="crm-cell-main" style="text-align:center;">${parseInt(c.ccppCaptadas)||0}</td>
              <td>
                ${c.proximaAccion ? `<div class="crm-cell-main" style="color:var(--purple);font-size:11px;">${esc(c.proximaAccion)}</div>` : '<span style="color:var(--muted);font-size:11px;">—</span>'}
                ${c.fechaProximaAccion ? `<div class="crm-cell-sub">${esc(c.fechaProximaAccion)}</div>` : ''}
              </td>
              <td onclick="event.stopPropagation()" style="text-align:right;">
                <button onclick="openModalCRM('${c.id}')" class="btn-sm" title="Editar"><i class="ti ti-edit" style="font-size:12px;"></i></button>
                <button onclick="deleteCRM('${c.id}')" class="btn-sm" style="color:var(--danger);" title="Eliminar"><i class="ti ti-trash" style="font-size:12px;"></i></button>
              </td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>`;

  // ── VISTA MÓVIL: cards apiladas ─────────────────────────────────────────
  const cardsHTML = `
    <div class="crm-cards-mob">
      ${contactos.map(c => {
        const ec = CRM_ETAPA_COLOR[c.etapa] || {bg:'#F3F4F6', color:'#6B7280'};
        return `<div class="crm-card-mob" onclick="openModalCRM('${c.id}')">
          <div class="crm-card-mob-header">
            <div>
              <div class="crm-cell-main">${esc(c.empresa_cliente||'Sin nombre')}</div>
              ${c.contacto ? `<div class="crm-cell-sub">${esc(c.contacto)}${c.telefono?' · '+esc(c.telefono):''}</div>` : ''}
            </div>
            <span style="background:${ec.bg};color:${ec.color};font-size:10px;font-weight:600;padding:2px 8px;border-radius:20px;flex-shrink:0;">${esc(c.etapa||'—')}</span>
          </div>
          <div class="crm-card-mob-body">
            ${c.prescriptorVisalia ? `<div class="crm-cell-sub"><i class="ti ti-star" style="color:#F59E0B;font-size:10px;"></i> ${esc(c.prescriptorVisalia)}</div>` : ''}
            ${c.responsable ? `<div class="crm-cell-sub" style="color:var(--purple);"><i class="ti ti-user" style="font-size:10px;"></i> ${esc(c.responsable)}</div>` : ''}
            <div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px;">
              ${aifinkBadge(c)}
              ${srvBadges(c)}
              ${parseInt(c.ccppCaptadas)>0 ? `<span class="crm-badge" style="background:#EDE9FE;color:#5B21B6;">${c.ccppCaptadas} CCPP</span>` : ''}
            </div>
            ${c.proximaAccion ? `<div class="crm-cell-sub" style="color:var(--purple);margin-top:4px;"><i class="ti ti-clock" style="font-size:10px;"></i> ${esc(c.proximaAccion)}</div>` : ''}
          </div>
          <div class="crm-card-mob-actions" onclick="event.stopPropagation()">
            <button onclick="openModalCRM('${c.id}')" class="btn-sm"><i class="ti ti-edit" style="font-size:12px;"></i> Editar</button>
            <button onclick="deleteCRM('${c.id}')" class="btn-sm" style="color:var(--danger);"><i class="ti ti-trash" style="font-size:12px;"></i></button>
          </div>
        </div>`;
      }).join('')}
    </div>`;

  el.innerHTML = tablaHTML + cardsHTML;
}


// Gestiona el clic en los chips de etapa del pipeline CRM:
// marca el chip activo, guarda el valor en el input oculto, muestra el aviso
// de "cierre de contacto" para Cliente Captado/Descartado y el motivo para Descartado
function seleccionarEtapaCRM(etapa) {
  const hidden = document.getElementById('crm-etapa');
  if (hidden) hidden.value = etapa;

  document.querySelectorAll('.crm-etapa-chip').forEach(chip => {
    const activo = chip.dataset.etapa === etapa;
    const ec = CRM_ETAPA_COLOR[chip.dataset.etapa] || {color:'#6B7280'};
    chip.style.outline   = activo ? `2px solid ${ec.color}` : 'none';
    chip.style.boxShadow = activo ? `0 0 0 1px ${ec.color}` : 'none';
    const check = chip.querySelector('.crm-etapa-check');
    if (check) check.style.display = activo ? 'inline' : 'none';
  });

  const esCierre = etapa === 'Cliente Captado' || etapa === 'Descartado';
  const aviso = document.getElementById('crm-etapa-cierre-aviso');
  if (aviso) aviso.style.display = esCierre ? 'flex' : 'none';

  const motivoWrap = document.getElementById('crm-motivo-wrap');
  if (motivoWrap) motivoWrap.style.display = etapa === 'Descartado' ? '' : 'none';
}

// ── MODAL NUEVO / EDITAR CONTACTO ─────────────────────────────────────────────
function openModalCRM(id) {
  const c = id ? (data.contactos||[]).find(x=>x.id===id)||{} : {};

  // Chips de color para el estado del pipeline (sustituye al <select> nativo)
  // Cliente Captado y Descartado son etapas de CIERRE: se marcan con 🔒 y disparan el aviso
  const ETAPAS_CIERRE = ['Cliente Captado','Descartado'];
  const etapaActual = c.etapa || CRM_ETAPAS[0];
  const etapaChips = CRM_ETAPAS.map(e => {
    const ec = CRM_ETAPA_COLOR[e] || {bg:'#F3F4F6', color:'#6B7280'};
    const esCierre = ETAPAS_CIERRE.includes(e);
    const activo = etapaActual === e;
    return `<button type="button" class="crm-etapa-chip" data-etapa="${esc(e)}" onclick="seleccionarEtapaCRM('${esc(e)}')"
      style="display:flex;align-items:center;gap:6px;padding:7px 12px;border-radius:20px;background:${ec.bg};color:${ec.color};font-size:12px;font-weight:600;cursor:pointer;border:${esCierre?'1.5px dashed '+ec.color+'88':'1px solid '+ec.color+'33'};${activo?`outline:2px solid ${ec.color};box-shadow:0 0 0 1px ${ec.color};`:''}">
      <span class="crm-etapa-check" style="display:${activo?'inline':'none'};">✓</span>${esCierre?'🔒 ':''}${esc(e)}
    </button>`;
  }).join('');

  const motivoOpts = ['Precio','Servicio','Relacional','Otros'].map(m =>
    `<label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:13px;background:var(--bg);border:1px solid var(--border);border-radius:var(--r);padding:6px 10px;">
      <input type="radio" name="crm-motivo" value="${m}" ${c.motivoNoCont===m?'checked':''} style="accent-color:var(--purple);">${m}
    </label>`).join('');

  const prescOpts = (data.prescriptores||[]).map(p =>
    `<option value="${esc(p.nombre)}" ${c.prescriptorVisalia===p.nombre?'selected':''}>${esc(p.nombre)} — ${esc(p.zona||'')}</option>`).join('');

  const empresaOpts = getUserEmpresas().map(e =>
    `<option value="${esc(e)}" ${c.empresa===e?'selected':''}>${esc(e)}</option>`).join('');

  const proyOpts2 = getProyectosVisibles()
    .filter(p => !c.empresa || p.empresa === c.empresa)
    .map(p =>
    `<option value="${p.id}" ${c.proyecto_id===p.id?'selected':''}>${esc(p.nombre)}${p.empresa?' ('+p.empresa+')':''}</option>`).join('');

  const mmSrvOpts = [
    ['crm-srv-cae','srv_cae','CAE'],
    ['crm-srv-certificados','srv_certificados','Certificados'],
    ['crm-srv-rgpd','srv_rgpd','RGPD'],
    ['crm-srv-cae-rgpd','srv_cae_rgpd','CAE + RGPD'],
    ['crm-srv-pack-completo','srv_pack_completo','Pack completo']
  ].map(([id2,key,label]) =>
    `<label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px;margin-bottom:5px;">
      <input type="checkbox" id="${id2}" ${c[key]?'checked':''} style="width:15px;height:15px;accent-color:var(--purple);">
      ${label}
    </label>`).join('');

  const aifinkInteresOpts = [
    ['SI','✅ Sí'],['NO','❌ No'],
    ['A la espera de contabilidad','⏳ A la espera de contabilidad']
  ].map(([v,l]) => `<option value="${v}" ${c.interesadoAifink===v?'selected':''}>${l}</option>`).join('');

  const eliminarBtn = id ? `<div style="text-align:right;margin-top:4px;">
    <button onclick="deleteCRM('${id}')" style="font-size:12px;color:var(--danger);background:none;border:none;cursor:pointer;">
      <i class="ti ti-trash"></i> Eliminar contacto
    </button>
  </div>` : '';

  const body = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:0 16px;">

    <div style="grid-column:1/-1;"><div style="font-size:11px;font-weight:700;color:var(--purple);text-transform:uppercase;letter-spacing:0.05em;margin:8px 0 12px;padding-bottom:6px;border-bottom:2px solid var(--purple-l);">Estado Pipeline</div></div>
    <div class="form-group" style="grid-column:1/-1;">
      <div style="display:flex;flex-wrap:wrap;gap:8px;">${etapaChips}</div>
      <input type="hidden" id="crm-etapa" value="${esc(etapaActual)}">
      <div id="crm-etapa-cierre-aviso" style="display:${ETAPAS_CIERRE.includes(etapaActual)?'flex':'none'};align-items:center;gap:8px;margin-top:10px;padding:8px 12px;background:#FFFBEB;border:1px solid #FDE68A;border-radius:var(--r);font-size:12px;color:#92400E;">
        <i class="ti ti-lock" style="font-size:14px;"></i>
        <span>Esta etapa <strong>cierra</strong> el contacto: deja de contar como "en gestión" y pasa al sumatorio de captados/descartados del dashboard.</span>
      </div>
    </div>
    <div class="form-group" id="crm-motivo-wrap" style="display:${c.etapa==='Descartado'?'':'none'};grid-column:1/-1;">
      <label>Motivo de no contratación</label>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;">${motivoOpts}</div>
      <textarea id="crm-motivoDetalle" style="margin-top:8px;font-size:12px;min-height:48px;" placeholder="Detalle adicional...">${esc(c.motivoDetalle||'')}</textarea>
    </div>

    <div style="grid-column:1/-1;"><div style="font-size:11px;font-weight:700;color:var(--purple);text-transform:uppercase;letter-spacing:0.05em;margin:16px 0 12px;padding-bottom:6px;border-bottom:2px solid var(--purple-l);">Prescriptor Visalia</div></div>
    <div style="grid-column:1/-1;" class="form-group">
      <select id="crm-prescriptorVisalia">
        <option value="">— Sin prescriptor —</option>
        ${prescOpts}
      </select>
    </div>

    <div style="grid-column:1/-1;"><div style="font-size:11px;font-weight:700;color:var(--purple);text-transform:uppercase;letter-spacing:0.05em;margin:16px 0 12px;padding-bottom:6px;border-bottom:2px solid var(--purple-l);">Datos del contacto</div></div>
    <div class="form-group"><label>Empresa / AAFF *</label>
      <input id="crm-empresa_cliente" value="${esc(c.empresa_cliente||'')}" placeholder="Nombre de la empresa cliente" autocomplete="off">
    </div>
    <div class="form-group"><label>Persona de contacto</label>
      <input id="crm-contacto" value="${esc(c.contacto||'')}" placeholder="Nombre y apellidos" autocomplete="off">
    </div>
    <div class="form-group"><label>Teléfono</label>
      <input id="crm-telefono" value="${esc(c.telefono||'')}" placeholder="600 000 000" autocomplete="off">
    </div>
    <div class="form-group"><label>Email</label>
      <input id="crm-email_contacto" type="text" inputmode="email" value="${esc(c.email_contacto||'')}" placeholder="email@empresa.com" autocomplete="off">
    </div>
    <div class="form-group"><label>Dirección</label>
      <input id="crm-direccion" value="${esc(c.direccion||'')}" placeholder="C/ Ejemplo, 1" autocomplete="off">
    </div>
    <div class="form-group"><label>Población</label>
      <input id="crm-poblacion" value="${esc(c.poblacion||'')}" placeholder="Ciudad" autocomplete="off">
    </div>
    <div class="form-group"><label>Provincia</label>
      <input id="crm-provincia" value="${esc(c.provincia||'')}" placeholder="Provincia" autocomplete="off">
    </div>
    <div class="form-group"><label>CP</label>
      <input id="crm-cp" value="${esc(c.cp||'')}" placeholder="00000" autocomplete="off">
    </div>

    <div style="grid-column:1/-1;"><div style="font-size:11px;font-weight:700;color:var(--purple);text-transform:uppercase;letter-spacing:0.05em;margin:16px 0 12px;padding-bottom:6px;border-bottom:2px solid var(--purple-l);">Oportunidad comercial</div></div>
    <div class="form-group"><label>Interesado en Aifink</label>
      <select id="crm-interesadoAifink">
        <option value="">—</option>
        ${aifinkInteresOpts}
      </select>
    </div>
    <div class="form-group"><label>Comunidades en gestión (CCPP)</label>
      <input id="crm-ccppCaptadas" type="number" value="${esc(String(c.ccppCaptadas||''))}" placeholder="Nº comunidades" autocomplete="off">
    </div>
    <div class="form-group"><label>Programa actual del cliente</label>
      <input id="crm-programaActual" value="${esc(c.programaActual||'')}" placeholder="Ej. Gesfincas..." autocomplete="off">
    </div>
    <div class="form-group"><label>Proveedor competidor</label>
      <input id="crm-competidor" value="${esc(c.competidor||'')}" placeholder="Empresa competidora" autocomplete="off">
    </div>
    <div class="form-group"><label>Precio competidor (€)</label>
      <input id="crm-precioCompetidor" value="${esc(c.precioCompetidor||'')}" placeholder="0" autocomplete="off">
    </div>

    <div style="grid-column:1/-1;"><div style="font-size:11px;font-weight:700;color:var(--purple);text-transform:uppercase;letter-spacing:0.05em;margin:16px 0 12px;padding-bottom:6px;border-bottom:2px solid var(--purple-l);">Servicios de interés</div></div>
    <div style="background:var(--bg);border:1px solid var(--border);border-radius:var(--r);padding:12px;">
      <div style="font-size:11px;font-weight:700;color:#1D4ED8;text-transform:uppercase;margin-bottom:8px;">Aifink</div>
      <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px;">
        <input type="checkbox" id="crm-srv-aifink" ${c.srv_aifink?'checked':''} style="width:15px;height:15px;accent-color:#1D4ED8;">
        Plataforma Aifink
      </label>
    </div>
    <div style="background:var(--bg);border:1px solid var(--border);border-radius:var(--r);padding:12px;">
      <div style="font-size:11px;font-weight:700;color:var(--purple);text-transform:uppercase;margin-bottom:8px;">Moore Market</div>
      ${mmSrvOpts}
    </div>

    <div style="grid-column:1/-1;"><div style="font-size:11px;font-weight:700;color:var(--purple);text-transform:uppercase;letter-spacing:0.05em;margin:16px 0 12px;padding-bottom:6px;border-bottom:2px solid var(--purple-l);">Vinculación y seguimiento</div></div>
    <div class="form-group"><label>Empresa</label>
      <select id="crm-empresa" onchange="_filtrarProyectosCRM()">
        <option value="">— Selecciona empresa —</option>
        ${empresaOpts}
      </select>
    </div>
    <div class="form-group"><label>Proyecto vinculado</label>
      <select id="crm-proyecto_id">
        <option value="">— Sin vincular —</option>
        ${proyOpts2}
      </select>
    </div>
    <div class="form-group"><label>Responsable comercial</label>
      <select id="crm-responsable">
        <option value="">—</option>
        ${optListUsuarios(c.responsable||'')}
      </select>
    </div>
    <div class="form-group"><label>Fecha demo</label>
      <input type="date" id="crm-fechaDemo" value="${esc(c.fechaDemo||'')}">
    </div>
    <div class="form-group"><label>Fecha envío propuesta</label>
      <input type="date" id="crm-fechaPropuesta" value="${esc(c.fechaPropuesta||'')}">
    </div>
    <div class="form-group"><label>Fecha firma contrato</label>
      <input type="date" id="crm-fechaContrato" value="${esc(c.fechaContrato||'')}">
    </div>
    <div class="form-group"><label>Fecha inicio implantación</label>
      <input type="date" id="crm-fechaImplantacion" value="${esc(c.fechaImplantacion||'')}">
    </div>
    <div class="form-group"><label>Próxima acción</label>
      <input id="crm-proximaAccion" value="${esc(c.proximaAccion||'')}" placeholder="Ej. Llamar para seguimiento" autocomplete="off">
    </div>
    <div class="form-group"><label>Fecha próxima acción</label>
      <input type="date" id="crm-fechaProximaAccion" value="${esc(c.fechaProximaAccion||'')}">
    </div>
    <div style="grid-column:1/-1;" class="form-group"><label>Observaciones</label>
      <textarea id="crm-observaciones" style="min-height:80px;" placeholder="Notas, detalles...">${esc(c.observaciones||'')}</textarea>
    </div>
    ${eliminarBtn}
  </div>`;

  _modalCustomCallback = () => {
    const empresa_cliente = document.getElementById('crm-empresa_cliente')?.value?.trim();
    if (!empresa_cliente) { showToast('El nombre de empresa/AAFF es obligatorio'); return; }

    const campos = ['empresa_cliente','contacto','telefono','email_contacto','direccion',
      'poblacion','provincia','cp','etapa','ccppCaptadas','programaActual',
      'prescriptorVisalia','interesadoAifink','competidor','precioCompetidor','motivoDetalle',
      'empresa','proyecto_id','responsable','fechaDemo','fechaPropuesta','fechaContrato',
      'fechaImplantacion','proximaAccion','fechaProximaAccion','observaciones'];

    const obj = { id: id || ('crm'+Date.now()) };
    campos.forEach(f => {
      const el = document.getElementById('crm-'+f);
      if (el) obj[f] = el.value?.trim ? el.value.trim() : el.value;
    });

    // Radio motivo
    const motivoRadio = document.querySelector('input[name="crm-motivo"]:checked');
    obj.motivoNoCont = motivoRadio ? motivoRadio.value : '';

    // Checkboxes servicios
    obj.srv_aifink        = document.getElementById('crm-srv-aifink')?.checked || false;
    obj.srv_cae           = document.getElementById('crm-srv-cae')?.checked || false;
    obj.srv_certificados  = document.getElementById('crm-srv-certificados')?.checked || false;
    obj.srv_rgpd          = document.getElementById('crm-srv-rgpd')?.checked || false;
    obj.srv_cae_rgpd      = document.getElementById('crm-srv-cae-rgpd')?.checked || false;
    obj.srv_pack_completo = document.getElementById('crm-srv-pack-completo')?.checked || false;

    if (!data.contactos) data.contactos = [];
    if (id) {
      const idx = data.contactos.findIndex(x=>x.id===id);
      if (idx>=0) data.contactos[idx] = obj; else data.contactos.push(obj);
    } else {
      data.contactos.push(obj);
    }

    // Crear/actualizar/eliminar evento en agenda según la fecha de próxima acción
    // Solo se exige la FECHA; el texto de la acción es opcional (se usa un título por defecto si falta)
    const tieneProxAccion = !!obj.fechaProximaAccion;
    if (!Array.isArray(data.eventos)) data.eventos = [];
    const evId = 'ev_crm_' + obj.id; // id determinista y estable por contacto
    if (tieneProxAccion) {
      obj._eventoAgendaId = evId;  // guardar referencia en el contacto
      const tituloAccion = obj.proximaAccion || 'Seguimiento comercial';
      const eventoAgenda = {
        id: evId,
        titulo: '[CRM] ' + tituloAccion + ' — ' + (obj.empresa_cliente || empresa_cliente),
        fecha: obj.fechaProximaAccion,
        hora: '',
        empresa: obj.empresa || '',
        responsable: obj.responsable || '',
        estado: 'Pendiente',
        notas: 'Próxima acción CRM: ' + (obj.empresa_cliente || empresa_cliente),
        _crmContactoId: obj.id
      };
      const evIdx = data.eventos.findIndex(e => e.id === evId);
      if (evIdx >= 0) data.eventos[evIdx] = eventoAgenda;
      else data.eventos.push(eventoAgenda);
    } else {
      // Sin fecha de próxima acción: eliminar el evento vinculado si existía
      delete obj._eventoAgendaId;
      const evIdx = data.eventos.findIndex(e => e.id === evId);
      if (evIdx >= 0) data.eventos.splice(evIdx, 1);
    }

    // Asegurar que el contacto tiene _eventoAgendaId actualizado
    const idxFinal = data.contactos.findIndex(x => x.id === obj.id);
    if (idxFinal >= 0) data.contactos[idxFinal] = obj;

    if (fbConnected && fbRef) {
      // IMPORTANTE: escribir contactos y eventos en UNA sola actualización atómica.
      // Si se hacen dos .set() seguidos, el listener realtime de 'holding-data' puede
      // disparar entre medias y sobreescribir el "data" local con la versión del
      // servidor (que aún no tiene el evento nuevo), perdiendo el evento antes de
      // llegar a guardarlo. update() con varias rutas evita esa condición de carrera.
      fbRef.update({ contactos: data.contactos, eventos: data.eventos }, err => {
        if (err) { showToast('Error guardando: ' + err.message); return; }
        logAction(id ? 'EDITAR' : 'CREAR', 'contacto_crm', empresa_cliente);
        closeModal(); renderCRM();
        showToast((id ? 'Contacto actualizado ✓' : 'Contacto creado ✓') +
          (tieneProxAccion ? ' · 📅 Evento en agenda creado' : ''));
      });
    } else {
      saveData(); closeModal(); renderCRM();
      showToast(id ? 'Contacto actualizado ✓' : 'Contacto creado ✓');
    }
  };

  openModalCustom(id ? 'Editar contacto' : 'Nuevo contacto comercial', body);
}

function deleteCRM(id) {
  if (!confirm('¿Eliminar este contacto comercial?')) return;
  data.contactos = (data.contactos||[]).filter(c=>c.id!==id);
  // Eliminar también el evento de agenda vinculado a este contacto, si existe
  const evId = 'ev_crm_' + id;
  data.eventos = (data.eventos||[]).filter(e=>e.id!==evId);
  if (fbConnected && fbRef) {
    fbRef.update({ contactos: data.contactos, eventos: data.eventos });
  } else {
    saveData();
  }
  closeModal(); renderCRM();
  showToast('Contacto eliminado');
}

/* ═══════════════════════════════════════════════════════════════════════════
   PRESCRIPTORES VISALIA — Configuración
   ═══════════════════════════════════════════════════════════════════════════ */

function renderPrescriptores() {
  const el = document.getElementById('prescriptores-list');
  if (!el) return;
  const lista = data.prescriptores || [];

  if (!lista.length) {
    el.innerHTML = '<p style="color:var(--muted);font-size:13px;">No hay prescriptores. Pulsa "+ Nuevo prescriptor".</p>';
  } else {
    el.innerHTML = `<div style="overflow-x:auto;">
      <table style="width:100%;border-collapse:collapse;font-size:13px;">
        <thead>
          <tr style="background:var(--bg);border-bottom:2px solid var(--border);">
            <th style="text-align:left;padding:8px 12px;color:var(--muted);font-size:11px;text-transform:uppercase;">Nombre</th>
            <th style="text-align:left;padding:8px 12px;color:var(--muted);font-size:11px;text-transform:uppercase;">Rol</th>
            <th style="text-align:left;padding:8px 12px;color:var(--muted);font-size:11px;text-transform:uppercase;">Zona</th>
            <th style="text-align:left;padding:8px 12px;color:var(--muted);font-size:11px;text-transform:uppercase;">Teléfono</th>
            <th style="text-align:left;padding:8px 12px;color:var(--muted);font-size:11px;text-transform:uppercase;">Email</th>
            <th style="text-align:left;padding:8px 12px;color:var(--muted);font-size:11px;text-transform:uppercase;">Propuesta</th>
            <th style="padding:8px;width:60px;"></th>
          </tr>
        </thead>
        <tbody>
          ${lista.map((p,i) => `<tr style="border-bottom:1px solid var(--border);" onmouseover="this.style.background='var(--surface)'" onmouseout="this.style.background=''">
            <td style="padding:10px 12px;font-weight:600;">${esc(p.nombre||'')}</td>
            <td style="padding:10px 12px;font-size:12px;color:var(--muted);">${esc(p.rol||'')}</td>
            <td style="padding:10px 12px;font-size:12px;color:var(--muted);">${esc(p.zona||'')}</td>
            <td style="padding:10px 12px;font-size:12px;">${esc(p.telefono||'')}</td>
            <td style="padding:10px 12px;font-size:12px;">${esc(p.email||'')}</td>
            <td style="padding:10px 12px;text-align:center;">
              <span style="font-size:11px;font-weight:600;padding:2px 8px;border-radius:10px;background:${p.propuestaEnviada==='SÍ'?'#D1FAE5':'#F3F4F6'};color:${p.propuestaEnviada==='SÍ'?'#065F46':'#6B7280'};">${esc(p.propuestaEnviada||'—')}</span>
            </td>
            <td style="padding:10px 8px;text-align:right;">
              <button onclick="openModalPrescriptor(${i})" class="btn-sm"><i class="ti ti-edit" style="font-size:12px;"></i></button>
            </td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
  }

  const btn = document.getElementById('btn-add-prescriptor');
  if (btn) {
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);
    newBtn.addEventListener('click', () => openModalPrescriptor(null));
  }
}

function openModalPrescriptor(idx) {
  const p = idx !== null ? (data.prescriptores||[])[idx] || {} : {};
  const body = `
    <div class="form-row">
      <div class="form-group"><label>Nombre *</label>
        <input id="presc-nombre" value="${esc(p.nombre||'')}" placeholder="Nombre completo" autocomplete="off">
      </div>
      <div class="form-group"><label>Rol</label>
        <input id="presc-rol" value="${esc(p.rol||'')}" placeholder="Autónomo, Empleado..." autocomplete="off">
      </div>
    </div>
    <div class="form-group"><label>Zona geográfica</label>
      <input id="presc-zona" value="${esc(p.zona||'')}" placeholder="Ej. Catalunya y Aragón" autocomplete="off">
    </div>
    <div class="form-row">
      <div class="form-group"><label>Teléfono</label>
        <input id="presc-telefono" value="${esc(p.telefono||'')}" placeholder="600 000 000" autocomplete="off">
      </div>
      <div class="form-group"><label>Email</label>
        <input id="presc-email" type="text" inputmode="email" value="${esc(p.email||'')}" placeholder="email@grupovisalia.com" autocomplete="off">
      </div>
    </div>
    <div class="form-group"><label>Propuesta enviada</label>
      <select id="presc-propuesta">
        <option value="">—</option>
        <option value="SÍ" ${p.propuestaEnviada==='SÍ'?'selected':''}>SÍ</option>
        <option value="NO" ${p.propuestaEnviada==='NO'?'selected':''}>NO</option>
      </select>
    </div>
    <div class="form-group"><label>Observaciones</label>
      <textarea id="presc-obs" style="min-height:64px;" autocomplete="off">${esc(p.obs||'')}</textarea>
    </div>
    ${idx!==null ? `<div style="text-align:right;margin-top:8px;">
      <button onclick="eliminarPrescriptor(${idx})" style="font-size:12px;color:var(--danger);background:none;border:none;cursor:pointer;">
        <i class="ti ti-trash"></i> Eliminar
      </button>
    </div>` : ''}`;

  openModalCustom(idx !== null ? 'Editar prescriptor' : 'Nuevo prescriptor', body);

  _modalCustomCallback = () => {
    const nombre = document.getElementById('presc-nombre')?.value?.trim();
    if (!nombre) { showToast('El nombre es obligatorio'); return; }
    const obj = {
      nombre,
      rol:              document.getElementById('presc-rol')?.value?.trim() || '',
      zona:             document.getElementById('presc-zona')?.value?.trim() || '',
      telefono:         document.getElementById('presc-telefono')?.value?.trim() || '',
      email:            document.getElementById('presc-email')?.value?.trim() || '',
      propuestaEnviada: document.getElementById('presc-propuesta')?.value || '',
      obs:              document.getElementById('presc-obs')?.value?.trim() || '',
    };
    if (!data.prescriptores) data.prescriptores = [];
    if (idx !== null) data.prescriptores[idx] = obj;
    else data.prescriptores.push(obj);

    if (fbConnected && fbRef) {
      fbRef.child('prescriptores').set(data.prescriptores, err => {
        if (err) { showToast('Error: '+err.message); return; }
        closeModal(); renderPrescriptores();
        showToast(idx !== null ? 'Prescriptor actualizado ✓' : 'Prescriptor añadido ✓');
      });
    } else { saveData(); closeModal(); renderPrescriptores(); }
  };
}

function eliminarPrescriptor(idx) {
  if (!confirm('¿Eliminar este prescriptor?')) return;
  data.prescriptores.splice(idx, 1);
  if (fbConnected && fbRef) fbRef.child('prescriptores').set(data.prescriptores);
  else saveData();
  closeModal(); renderPrescriptores();
  showToast('Prescriptor eliminado');
}

/* ═══════════════════════════════════════════════════
   M&A — MOORE CAPITAL PARTNERS
   ═══════════════════════════════════════════════════ */

function getMyAInversores() { if (!Array.isArray(data.myaInversores)) data.myaInversores = []; return data.myaInversores; }
function getMyAPipeline()   { if (!Array.isArray(data.myaPipeline))   data.myaPipeline   = []; return data.myaPipeline; }

const MYA_ETAPAS = ['Contacto','Email enviado','Teaser + NDA','IM enviado','Reunión','KYC / Doc Legal','Firmado','Descartado'];
const MYA_ETAPA_COLOR = {
  'Contacto':          {bg:'#F3F4F6', color:'#4B5563'},
  'Email enviado':     {bg:'#E4EEF9', color:'#1762A8'},
  'Teaser + NDA':      {bg:'#FDF0DC', color:'#B06C10'},
  'IM enviado':        {bg:'#EEEDF8', color:'#4C45A5'},
  'Reunión':           {bg:'#E0F4EE', color:'#0D6B52'},
  'KYC / Doc Legal':   {bg:'#FDECDC', color:'#D9660D'},
  'Firmado':           {bg:'#E8F4E0', color:'#2E6B14'},
  'Descartado':        {bg:'#FAEAEA', color:'#9E2B2B'},
};
const MYA_TIERS = {
  '1': 'Tier 1 — Contacto directo',
  '2': 'Tier 2 — A través de sub-advisor',
  '3': 'Tier 3 — Necesita acceso',
  '4': 'Tier 4 — Institucional',
};

function switchMyASubTab(view) {
  document.querySelectorAll('.mya-subtab-btn').forEach(b => b.classList.toggle('active', b.dataset.myaview === view));
  const vDash = document.getElementById('mya-view-dashboard');
  const vPipe = document.getElementById('mya-view-pipeline');
  const vConf = document.getElementById('mya-view-config');
  if (vDash) vDash.style.display = view === 'dashboard' ? '' : 'none';
  if (vPipe) vPipe.style.display = view === 'pipeline'  ? '' : 'none';
  if (vConf) vConf.style.display = view === 'config'    ? '' : 'none';
  if (view === 'dashboard') renderMyADashboard();
  if (view === 'pipeline')  renderMyAPipeline();
  if (view === 'config')    { renderMyAConfig(); renderMyASubadvisor(); }
}

function fmtEUR(v) { return v ? Number(v).toLocaleString('es-ES') + ' €' : '—'; }

function renderMyADashboard() {
  const el = document.getElementById('mya-dashboard-content');
  if (!el) return;

  const items = getMyAPipeline();
  const activos = items.filter(p => p.etapa !== 'Firmado' && p.etapa !== 'Descartado');
  const firmados = items.filter(p => p.etapa === 'Firmado');
  const num = v => Number(v) || 0;

  const pipelineActivoEUR = activos.reduce((s,p) => s + num(p.inversion), 0);
  const totalFirmadoEUR   = firmados.reduce((s,p) => s + num(p.inversion), 0);

  // Comisiones Moore
  const comisionCobrada  = items.filter(p => p.comisionImporte && p.comisionEstado === 'Cobrada').reduce((s,p) => s + num(p.comisionImporte), 0);
  const comisionPendiente = items.filter(p => p.comisionImporte && p.comisionEstado !== 'Cobrada').reduce((s,p) => s + num(p.comisionImporte), 0);

  // Comisiones Sub-Advisor
  const subPagada    = items.filter(p => p.comisionSubadvisorImporte && p.comisionSubadvisorEstado === 'Pagada').reduce((s,p) => s + num(p.comisionSubadvisorImporte), 0);
  const subPendiente = items.filter(p => p.comisionSubadvisorImporte && p.comisionSubadvisorEstado !== 'Pagada').reduce((s,p) => s + num(p.comisionSubadvisorImporte), 0);

  // Funnel por etapa
  const funnelHTML = MYA_ETAPAS.map(etapa => {
    const n = items.filter(p => p.etapa === etapa).length;
    const pct = items.length > 0 ? Math.round(n/items.length*100) : 0;
    const ec = MYA_ETAPA_COLOR[etapa] || {bg:'#F3F4F6', color:'#6B7280'};
    return `<div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;">
      <span style="font-size:11px;width:130px;flex-shrink:0;color:var(--text);">${esc(etapa)}</span>
      <div style="flex:1;height:20px;background:var(--border);border-radius:4px;overflow:hidden;">
        <div style="height:100%;width:${pct}%;background:${ec.bg};border-right:2px solid ${ec.color};transition:width 0.4s;"></div>
      </div>
      <span style="font-size:12px;font-weight:600;color:${ec.color};width:24px;text-align:right;">${n}</span>
    </div>`;
  }).join('');

  // Desglose por Tier
  const tierHTML = Object.entries(MYA_TIERS).map(([k,label]) => {
    const enTier = items.filter(p => String(p.tier) === k);
    if (!enTier.length) return '';
    const suma = enTier.reduce((s,p) => s + num(p.inversion), 0);
    return `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border);">
      <span style="font-size:12px;color:var(--text);">${esc(label)}</span>
      <span style="font-size:12px;font-weight:600;">${enTier.length} op. · ${fmtEUR(suma)}</span>
    </div>`;
  }).join('') || `<p style="font-size:12px;color:var(--muted);">Sin datos todavía</p>`;

  // Desglose por Gestor / Relación
  const gestores = [...new Set(items.map(p=>p.relacion).filter(Boolean))];
  const gestorHTML = gestores.length ? gestores.map(g => {
    const deGestor = items.filter(p => p.relacion === g);
    const suma = deGestor.reduce((s,p) => s + num(p.inversion), 0);
    return `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border);">
      <span style="font-size:12px;color:var(--text);">${esc(g)}</span>
      <span style="font-size:12px;font-weight:600;">${deGestor.length} op. · ${fmtEUR(suma)}</span>
    </div>`;
  }).join('') : `<p style="font-size:12px;color:var(--muted);">Sin datos todavía</p>`;

  el.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin-bottom:16px;">
      <div class="kpi-card" style="border-top:3px solid var(--purple);">
        <div class="kpi-icon-row"><i class="ti ti-route" style="color:var(--purple)" aria-hidden="true"></i><div class="kpi-label">PIPELINE ACTIVO</div></div>
        <div class="kpi-value">${fmtEUR(pipelineActivoEUR)}</div>
        <div class="kpi-sub">${activos.length} operaciones en curso</div>
      </div>
      <div class="kpi-card" style="border-top:3px solid #2E6B14;">
        <div class="kpi-icon-row"><i class="ti ti-circle-check" style="color:#2E6B14" aria-hidden="true"></i><div class="kpi-label">TOTAL FIRMADO</div></div>
        <div class="kpi-value">${fmtEUR(totalFirmadoEUR)}</div>
        <div class="kpi-sub">${firmados.length} operaciones cerradas</div>
      </div>
      <div class="kpi-card" style="border-top:3px solid #065F46;">
        <div class="kpi-icon-row"><i class="ti ti-cash" style="color:#065F46" aria-hidden="true"></i><div class="kpi-label">COMISIÓN MOORE COBRADA</div></div>
        <div class="kpi-value">${fmtEUR(comisionCobrada)}</div>
        <div class="kpi-sub">${comisionPendiente>0 ? `<span class="kpi-warn">⚠ ${fmtEUR(comisionPendiente)} pendiente</span>` : 'Sin pendientes'}</div>
      </div>
      <div class="kpi-card" style="border-top:3px solid #4C45A5;">
        <div class="kpi-icon-row"><i class="ti ti-briefcase" style="color:#4C45A5" aria-hidden="true"></i><div class="kpi-label">COMISIÓN SUB-ADVISOR PAGADA</div></div>
        <div class="kpi-value">${fmtEUR(subPagada)}</div>
        <div class="kpi-sub">${subPendiente>0 ? `<span class="kpi-warn">⚠ ${fmtEUR(subPendiente)} pendiente</span>` : 'Sin pendientes'}</div>
      </div>
    </div>

    <div class="mya-dashboard-grid">
      <div class="dash-card">
        <div class="dash-card-header">
          <i class="ti ti-filter" aria-hidden="true"></i>
          <span>Pipeline por Etapa</span>
        </div>
        <div style="margin-top:12px;">${funnelHTML}</div>
      </div>
      <div class="dash-card">
        <div class="dash-card-header">
          <i class="ti ti-stack" aria-hidden="true"></i>
          <span>Por Tier</span>
        </div>
        <div style="margin-top:8px;">${tierHTML}</div>
      </div>
      <div class="dash-card" style="grid-column:1/-1;">
        <div class="dash-card-header">
          <i class="ti ti-user-star" aria-hidden="true"></i>
          <span>Por Gestor / Relación</span>
        </div>
        <div style="margin-top:8px;">${gestorHTML}</div>
      </div>
    </div>`;
}

/* ─── PIPELINE Y SEGUIMIENTO ─────────────────────── */
function poblarFiltrosMyAPipeline() {
  const items = getMyAPipeline();
  const rellenar = (id, valores, formatear) => {
    const sel = document.getElementById(id);
    if (!sel) return;
    const actual = sel.value;
    const base = sel.querySelector('option[value=""]')?.outerHTML || '<option value="">Todos</option>';
    sel.innerHTML = base + valores.map(v => `<option value="${esc(v)}" ${actual===v?'selected':''}>${esc(formatear?formatear(v):v)}</option>`).join('');
    sel.value = actual;
  };
  rellenar('mya-pipe-filter-etapa', MYA_ETAPAS);
  rellenar('mya-pipe-filter-gestor', [...new Set(items.map(p=>p.relacion).filter(Boolean))].sort());
  rellenar('mya-pipe-filter-subadvisor', [...new Set(items.map(p=>p.subAdvisor).filter(Boolean))].sort());
  rellenar('mya-pipe-filter-empresa', [...new Set(items.map(p=>p.inversorEmpresa).filter(Boolean))].sort());
}

function limpiarFiltrosMyAPipeline() {
  ['mya-pipe-filter-tier','mya-pipe-filter-etapa','mya-pipe-filter-gestor','mya-pipe-filter-subadvisor','mya-pipe-filter-empresa'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  renderMyAPipeline();
}

function renderMyAPipeline() {
  const el = document.getElementById('mya-pipeline-list');
  if (!el) return;

  poblarFiltrosMyAPipeline();

  const filterTier   = document.getElementById('mya-pipe-filter-tier')?.value || '';
  const filterEtapa  = document.getElementById('mya-pipe-filter-etapa')?.value || '';
  const filterGestor = document.getElementById('mya-pipe-filter-gestor')?.value || '';
  const filterSub    = document.getElementById('mya-pipe-filter-subadvisor')?.value || '';
  const filterEmp    = document.getElementById('mya-pipe-filter-empresa')?.value || '';

  const items = getMyAPipeline().filter(p =>
    (!filterTier   || String(p.tier) === filterTier) &&
    (!filterEtapa  || p.etapa === filterEtapa) &&
    (!filterGestor || p.relacion === filterGestor) &&
    (!filterSub    || p.subAdvisor === filterSub) &&
    (!filterEmp    || (p.inversorEmpresa||'') === filterEmp)
  );

  // Badge de estado de comisión (Pendiente = ámbar, Cobrada/Pagada = verde)
  const badgeEstado = (estado, textoOk) => {
    const ok = estado === textoOk;
    return `<span style="background:${ok?'#D1FAE5':'#FEF3C7'};color:${ok?'#065F46':'#92400E'};font-size:10px;font-weight:700;padding:1px 6px;border-radius:10px;white-space:nowrap;">${ok?'✓ '+textoOk:'Pendiente'}</span>`;
  };

  if (!items.length) {
    el.innerHTML = '<div class="empty-state"><i class="ti ti-route"></i><p>Sin operaciones registradas todavía</p></div>';
    return;
  }

  const tablaHTML = `
    <div class="crm-table-wrap">
      <table class="crm-table">
        <thead>
          <tr>
            <th>Tier</th>
            <th>Inversor</th>
            <th>Gestor / Relación</th>
            <th>Inversión</th>
            <th>Comisión Moore</th>
            <th>Sub-Advisor</th>
            <th>Etapa</th>
            <th>Próx. acción</th>
            <th style="width:70px;"></th>
          </tr>
        </thead>
        <tbody>
          ${items.map(p => {
            const ec = MYA_ETAPA_COLOR[p.etapa] || {bg:'#F3F4F6', color:'#6B7280'};
            return `<tr class="crm-tr" onclick="openModalMyAPipeline('${p.id}')">
              <td>${p.tier ? `<span class="crm-badge" style="background:var(--purple-l);color:var(--purple);">Tier ${esc(p.tier)}</span>` : '—'}</td>
              <td>
                <div class="crm-cell-main">${esc(p.inversorEmpresa||p.inversorNombre||'—')}</div>
                ${p.inversorEmpresa && p.inversorNombre ? `<div class="crm-cell-sub">${esc(p.inversorNombre)}</div>` : ''}
              </td>
              <td class="crm-cell-sub">
                ${p.gestor ? `<div>${esc(p.gestor)}</div>` : ''}
                ${p.relacion ? `<div style="color:var(--purple);">${esc(p.relacion)}</div>` : ''}
              </td>
              <td class="crm-cell-main">${fmtEUR(p.inversion)}${p.probabilidad?`<div class="crm-cell-sub">${esc(p.probabilidad)}% prob.</div>`:''}</td>
              <td class="crm-cell-sub">
                ${p.comisionImporte ? `<div class="crm-cell-main" style="font-size:12px;">${fmtEUR(p.comisionImporte)}</div>` : '—'}
                ${p.comisionImporte ? `<div>${badgeEstado(p.comisionEstado,'Cobrada')}</div>` : ''}
              </td>
              <td class="crm-cell-sub">
                ${p.subAdvisor ? `<div>${esc(p.subAdvisor)}</div>` : '—'}
                ${p.comisionSubadvisorImporte ? `<div class="crm-cell-main" style="font-size:12px;">${fmtEUR(p.comisionSubadvisorImporte)}</div>` : ''}
                ${p.comisionSubadvisorImporte ? `<div>${badgeEstado(p.comisionSubadvisorEstado,'Pagada')}</div>` : ''}
              </td>
              <td><span style="background:${ec.bg};color:${ec.color};font-size:11px;font-weight:600;padding:3px 8px;border-radius:20px;white-space:nowrap;">${esc(p.etapa||'—')}</span></td>
              <td class="crm-cell-sub">${p.fechaProximaAccion ? fmtDate(p.fechaProximaAccion) : '—'}</td>
              <td onclick="event.stopPropagation()" style="text-align:right;">
                <button onclick="openModalMyAPipeline('${p.id}')" class="btn-sm" title="Editar"><i class="ti ti-edit" style="font-size:12px;"></i></button>
                <button onclick="deleteMyAPipeline('${p.id}')" class="btn-sm" style="color:var(--danger);" title="Eliminar"><i class="ti ti-trash" style="font-size:12px;"></i></button>
              </td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>`;

  const cardsHTML = `
    <div class="crm-cards-mob">
      ${items.map(p => {
        const ec = MYA_ETAPA_COLOR[p.etapa] || {bg:'#F3F4F6', color:'#6B7280'};
        return `<div class="crm-card-mob" onclick="openModalMyAPipeline('${p.id}')">
          <div class="crm-card-mob-header">
            <div>
              <div class="crm-cell-main">${esc(p.inversorEmpresa||p.inversorNombre||'Sin nombre')}</div>
              ${p.inversorEmpresa && p.inversorNombre ? `<div class="crm-cell-sub">${esc(p.inversorNombre)}</div>` : ''}
            </div>
            <span style="background:${ec.bg};color:${ec.color};font-size:11px;font-weight:600;padding:3px 8px;border-radius:20px;white-space:nowrap;">${esc(p.etapa||'—')}</span>
          </div>
          <div class="crm-card-mob-body">
            <div class="crm-cell-sub">${p.tier?`Tier ${esc(p.tier)} · `:''}${esc(p.gestor||'')}</div>
            <div class="crm-cell-sub">${fmtEUR(p.inversion)}${p.comisionImporte?` · Com. ${fmtEUR(p.comisionImporte)} ${badgeEstado(p.comisionEstado,'Cobrada')}`:''}</div>
            ${p.fechaProximaAccion ? `<div class="crm-cell-sub">Próx. acción: ${fmtDate(p.fechaProximaAccion)}</div>` : ''}
            ${p.observaciones ? `<div class="crm-cell-sub" style="margin-top:4px;">${esc(p.observaciones)}</div>` : ''}
          </div>
          <div class="crm-card-mob-actions" onclick="event.stopPropagation()">
            <button onclick="openModalMyAPipeline('${p.id}')" class="btn-sm"><i class="ti ti-edit"></i></button>
            <button onclick="deleteMyAPipeline('${p.id}')" class="btn-sm" style="color:var(--danger);"><i class="ti ti-trash"></i></button>
          </div>
        </div>`;
      }).join('')}
    </div>`;

  el.innerHTML = tablaHTML + cardsHTML;
}

function openModalMyAPipeline(id) {
  const list = getMyAPipeline();
  const p = id ? list.find(x=>x.id===id) : {};
  if (!p) return;

  const body = `
    <div class="form-row">
      <div class="form-group">
        <label>Tier</label>
        <select id="myap-tier">
          <option value="">—</option>
          ${Object.entries(MYA_TIERS).map(([k,v])=>`<option value="${k}" ${String(p.tier)===k?'selected':''}>${esc(v)}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label>Etapa</label>
        <select id="myap-etapa">
          ${MYA_ETAPAS.map(e=>`<option value="${esc(e)}" ${p.etapa===e?'selected':''}>${esc(e)}</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Inversor / Empresa</label>
        <input id="myap-empresa" list="mya-inversores-datalist" autocomplete="off" value="${esc(p.inversorEmpresa||'')}" placeholder="Ej. Catalonia Inver SL">
        <datalist id="mya-inversores-datalist">
          ${getMyAInversores().filter(i=>i.empresa).map(i=>`<option value="${esc(i.empresa)}"></option>`).join('')}
        </datalist>
        <p style="font-size:11px;color:var(--muted);margin-top:4px;">Si coincide con un inversor ya dado de alta en Configuración, se rellenan los demás campos automáticamente.</p>
      </div>
      <div class="form-group">
        <label>Nombre del inversor</label>
        <input id="myap-nombre" autocomplete="off" value="${esc(p.inversorNombre||'')}" placeholder="Ej. David Sala">
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Gestor</label>
        <input id="myap-gestor" autocomplete="off" value="${esc(p.gestor||'')}">
      </div>
      <div class="form-group">
        <label>Relación (responsable interno)</label>
        <input id="myap-relacion" autocomplete="off" value="${esc(p.relacion||'')}" placeholder="Ej. Mariano">
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Inversión (€)</label>
        <input id="myap-inversion" type="number" autocomplete="off" value="${p.inversion||''}">
      </div>
      <div class="form-group">
        <label>Probabilidad de cierre (%)</label>
        <input id="myap-probabilidad" type="number" min="0" max="100" autocomplete="off" value="${p.probabilidad||''}" placeholder="Ej. 50">
      </div>
    </div>

    <div class="mya-form-section">
      <p class="mya-form-section-title"><i class="ti ti-coin" aria-hidden="true"></i> Comisión Moore</p>
      <div class="form-row">
        <div class="form-group">
          <label>Importe (€)</label>
          <input id="myap-comision-importe" type="number" autocomplete="off" value="${p.comisionImporte||''}">
        </div>
        <div class="form-group">
          <label>Fecha prevista de cobro</label>
          <input id="myap-comision-fecha" type="date" autocomplete="off" value="${esc(p.comisionFecha||'')}">
        </div>
        <div class="form-group">
          <label>Estado</label>
          <select id="myap-comision-estado">
            <option value="Pendiente" ${(p.comisionEstado||'Pendiente')==='Pendiente'?'selected':''}>Pendiente</option>
            <option value="Cobrada" ${p.comisionEstado==='Cobrada'?'selected':''}>Cobrada ✓</option>
          </select>
        </div>
      </div>
      <div class="form-group">
        <label>Nota (opcional)</label>
        <input id="myap-comision-nota" autocomplete="off" value="${esc(p.comisionNota||'')}" placeholder="Ej. 1% adicional si supera 5M">
      </div>
    </div>

    <div class="mya-form-section">
      <p class="mya-form-section-title"><i class="ti ti-briefcase" aria-hidden="true"></i> Sub-Advisor</p>
      <div class="form-row">
        <div class="form-group">
          <label>Sub-Advisor</label>
          <input id="myap-subadvisor" list="mya-subadvisors-datalist" autocomplete="off" value="${esc(p.subAdvisor||'')}">
          <datalist id="mya-subadvisors-datalist">
            ${getMyASubadvisors().map(s=>`<option value="${esc(s.nombre)}"></option>`).join('')}
          </datalist>
        </div>
      </div>
      <p style="font-size:11px;color:var(--muted);margin:6px 0 8px;">Comisión que Moore le paga al Sub-Advisor por esta operación (solo si participa uno):</p>
      <div class="form-row">
        <div class="form-group">
          <label>Importe (€)</label>
          <input id="myap-comision-sub-importe" type="number" autocomplete="off" value="${p.comisionSubadvisorImporte||''}">
        </div>
        <div class="form-group">
          <label>Fecha prevista de pago</label>
          <input id="myap-comision-sub-fecha" type="date" autocomplete="off" value="${esc(p.comisionSubadvisorFecha||'')}">
        </div>
        <div class="form-group">
          <label>Estado</label>
          <select id="myap-comision-sub-estado">
            <option value="Pendiente" ${(p.comisionSubadvisorEstado||'Pendiente')==='Pendiente'?'selected':''}>Pendiente</option>
            <option value="Pagada" ${p.comisionSubadvisorEstado==='Pagada'?'selected':''}>Pagada ✓</option>
          </select>
        </div>
      </div>
      <div class="form-group">
        <label>Nota (opcional)</label>
        <input id="myap-comision-sub-nota" autocomplete="off" value="${esc(p.comisionSubadvisorNota||'')}">
      </div>
    </div>

    <div class="mya-form-section">
      <p class="mya-form-section-title"><i class="ti ti-calendar-event" aria-hidden="true"></i> Seguimiento</p>
      <div class="form-group">
        <label>Fecha próxima acción</label>
        <input id="myap-fecha-proxima" type="date" autocomplete="off" value="${esc(p.fechaProximaAccion||'')}">
        <p style="font-size:11px;color:var(--muted);margin-top:4px;">Si la indicas, se crea automáticamente un evento en la Agenda.</p>
      </div>
    </div>

    <div class="form-group">
      <label>Enlace contrato / NDA</label>
      <input id="myap-contrato" autocomplete="off" value="${esc(p.contratoUrl||'')}" placeholder="https://...">
    </div>
    <div class="form-group">
      <label>Observaciones</label>
      <textarea id="myap-obs" style="min-height:70px;" autocomplete="off">${esc(p.observaciones||'')}</textarea>
    </div>
    ${id ? `<div style="text-align:right;margin-top:8px;">
      <button onclick="deleteMyAPipeline('${id}')" style="font-size:12px;color:var(--danger);background:none;border:none;cursor:pointer;">
        <i class="ti ti-trash"></i> Eliminar
      </button>
    </div>` : ''}`;

  openModalCustom(id ? 'Editar operación M&A' : 'Nueva operación M&A', body);

  setTimeout(() => {
    const inputEmpresa = document.getElementById('myap-empresa');
    const inputSubadvisor = document.getElementById('myap-subadvisor');
    const setIfExists = (elId, val) => { const el = document.getElementById(elId); if (el) el.value = val || ''; };

    const autofillComisionSubadvisor = () => {
      const nombreSub = (document.getElementById('myap-subadvisor')?.value||'').trim().toLowerCase();
      if (!nombreSub) return;
      const sub = getMyASubadvisors().find(s => (s.nombre||'').trim().toLowerCase() === nombreSub);
      const campoImporte = document.getElementById('myap-comision-sub-importe');
      // No pisar un valor que la persona ya haya escrito a mano para esta operación
      if (sub && campoImporte && !campoImporte.value.trim() && sub.comision && !isNaN(parseFloat(sub.comision))) {
        campoImporte.value = parseFloat(sub.comision);
      }
    };

    const autofillDesdeInversor = () => {
      const val = inputEmpresa.value.trim().toLowerCase();
      if (!val) return;
      const inv = getMyAInversores().find(i => (i.empresa||'').trim().toLowerCase() === val);
      if (!inv) return;
      setIfExists('myap-nombre', inv.nombre);
      setIfExists('myap-gestor', inv.gestor);
      setIfExists('myap-subadvisor', inv.subAdvisor);
      setIfExists('myap-relacion', inv.relacion);
      autofillComisionSubadvisor();
      showToast('Datos del inversor rellenados desde Configuración ✓');
    };

    inputEmpresa?.addEventListener('change', autofillDesdeInversor);
    inputEmpresa?.addEventListener('blur', autofillDesdeInversor);
    inputSubadvisor?.addEventListener('change', autofillComisionSubadvisor);
    inputSubadvisor?.addEventListener('blur', autofillComisionSubadvisor);
  }, 80);

  _modalCustomCallback = () => {
    const inversorEmpresa = document.getElementById('myap-empresa')?.value?.trim() || '';
    const inversorNombre  = document.getElementById('myap-nombre')?.value?.trim() || '';
    if (!inversorEmpresa && !inversorNombre) { showToast('Indica al menos el nombre o la empresa del inversor'); return; }
    const obj = {
      id: id || uid(),
      tier: document.getElementById('myap-tier')?.value || '',
      etapa: document.getElementById('myap-etapa')?.value || MYA_ETAPAS[0],
      inversorEmpresa, inversorNombre,
      gestor: document.getElementById('myap-gestor')?.value?.trim() || '',
      relacion: document.getElementById('myap-relacion')?.value?.trim() || '',
      inversion: document.getElementById('myap-inversion')?.value || '',
      probabilidad: document.getElementById('myap-probabilidad')?.value || '',
      // Comisión Moore
      comisionImporte: document.getElementById('myap-comision-importe')?.value || '',
      comisionFecha: document.getElementById('myap-comision-fecha')?.value || '',
      comisionEstado: document.getElementById('myap-comision-estado')?.value || 'Pendiente',
      comisionNota: document.getElementById('myap-comision-nota')?.value?.trim() || '',
      // Sub-Advisor
      subAdvisor: document.getElementById('myap-subadvisor')?.value?.trim() || '',
      comisionSubadvisorImporte: document.getElementById('myap-comision-sub-importe')?.value || '',
      comisionSubadvisorFecha: document.getElementById('myap-comision-sub-fecha')?.value || '',
      comisionSubadvisorEstado: document.getElementById('myap-comision-sub-estado')?.value || 'Pendiente',
      comisionSubadvisorNota: document.getElementById('myap-comision-sub-nota')?.value?.trim() || '',
      // Seguimiento
      fechaProximaAccion: document.getElementById('myap-fecha-proxima')?.value || '',
      fechaUltimaActualizacion: new Date().toISOString().slice(0,10),
      contratoUrl: document.getElementById('myap-contrato')?.value?.trim() || '',
      observaciones: document.getElementById('myap-obs')?.value?.trim() || '',
    };
    const arr = getMyAPipeline();
    const idx = arr.findIndex(x=>x.id===obj.id);
    if (idx>-1) arr[idx] = obj; else arr.push(obj);

    // Crear/actualizar/eliminar evento de Agenda vinculado a la fecha de próxima acción
    if (!Array.isArray(data.eventos)) data.eventos = [];
    const evId = 'ev_mya_' + obj.id;
    if (obj.fechaProximaAccion) {
      const eventoAgenda = {
        id: evId,
        titulo: '[M&A] ' + (obj.inversorEmpresa || obj.inversorNombre) + ' — ' + (obj.etapa || ''),
        fecha: obj.fechaProximaAccion,
        hora: '',
        empresa: 'Moore Capital Partners',
        responsable: obj.relacion || '',
        estado: 'Pendiente',
        notas: 'Próxima acción M&A: ' + (obj.inversorEmpresa || obj.inversorNombre),
        _myaId: obj.id
      };
      const evIdx = data.eventos.findIndex(e => e.id === evId);
      if (evIdx >= 0) data.eventos[evIdx] = eventoAgenda;
      else data.eventos.push(eventoAgenda);
    } else {
      const evIdx = data.eventos.findIndex(e => e.id === evId);
      if (evIdx >= 0) data.eventos.splice(evIdx, 1);
    }

    saveData();
    logAction(id?'EDITAR':'CREAR','mya_pipeline', obj.inversorEmpresa||obj.inversorNombre);
    closeModal(); renderMyAPipeline();
    showToast(id ? 'Operación actualizada ✓' : 'Operación añadida ✓');
  };
}

function deleteMyAPipeline(id) {
  if (!confirm('¿Eliminar esta operación del pipeline?')) return;
  const arr = getMyAPipeline();
  const idx = arr.findIndex(x=>x.id===id);
  if (idx>-1) arr.splice(idx,1);
  const evId = 'ev_mya_' + id;
  data.eventos = (data.eventos||[]).filter(e=>e.id!==evId);
  saveData();
  logAction('ELIMINAR','mya_pipeline', id);
  closeModal(); renderMyAPipeline();
  showToast('Operación eliminada');
}

/* ─── CONFIGURACIÓN — BASE DE DATOS DE INVERSORES ── */
function renderMyAConfig() {
  const el = document.getElementById('mya-config-list');
  if (!el) return;
  const list = getMyAInversores();

  if (!list.length) {
    el.innerHTML = '<div class="empty-state"><i class="ti ti-database"></i><p>Sin inversores registrados todavía</p></div>';
    return;
  }

  const tablaHTML = `
    <div class="crm-table-wrap">
      <table class="crm-table">
        <thead>
          <tr>
            <th>Empresa</th>
            <th>Nombre</th>
            <th>Tipo</th>
            <th>Gestor / Sub-Advisor</th>
            <th>Potencial</th>
            <th>Contacto</th>
            <th>Ubicación</th>
            <th>Contrato</th>
            <th style="width:70px;"></th>
          </tr>
        </thead>
        <tbody>
          ${list.map(inv => `<tr class="crm-tr" onclick="openModalMyAInversor('${inv.id}')">
            <td class="crm-cell-main">${esc(inv.empresa||'—')}</td>
            <td class="crm-cell-sub">${esc(inv.nombre||'—')}</td>
            <td class="crm-cell-sub">${esc(inv.tipoEmpresa||'—')}</td>
            <td class="crm-cell-sub">
              ${inv.gestor ? `<div>${esc(inv.gestor)}</div>` : ''}
              ${inv.subAdvisor ? `<div style="color:var(--purple);">${esc(inv.subAdvisor)}</div>` : ''}
            </td>
            <td class="crm-cell-main">${fmtEUR(inv.potencial)}</td>
            <td class="crm-cell-sub">
              ${inv.telefono ? `<div>${esc(inv.telefono)}</div>` : ''}
              ${inv.email ? `<div>${esc(inv.email)}</div>` : ''}
            </td>
            <td class="crm-cell-sub">${[inv.poblacion, inv.pais].filter(Boolean).map(esc).join(', ')||'—'}</td>
            <td onclick="event.stopPropagation()">${inv.contratoUrl ? `<a href="${esc(inv.contratoUrl)}" target="_blank" rel="noopener" style="font-size:11px;color:var(--purple);">Ver</a>` : '—'}</td>
            <td onclick="event.stopPropagation()" style="text-align:right;">
              <button onclick="openModalMyAInversor('${inv.id}')" class="btn-sm" title="Editar"><i class="ti ti-edit" style="font-size:12px;"></i></button>
              <button onclick="deleteMyAInversor('${inv.id}')" class="btn-sm" style="color:var(--danger);" title="Eliminar"><i class="ti ti-trash" style="font-size:12px;"></i></button>
            </td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>`;

  const cardsHTML = `
    <div class="crm-cards-mob">
      ${list.map(inv => `<div class="crm-card-mob" onclick="openModalMyAInversor('${inv.id}')">
        <div class="crm-card-mob-header">
          <div>
            <div class="crm-cell-main">${esc(inv.empresa||inv.nombre||'Sin nombre')}</div>
            ${inv.nombre && inv.empresa ? `<div class="crm-cell-sub">${esc(inv.nombre)}</div>` : ''}
          </div>
          <div class="crm-cell-main">${fmtEUR(inv.potencial)}</div>
        </div>
        <div class="crm-card-mob-body">
          <div class="crm-cell-sub">${esc(inv.tipoEmpresa||'')}${inv.gestor?` · ${esc(inv.gestor)}`:''}</div>
          ${inv.telefono||inv.email ? `<div class="crm-cell-sub">${[inv.telefono, inv.email].filter(Boolean).map(esc).join(' · ')}</div>` : ''}
        </div>
        <div class="crm-card-mob-actions" onclick="event.stopPropagation()">
          <button onclick="openModalMyAInversor('${inv.id}')" class="btn-sm"><i class="ti ti-edit"></i></button>
          <button onclick="deleteMyAInversor('${inv.id}')" class="btn-sm" style="color:var(--danger);"><i class="ti ti-trash"></i></button>
        </div>
      </div>`).join('')}
    </div>`;

  el.innerHTML = tablaHTML + cardsHTML;
}

function openModalMyAInversor(id) {
  const list = getMyAInversores();
  const inv = id ? list.find(x=>x.id===id) : {};
  if (!inv) return;

  const body = `
    <div class="mya-form-section">
      <p class="mya-form-section-title"><i class="ti ti-id-badge" aria-hidden="true"></i> Datos de contacto</p>
      <div class="form-row">
        <div class="form-group">
          <label>Empresa Inversora</label>
          <input id="myai-empresa" autocomplete="off" value="${esc(inv.empresa||'')}">
        </div>
        <div class="form-group">
          <label>NIF</label>
          <input id="myai-nif" autocomplete="off" value="${esc(inv.nif||'')}">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Persona Contacto</label>
          <input id="myai-nombre" autocomplete="off" value="${esc(inv.nombre||'')}">
        </div>
        <div class="form-group">
          <label>Tipo de Empresa</label>
          <input id="myai-tipo" autocomplete="off" value="${esc(inv.tipoEmpresa||'')}" placeholder="Ej. Family Office, Private Capital...">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Gestor Empresa</label>
          <input id="myai-gestor" autocomplete="off" value="${esc(inv.gestor||'')}">
        </div>
        <div class="form-group">
          <label>Teléfono</label>
          <input id="myai-telefono" autocomplete="off" value="${esc(inv.telefono||'')}">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Mail</label>
          <input id="myai-email" autocomplete="off" value="${esc(inv.email||'')}">
        </div>
        <div class="form-group">
          <label>Dirección</label>
          <input id="myai-direccion" autocomplete="off" value="${esc(inv.direccion||'')}">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Población</label>
          <input id="myai-poblacion" autocomplete="off" value="${esc(inv.poblacion||'')}">
        </div>
        <div class="form-group">
          <label>País</label>
          <input id="myai-pais" autocomplete="off" value="${esc(inv.pais||'')}">
        </div>
      </div>
    </div>

    <div class="mya-form-section">
      <p class="mya-form-section-title"><i class="ti ti-coin" aria-hidden="true"></i> Potencial de Capital</p>
      <div class="form-group">
        <label>Importe (€)</label>
        <input id="myai-potencial" type="number" autocomplete="off" value="${inv.potencial||''}">
      </div>
    </div>

    <div class="mya-form-section">
      <p class="mya-form-section-title"><i class="ti ti-user-star" aria-hidden="true"></i> Gestor Prescripción</p>
      <div class="form-group">
        <label>Nombre</label>
        <input id="myai-relacion" autocomplete="off" value="${esc(inv.relacion||'')}" placeholder="Quién prescribe / responsable interno">
      </div>
    </div>

    <div class="mya-form-section">
      <p class="mya-form-section-title"><i class="ti ti-briefcase" aria-hidden="true"></i> Subadvisor</p>
      <div class="form-group">
        <label>Subadvisor</label>
        <select id="myai-subadvisor">
          <option value="">Sin Subadvisor</option>
          ${getMyASubadvisors().map(s=>`<option value="${esc(s.nombre)}" ${inv.subAdvisor===s.nombre?'selected':''}>${esc(s.nombre)}</option>`).join('')}
        </select>
      </div>
    </div>

    <div class="mya-form-section">
      <p class="mya-form-section-title"><i class="ti ti-file-check" aria-hidden="true"></i> Contrato Firmado</p>
      <div class="form-group">
        <label>Enlace al documento (Drive, Dropbox...)</label>
        <input id="myai-contrato" autocomplete="off" value="${esc(inv.contratoUrl||'')}" placeholder="https://...">
        <p style="font-size:11px;color:var(--muted);margin-top:4px;">La app guarda un enlace, no el archivo — sube el contrato a Drive y pega aquí el link, igual que en el resto del panel.</p>
      </div>
    </div>

    <div class="mya-form-section">
      <p class="mya-form-section-title"><i class="ti ti-notes" aria-hidden="true"></i> Observaciones</p>
      <div class="form-group">
        <textarea id="myai-obs" style="min-height:70px;" autocomplete="off">${esc(inv.observaciones||'')}</textarea>
      </div>
    </div>
    ${id ? `<div style="text-align:right;margin-top:8px;">
      <button onclick="deleteMyAInversor('${id}')" style="font-size:12px;color:var(--danger);background:none;border:none;cursor:pointer;">
        <i class="ti ti-trash"></i> Eliminar
      </button>
    </div>` : ''}`;

  openModalCustom(id ? 'Editar inversor' : 'Nuevo inversor', body);

  _modalCustomCallback = () => {
    const empresa = document.getElementById('myai-empresa')?.value?.trim() || '';
    const nombre  = document.getElementById('myai-nombre')?.value?.trim() || '';
    if (!empresa && !nombre) { showToast('Indica al menos la empresa o el nombre del inversor'); return; }
    const obj = {
      id: id || uid(),
      empresa, nombre,
      nif: document.getElementById('myai-nif')?.value?.trim() || '',
      tipoEmpresa: document.getElementById('myai-tipo')?.value?.trim() || '',
      gestor: document.getElementById('myai-gestor')?.value?.trim() || '',
      subAdvisor: document.getElementById('myai-subadvisor')?.value?.trim() || '',
      relacion: document.getElementById('myai-relacion')?.value?.trim() || '',
      potencial: document.getElementById('myai-potencial')?.value || '',
      telefono: document.getElementById('myai-telefono')?.value?.trim() || '',
      email: document.getElementById('myai-email')?.value?.trim() || '',
      direccion: document.getElementById('myai-direccion')?.value?.trim() || '',
      poblacion: document.getElementById('myai-poblacion')?.value?.trim() || '',
      pais: document.getElementById('myai-pais')?.value?.trim() || '',
      contratoUrl: document.getElementById('myai-contrato')?.value?.trim() || '',
      observaciones: document.getElementById('myai-obs')?.value?.trim() || '',
    };
    const arr = getMyAInversores();
    const idx = arr.findIndex(x=>x.id===obj.id);
    if (idx>-1) arr[idx] = obj; else arr.push(obj);
    saveData();
    logAction(id?'EDITAR':'CREAR','mya_inversor', obj.empresa||obj.nombre);
    closeModal(); renderMyAConfig();
    showToast(id ? 'Inversor actualizado ✓' : 'Inversor añadido ✓');
  };
}

function deleteMyAInversor(id) {
  if (!confirm('¿Eliminar este inversor de la base de datos?')) return;
  const arr = getMyAInversores();
  const idx = arr.findIndex(x=>x.id===id);
  if (idx>-1) arr.splice(idx,1);
  saveData();
  logAction('ELIMINAR','mya_inversor', id);
  closeModal(); renderMyAConfig();
  showToast('Inversor eliminado');
}

/* ─── SUBADVISORS ─────────────────────────────────── */
function getMyASubadvisors() { if (!Array.isArray(data.myaSubadvisors)) data.myaSubadvisors = []; return data.myaSubadvisors; }

function renderMyASubadvisor() {
  const el = document.getElementById('mya-subadvisor-list');
  if (!el) return;
  const list = getMyASubadvisors();

  if (!list.length) {
    el.innerHTML = '<div class="empty-state"><i class="ti ti-briefcase"></i><p>Sin subadvisors registrados todavía</p></div>';
    return;
  }

  const tablaHTML = `
    <div class="crm-table-wrap">
      <table class="crm-table">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Comisión</th>
            <th>Contacto</th>
            <th>Empresas vinculadas</th>
            <th>Observaciones</th>
            <th>Contrato</th>
            <th style="width:70px;"></th>
          </tr>
        </thead>
        <tbody>
          ${list.map(s => `<tr class="crm-tr" onclick="openModalMyASubadvisor('${s.id}')">
            <td class="crm-cell-main">${esc(s.nombre||'—')}</td>
            <td class="crm-cell-sub">${esc(s.comision||'—')}</td>
            <td class="crm-cell-sub">
              ${s.telefono ? `<div>${esc(s.telefono)}</div>` : ''}
              ${s.email ? `<div>${esc(s.email)}</div>` : ''}
            </td>
            <td class="crm-cell-sub">${[s.empresa1, s.empresa2].filter(Boolean).map(esc).join(' · ')||'—'}</td>
            <td class="crm-cell-sub" style="max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(s.observaciones||'')}</td>
            <td onclick="event.stopPropagation()">${s.contratoUrl ? `<a href="${esc(s.contratoUrl)}" target="_blank" rel="noopener" style="font-size:11px;color:var(--purple);">Ver</a>` : '—'}</td>
            <td onclick="event.stopPropagation()" style="text-align:right;">
              <button onclick="openModalMyASubadvisor('${s.id}')" class="btn-sm" title="Editar"><i class="ti ti-edit" style="font-size:12px;"></i></button>
              <button onclick="deleteMyASubadvisor('${s.id}')" class="btn-sm" style="color:var(--danger);" title="Eliminar"><i class="ti ti-trash" style="font-size:12px;"></i></button>
            </td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>`;

  const cardsHTML = `
    <div class="crm-cards-mob">
      ${list.map(s => `<div class="crm-card-mob" onclick="openModalMyASubadvisor('${s.id}')">
        <div class="crm-card-mob-header">
          <div class="crm-cell-main">${esc(s.nombre||'Sin nombre')}</div>
          <div class="crm-cell-sub">${esc(s.comision||'')}</div>
        </div>
        <div class="crm-card-mob-body">
          ${s.telefono||s.email ? `<div class="crm-cell-sub">${[s.telefono, s.email].filter(Boolean).map(esc).join(' · ')}</div>` : ''}
          ${s.empresa1||s.empresa2 ? `<div class="crm-cell-sub">${[s.empresa1, s.empresa2].filter(Boolean).map(esc).join(' · ')}</div>` : ''}
        </div>
        <div class="crm-card-mob-actions" onclick="event.stopPropagation()">
          <button onclick="openModalMyASubadvisor('${s.id}')" class="btn-sm"><i class="ti ti-edit"></i></button>
          <button onclick="deleteMyASubadvisor('${s.id}')" class="btn-sm" style="color:var(--danger);"><i class="ti ti-trash"></i></button>
        </div>
      </div>`).join('')}
    </div>`;

  el.innerHTML = tablaHTML + cardsHTML;
}

function openModalMyASubadvisor(id) {
  const list = getMyASubadvisors();
  const s = id ? list.find(x=>x.id===id) : {};
  if (!s) return;

  const body = `
    <div class="mya-form-section">
      <p class="mya-form-section-title"><i class="ti ti-briefcase" aria-hidden="true"></i> Datos del Subadvisor</p>
      <div class="form-row">
        <div class="form-group">
          <label>Nombre</label>
          <input id="myas-nombre" autocomplete="off" value="${esc(s.nombre||'')}">
        </div>
        <div class="form-group">
          <label>Comisión</label>
          <input id="myas-comision" autocomplete="off" value="${esc(s.comision||'')}" placeholder="Ej. 0,50%">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Teléfono</label>
          <input id="myas-telefono" autocomplete="off" value="${esc(s.telefono||'')}">
        </div>
        <div class="form-group">
          <label>Email</label>
          <input id="myas-email" autocomplete="off" value="${esc(s.email||'')}">
        </div>
      </div>
    </div>

    <div class="mya-form-section">
      <p class="mya-form-section-title"><i class="ti ti-building" aria-hidden="true"></i> Empresas vinculadas</p>
      <div class="form-row">
        <div class="form-group">
          <label>Empresa 1</label>
          <input id="myas-empresa1" autocomplete="off" value="${esc(s.empresa1||'')}">
        </div>
        <div class="form-group">
          <label>Empresa 2</label>
          <input id="myas-empresa2" autocomplete="off" value="${esc(s.empresa2||'')}">
        </div>
      </div>
    </div>

    <div class="mya-form-section">
      <p class="mya-form-section-title"><i class="ti ti-file-check" aria-hidden="true"></i> Contrato</p>
      <div class="form-group">
        <label>Enlace al documento (Drive, Dropbox...)</label>
        <input id="myas-contrato" autocomplete="off" value="${esc(s.contratoUrl||'')}" placeholder="https://...">
      </div>
    </div>

    <div class="mya-form-section">
      <p class="mya-form-section-title"><i class="ti ti-notes" aria-hidden="true"></i> Observaciones</p>
      <div class="form-group">
        <textarea id="myas-obs" style="min-height:70px;" autocomplete="off">${esc(s.observaciones||'')}</textarea>
      </div>
    </div>
    ${id ? `<div style="text-align:right;margin-top:8px;">
      <button onclick="deleteMyASubadvisor('${id}')" style="font-size:12px;color:var(--danger);background:none;border:none;cursor:pointer;">
        <i class="ti ti-trash"></i> Eliminar
      </button>
    </div>` : ''}`;

  openModalCustom(id ? 'Editar Subadvisor' : 'Nuevo Subadvisor', body);

  _modalCustomCallback = () => {
    const nombre = document.getElementById('myas-nombre')?.value?.trim() || '';
    if (!nombre) { showToast('El nombre del subadvisor es obligatorio'); return; }
    const obj = {
      id: id || uid(),
      nombre,
      comision: document.getElementById('myas-comision')?.value?.trim() || '',
      telefono: document.getElementById('myas-telefono')?.value?.trim() || '',
      email: document.getElementById('myas-email')?.value?.trim() || '',
      empresa1: document.getElementById('myas-empresa1')?.value?.trim() || '',
      empresa2: document.getElementById('myas-empresa2')?.value?.trim() || '',
      contratoUrl: document.getElementById('myas-contrato')?.value?.trim() || '',
      observaciones: document.getElementById('myas-obs')?.value?.trim() || '',
    };
    const arr = getMyASubadvisors();
    const idx = arr.findIndex(x=>x.id===obj.id);
    if (idx>-1) arr[idx] = obj; else arr.push(obj);
    saveData();
    logAction(id?'EDITAR':'CREAR','mya_subadvisor', obj.nombre);
    closeModal(); renderMyASubadvisor();
    showToast(id ? 'Subadvisor actualizado ✓' : 'Subadvisor añadido ✓');
  };
}

function deleteMyASubadvisor(id) {
  if (!confirm('¿Eliminar este subadvisor?')) return;
  const arr = getMyASubadvisors();
  const idx = arr.findIndex(x=>x.id===id);
  if (idx>-1) arr.splice(idx,1);
  saveData();
  logAction('ELIMINAR','mya_subadvisor', id);
  closeModal(); renderMyASubadvisor();
  showToast('Subadvisor eliminado');
}
