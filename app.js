/* =============================================
   CONSULTA SAIME · App Logic
   ============================================= */
import "./firebase-config.js";

const APP_ID = '2108';
const TOKEN  = 'f0c0a23476c87c3f36036565f6d14f8e';
const API_BASE = 'https://api.cedula.com.ve/api/v1';

// -- Proxy list (CORS workarounds) --
// cedula.com.ve blocks direct browser requests, use a CORS proxy
const CORS_PROXIES = [
  url => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`,
  url => `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`,
  url => `https://corsproxy.io/?${encodeURIComponent(url)}`,
  url => `https://thingproxy.freeboard.io/fetch/${url}`
];

// DOM refs
const cedulaInput  = document.getElementById('cedula-input');
const prefixSelect = document.getElementById('prefix');
const btnConsultar = document.getElementById('btn-consultar');
const btnIconSearch  = document.getElementById('btn-icon-search');
const btnIconLoading = document.getElementById('btn-icon-loading');
const resultCard    = document.getElementById('result-card');
const resultSuccess = document.getElementById('result-success');
const resultNotfound= document.getElementById('result-notfound');
const resultError   = document.getElementById('result-error');
const dataGrid      = document.getElementById('data-grid');
const errorMsg      = document.getElementById('error-msg');

// New Utility Refs
const btnShare = document.getElementById('btn-share');
const btnInstall = document.getElementById('btn-install');
const installModal = document.getElementById('install-modal');
const modalClose = document.querySelector('.modal-close');
const btnInstallNative = document.getElementById('btn-install-native');
const btnCopyModal = document.getElementById('btn-copy-modal');
const copyUrlInput = document.getElementById('copy-url-input');

// ---- PWA Install Logic ----
let deferredPrompt;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  btnInstallNative.classList.remove('hidden');
});

// ---- Event Listeners ----

btnConsultar.addEventListener('click', handleConsulta);
cedulaInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') handleConsulta();
});

btnShare.addEventListener('click', async () => {
  if (navigator.share) {
    try {
      await navigator.share({
        title: 'Consulta SAIME Aliado',
        text: 'Consulta cédulas venezolanas en tiempo real de forma fácil.',
        url: window.location.href
      });
    } catch (err) {
      console.log('Error compartiendo:', err);
    }
  } else {
    // Fallback: copy to clipboard
    navigator.clipboard.writeText(window.location.href);
    alert('Enlace copiado al portapapeles');
  }
});

btnInstall.addEventListener('click', () => {
  installModal.classList.remove('hidden');
});

modalClose.addEventListener('click', () => {
  installModal.classList.add('hidden');
});

window.addEventListener('click', (e) => {
  if (e.target === installModal) installModal.classList.add('hidden');
});

btnInstallNative.addEventListener('click', async () => {
  if (deferredPrompt) {
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      console.log('Usuario instaló la app');
    }
    deferredPrompt = null;
    btnInstallNative.classList.add('hidden');
    installModal.classList.add('hidden');
  }
});

btnCopyModal.addEventListener('click', () => {
  copyUrlInput.select();
  copyUrlInput.setSelectionRange(0, 99999); // For mobile devices
  
  navigator.clipboard.writeText(copyUrlInput.value).then(() => {
    const originalText = btnCopyModal.innerText;
    btnCopyModal.innerText = '¡Copiado!';
    btnCopyModal.style.background = 'var(--green-500)';
    
    setTimeout(() => {
      btnCopyModal.innerText = originalText;
      btnCopyModal.style.background = 'var(--orange-500)';
    }, 2000);
  });
});

// ---- Main handler ----

async function handleConsulta() {
  const raw = cedulaInput.value.trim();
  if (!raw) {
    shake(cedulaInput);
    return;
  }
  const cedula = parseInt(raw, 10);
  if (!cedula || cedula < 1 || cedula > 99999999) {
    shake(cedulaInput);
    return;
  }

  setLoading(true);
  hideResult();

  try {
    const data = await fetchCedula(cedula);
    handleResult(data, `${prefixSelect.value}-${cedula}`);
  } catch (err) {
    showError(err.message || 'No se pudo conectar con el servidor. Verifica tu conexión.');
  } finally {
    setLoading(false);
  }
}

// ---- API fetch with CORS proxy fallback ----

async function fetchCedula(cedula) {
  const targetUrl = `${API_BASE}?app_id=${APP_ID}&token=${TOKEN}&cedula=${cedula}`;

  let lastError = null;
  for (const proxyFn of CORS_PROXIES) {
    try {
      const proxyUrl = proxyFn(targetUrl);
      console.log("Intentando con:", proxyUrl.split('?')[0]);
      
      const res = await fetch(proxyUrl, {
        method: 'GET',
        signal: AbortSignal.timeout(8000)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      
      const data = await res.json();
      
      // AllOrigins envuelve el contenido en .contents
      if (proxyUrl.includes('allorigins.win/get')) {
        if (!data.contents) throw new Error('Contenido vacío en AllOrigins');
        return JSON.parse(data.contents);
      }
      
      return data;
    } catch (err) {
      console.warn("Proxy falló:", err.message);
      lastError = err;
    }
  }
  throw lastError || new Error('No se pudo establecer conexión con los servidores de consulta.');
}

// ---- Result handler ----

// Mapa de códigos de error de la API → mensajes en español
const ERROR_MESSAGES = {
  'RECORD_NOT_FOUND': 'No posee registros',
  'INVALID_CEDULA':   'Cédula inválida',
  'INVALID_TOKEN':    'Token de acceso inválido',
  'INVALID_APP':      'App ID inválido',
};

function handleResult(json, cedulaFull) {
  // API returns { data: {...} } on success or { error_str: "..." } on failure
  if (json && json.data) {
    showSuccess(json.data, cedulaFull);
  } else if (json && (json.error_str || json.error)) {
    const raw = json.error_str || json.error;
    const msg = ERROR_MESSAGES[raw] || raw;
    // "not found" style errors → X roja
    if (/no encontr|not found|invalid|cedula no|no posee registros/i.test(msg) || raw === 'RECORD_NOT_FOUND') {
      showNotFound();
    } else {
      showError(msg);
    }
  } else {
    showNotFound();
  }
}

// ---- UI States ----

function showSuccess(data, cedulaFull) {
  dataGrid.innerHTML = '';

  // Cedula badge always first (full width)
  addDataItem('Cédula', cedulaFull, true, true);

  const fieldMap = [
    { key: 'nombre',      label: 'Nombre' },
    { key: 'apellido',    label: 'Apellido' },
    { key: 'primer_nombre', label: 'Primer Nombre' },
    { key: 'segundo_nombre', label: 'Segundo Nombre' },
    { key: 'primer_apellido', label: 'Primer Apellido' },
    { key: 'segundo_apellido', label: 'Segundo Apellido' },
    { key: 'sexo',        label: 'Sexo' },
    { key: 'gender',      label: 'Sexo' },
    { key: 'fecha_nacimiento', label: 'Fecha Nac.' },
    { key: 'date_birth',  label: 'Fecha Nac.' },
    { key: 'edad',        label: 'Edad' },
    { key: 'estado',      label: 'Estado' },
    { key: 'municipio',   label: 'Municipio' },
    { key: 'parroquia',   label: 'Parroquia' },
    { key: 'centro_votacion', label: 'Centro Votac.' },
    { key: 'numero_lista', label: 'N° Lista' },
  ];

  const seenLabels = new Set();
  let hasData = false;

  for (const { key, label } of fieldMap) {
    if (data[key] && !seenLabels.has(label)) {
      seenLabels.add(label);
      addDataItem(label, data[key]);
      hasData = true;
    }
  }

  // Fallback: show any other keys
  if (!hasData) {
    for (const [k, v] of Object.entries(data)) {
      if (typeof v === 'string' || typeof v === 'number') {
        addDataItem(k, String(v));
      }
    }
  }

  showBlock(resultSuccess);
  showResultCard();
}

function addDataItem(label, value, fullWidth = false, isBadge = false) {
  const item = document.createElement('div');
  item.className = 'data-item' + (fullWidth ? ' full-width' : '');

  const keyEl = document.createElement('span');
  keyEl.className = 'data-key';
  keyEl.textContent = label;

  const valEl = document.createElement('span');
  valEl.className = isBadge ? 'cedula-badge' : 'data-value';
  valEl.textContent = value;

  item.appendChild(keyEl);
  item.appendChild(valEl);
  dataGrid.appendChild(item);
}

function showNotFound() {
  showBlock(resultNotfound);
  showResultCard();
}

function showError(msg) {
  errorMsg.textContent = msg;
  showBlock(resultError);
  showResultCard();
}

// ---- Helpers ----

function hideResult() {
  resultCard.classList.add('hidden');
  [resultSuccess, resultNotfound, resultError].forEach(el => el.classList.add('hidden'));
}

function showBlock(el) {
  [resultSuccess, resultNotfound, resultError].forEach(b => b.classList.add('hidden'));
  el.classList.remove('hidden');
}

function showResultCard() {
  resultCard.classList.remove('hidden');
  // Re-trigger animation
  resultCard.classList.remove('result-card');
  void resultCard.offsetWidth; // reflow
  resultCard.classList.add('result-card');
  resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function setLoading(on) {
  btnConsultar.disabled = on;
  btnIconSearch.classList.toggle('hidden', on);
  btnIconLoading.classList.toggle('hidden', !on);
}

function shake(el) {
  el.style.animation = 'none';
  el.classList.add('shake');
  el.addEventListener('animationend', () => el.classList.remove('shake'), { once: true });
  // Add shake animation if not in CSS
  if (!document.getElementById('shake-style')) {
    const s = document.createElement('style');
    s.id = 'shake-style';
    s.textContent = `
      @keyframes shakeAnim {
        0%,100% { transform: translateX(0); }
        20%      { transform: translateX(-8px); }
        40%      { transform: translateX(8px); }
        60%      { transform: translateX(-6px); }
        80%      { transform: translateX(6px); }
      }
      .shake { animation: shakeAnim 0.4s ease !important; border-color: #EF4444 !important; }
    `;
    document.head.appendChild(s);
  }
}
