// VPN Killswitch - Popup Script

document.addEventListener('DOMContentLoaded', init);

async function init() {
  // Charger la langue
  await loadLanguage();
  applyTranslations();

  // Récupérer l'état actuel
  const state = await sendMessage({ action: 'getState' });
  updateUI(state);

  // Event listeners
  document.getElementById('enableToggle').addEventListener('change', handleToggle);
  document.getElementById('refreshBtn').addEventListener('click', handleRefresh);
  document.getElementById('addCurrentBtn').addEventListener('click', handleAddCurrent);
  document.getElementById('addIPBtn').addEventListener('click', handleAddIP);
  document.getElementById('newIPInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleAddIP();
  });
  document.getElementById('intervalSelect').addEventListener('change', handleIntervalChange);

  // Mode selectors
  document.getElementById('modeKillswitch').addEventListener('click', () => handleModeChange('killswitch'));
  document.getElementById('modeBlacklist').addEventListener('click', () => handleModeChange('blacklist'));

  // Domain management
  document.getElementById('addDomainBtn').addEventListener('click', handleAddDomain);
  document.getElementById('newDomainInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleAddDomain();
  });

  // Language selector
  document.getElementById('languageSelect').addEventListener('change', handleLanguageChange);
  document.getElementById('languageSelect').value = window.currentLang;
}

function sendMessage(message) {
  return browser.runtime.sendMessage(message);
}

// Appliquer les traductions à tous les éléments
function applyTranslations() {
  // Textes
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });

  // Placeholders
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    el.placeholder = t(key);
  });
}

function updateUI(state) {
  // Toggle
  document.getElementById('enableToggle').checked = state.enabled;

  // Mode buttons
  document.getElementById('modeKillswitch').classList.toggle('active', state.mode === 'killswitch');
  document.getElementById('modeBlacklist').classList.toggle('active', state.mode === 'blacklist');

  // Show/hide domains section based on mode
  document.getElementById('domainsSection').style.display = state.mode === 'blacklist' ? 'block' : 'none';

  // Status card
  const statusCard = document.getElementById('statusCard');
  statusCard.className = 'status-card ' + getStatusClass(state);

  const statusLabel = document.getElementById('statusLabel');
  const statusDesc = document.getElementById('statusDesc');

  const statusTexts = getStatusTexts(state);
  statusLabel.textContent = statusTexts.label;
  statusDesc.textContent = statusTexts.desc;

  // Current IP
  document.getElementById('currentIP').textContent = state.currentIP || '---.---.---.---';

  // Last check
  if (state.lastCheck) {
    const locale = window.currentLang === 'fr' ? 'fr-FR' : 'en-US';
    const time = new Date(state.lastCheck).toLocaleTimeString(locale);
    document.getElementById('lastCheck').textContent = time;
  }

  // IP List
  renderIPList(state.allowedIPs, state.currentIP);

  // Domain List
  renderDomainList(state.blockedDomains);

  // Interval select
  document.getElementById('intervalSelect').value = state.checkInterval;
}

function getStatusClass(state) {
  if (!state.enabled) return 'disabled';
  if (state.status === 'safe') return 'safe';
  if (state.status === 'blocked') {
    if (state.mode === 'blacklist') return 'partial';
    return 'blocked';
  }
  if (state.status === 'checking') return 'checking';
  return 'warning';
}

function getStatusTexts(state) {
  if (!state.enabled) {
    return { label: t('statusDisabled'), desc: t('statusDisabledDesc') };
  }

  if (state.status === 'safe') {
    return { label: t('statusSafe'), desc: t('statusSafeDesc') };
  }

  if (state.status === 'blocked') {
    if (state.mode === 'blacklist') {
      const count = state.blockedDomains.length;
      return {
        label: t('statusPartial'),
        desc: t('statusPartialDesc', { count })
      };
    }
    return { label: t('statusBlocked'), desc: t('statusBlockedDesc') };
  }

  if (state.status === 'checking') {
    return { label: t('statusChecking'), desc: t('statusCheckingDesc') };
  }

  if (state.status === 'no-config') {
    return { label: t('statusNoConfig'), desc: t('statusNoConfigDesc') };
  }

  return { label: t('statusError'), desc: t('statusErrorDesc') };
}

function renderIPList(allowedIPs, currentIP) {
  const ipList = document.getElementById('ipList');
  const emptyState = document.getElementById('emptyState');

  const existingItems = ipList.querySelectorAll('.ip-item');
  existingItems.forEach(item => item.remove());

  if (allowedIPs.length === 0) {
    emptyState.style.display = 'block';
    return;
  }

  emptyState.style.display = 'none';

  allowedIPs.forEach(ip => {
    const item = document.createElement('div');
    item.className = 'ip-item' + (ip === currentIP ? ' current' : '');
    item.innerHTML = `
      <div>
        <span>${ip}</span>
        ${ip === currentIP ? `<span class="badge">${t('current')}</span>` : ''}
      </div>
      <button class="btn-danger" data-ip="${ip}" title="${t('delete') || 'Delete'}">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="3 6 5 6 21 6"/>
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
        </svg>
      </button>
    `;

    item.querySelector('.btn-danger').addEventListener('click', () => handleRemoveIP(ip));
    ipList.appendChild(item);
  });
}

function renderDomainList(blockedDomains) {
  const domainList = document.getElementById('domainList');
  const emptyState = document.getElementById('emptyDomainState');

  const existingItems = domainList.querySelectorAll('.domain-item');
  existingItems.forEach(item => item.remove());

  if (blockedDomains.length === 0) {
    emptyState.style.display = 'block';
    return;
  }

  emptyState.style.display = 'none';

  blockedDomains.forEach(domain => {
    const item = document.createElement('div');
    item.className = 'domain-item';
    const isWildcard = domain.startsWith('*.');
    item.innerHTML = `
      <div class="domain-text">
        <span>${domain}</span>
        ${isWildcard ? '<span class="wildcard-badge">WILDCARD</span>' : ''}
      </div>
      <button class="btn-danger" data-domain="${domain}" title="${t('delete') || 'Delete'}">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="3 6 5 6 21 6"/>
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
        </svg>
      </button>
    `;

    item.querySelector('.btn-danger').addEventListener('click', () => handleRemoveDomain(domain));
    domainList.appendChild(item);
  });
}

async function handleToggle(e) {
  await sendMessage({ action: 'setEnabled', value: e.target.checked });
  const state = await sendMessage({ action: 'getState' });
  updateUI(state);
}

async function handleModeChange(mode) {
  await sendMessage({ action: 'setMode', value: mode });
  const state = await sendMessage({ action: 'getState' });
  updateUI(state);
}

async function handleRefresh() {
  const btn = document.getElementById('refreshBtn');
  btn.classList.add('loading');

  const state = await sendMessage({ action: 'refreshIP' });
  updateUI(state);

  btn.classList.remove('loading');
}

async function handleAddCurrent() {
  await sendMessage({ action: 'addCurrentIP' });
  const state = await sendMessage({ action: 'getState' });
  updateUI(state);
}

async function handleAddIP() {
  const input = document.getElementById('newIPInput');
  const ip = input.value.trim();

  if (!ip) return;

  const result = await sendMessage({ action: 'addIP', ip });

  if (result.success) {
    input.value = '';
    const state = await sendMessage({ action: 'getState' });
    updateUI(state);
  } else {
    input.style.borderColor = '#ef4444';
    setTimeout(() => {
      input.style.borderColor = '';
    }, 1000);
  }
}

async function handleRemoveIP(ip) {
  await sendMessage({ action: 'removeIP', ip });
  const state = await sendMessage({ action: 'getState' });
  updateUI(state);
}

async function handleAddDomain() {
  const input = document.getElementById('newDomainInput');
  const domain = input.value.trim().toLowerCase();

  if (!domain) return;

  const result = await sendMessage({ action: 'addDomain', domain });

  if (result.success) {
    input.value = '';
    const state = await sendMessage({ action: 'getState' });
    updateUI(state);
  } else {
    input.style.borderColor = '#ef4444';
    setTimeout(() => {
      input.style.borderColor = '';
    }, 1000);
  }
}

async function handleRemoveDomain(domain) {
  await sendMessage({ action: 'removeDomain', domain });
  const state = await sendMessage({ action: 'getState' });
  updateUI(state);
}

async function handleIntervalChange(e) {
  await sendMessage({ action: 'setCheckInterval', value: parseInt(e.target.value) });
}

async function handleLanguageChange(e) {
  await saveLanguage(e.target.value);
  applyTranslations();
  const state = await sendMessage({ action: 'getState' });
  updateUI(state);
}
