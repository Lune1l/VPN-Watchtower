// VPN Killswitch - Background Script

const IP_CHECK_SERVICES = [
  'https://api.ipify.org?format=json',
  'https://ipinfo.io/json',
  'https://api.ip.sb/jsonip'
];

// URLs à ne jamais bloquer (services de vérification d'IP)
const WHITELIST_DOMAINS = [
  'api.ipify.org',
  'ipinfo.io',
  'api.ip.sb',
  'extensions.mozilla.org',
  'addons.mozilla.org'
];

let state = {
  enabled: true,
  currentIP: null,
  allowedIPs: [],
  lastCheck: null,
  status: 'checking', // 'safe', 'blocked', 'checking', 'error'
  checkInterval: 30000, // 30 secondes
  // Nouveau: mode de fonctionnement
  mode: 'killswitch', // 'killswitch' = bloquer tout, 'blacklist' = bloquer certains domaines
  blockedDomains: [] // Liste des domaines à bloquer sans VPN (mode blacklist)
};

// Charger la configuration sauvegardée
async function loadConfig() {
  try {
    const result = await browser.storage.local.get([
      'enabled', 'allowedIPs', 'checkInterval', 'mode', 'blockedDomains'
    ]);
    if (result.enabled !== undefined) state.enabled = result.enabled;
    if (result.allowedIPs) state.allowedIPs = result.allowedIPs;
    if (result.checkInterval) state.checkInterval = result.checkInterval;
    if (result.mode) state.mode = result.mode;
    if (result.blockedDomains) state.blockedDomains = result.blockedDomains;
  } catch (e) {
    console.error('Erreur chargement config:', e);
  }
}

// Sauvegarder la configuration
async function saveConfig() {
  try {
    await browser.storage.local.set({
      enabled: state.enabled,
      allowedIPs: state.allowedIPs,
      checkInterval: state.checkInterval,
      mode: state.mode,
      blockedDomains: state.blockedDomains
    });
  } catch (e) {
    console.error('Erreur sauvegarde config:', e);
  }
}

// Vérifier l'IP publique
async function checkPublicIP() {
  for (const service of IP_CHECK_SERVICES) {
    try {
      const response = await fetch(service, {
        cache: 'no-store',
        headers: { 'Accept': 'application/json' }
      });

      if (!response.ok) continue;

      const data = await response.json();
      const ip = data.ip || data.query;

      if (ip && isValidIP(ip)) {
        state.currentIP = ip;
        state.lastCheck = Date.now();
        updateStatus();
        return ip;
      }
    } catch (e) {
      console.warn(`Service ${service} indisponible:`, e.message);
    }
  }

  state.status = 'error';
  updateBadge();
  return null;
}

// Valider format IP
function isValidIP(ip) {
  const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
  const ipv6Regex = /^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/;
  return ipv4Regex.test(ip) || ipv6Regex.test(ip);
}

// Valider format domaine
function isValidDomain(domain) {
  const domainRegex = /^(\*\.)?([a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/;
  return domainRegex.test(domain);
}

// Vérifier si un hostname correspond à un pattern de domaine
function matchesDomain(hostname, pattern) {
  // Pattern avec wildcard: *.example.com
  if (pattern.startsWith('*.')) {
    const baseDomain = pattern.slice(2);
    return hostname === baseDomain || hostname.endsWith('.' + baseDomain);
  }
  // Pattern exact
  return hostname === pattern || hostname.endsWith('.' + pattern);
}

// Mettre à jour le statut
function updateStatus() {
  if (!state.enabled) {
    state.status = 'disabled';
  } else if (state.allowedIPs.length === 0) {
    state.status = 'no-config';
  } else if (state.allowedIPs.includes(state.currentIP)) {
    state.status = 'safe';
  } else {
    state.status = 'blocked';
  }
  updateBadge();
}

// Mettre à jour le badge de l'icône
function updateBadge() {
  const badges = {
    'safe': { text: '✓', color: '#22c55e' },
    'blocked': { text: '!', color: '#ef4444' },
    'checking': { text: '...', color: '#f59e0b' },
    'error': { text: '?', color: '#f59e0b' },
    'disabled': { text: 'OFF', color: '#6b7280' },
    'no-config': { text: '⚙', color: '#3b82f6' }
  };

  // En mode blacklist avec IP non autorisée, afficher un badge différent
  if (state.mode === 'blacklist' && state.status === 'blocked') {
    browser.browserAction.setBadgeText({ text: '⚡' });
    browser.browserAction.setBadgeBackgroundColor({ color: '#f59e0b' });
    return;
  }

  const badge = badges[state.status] || badges['error'];
  browser.browserAction.setBadgeText({ text: badge.text });
  browser.browserAction.setBadgeBackgroundColor({ color: badge.color });
}

// Vérifier si l'URL doit être bloquée
function shouldBlock(url) {
  if (!state.enabled) return false;
  if (state.allowedIPs.length === 0) return false;

  // Si l'IP est autorisée, ne rien bloquer
  if (state.allowedIPs.includes(state.currentIP)) return false;

  try {
    const urlObj = new URL(url);

    // Ne pas bloquer les domaines whitelistés (services IP)
    if (WHITELIST_DOMAINS.some(d => urlObj.hostname.includes(d))) {
      return false;
    }

    // Ne pas bloquer les URLs locales
    if (urlObj.hostname === 'localhost' ||
        urlObj.hostname === '127.0.0.1' ||
        urlObj.hostname.startsWith('192.168.') ||
        urlObj.hostname.startsWith('10.') ||
        urlObj.protocol === 'moz-extension:' ||
        urlObj.protocol === 'about:' ||
        urlObj.protocol === 'file:') {
      return false;
    }

    // Mode Killswitch: bloquer tout
    if (state.mode === 'killswitch') {
      return true;
    }

    // Mode Blacklist: bloquer seulement les domaines dans la liste
    if (state.mode === 'blacklist') {
      return state.blockedDomains.some(domain => matchesDomain(urlObj.hostname, domain));
    }

    return false;
  } catch (e) {
    return false;
  }
}

// Intercepter les requêtes
function handleRequest(details) {
  if (shouldBlock(details.url)) {
    // Stocker l'URL bloquée pour l'afficher sur la page de blocage
    browser.storage.local.set({ lastBlockedUrl: details.url });

    // Rediriger vers la page de blocage
    return {
      redirectUrl: browser.runtime.getURL('blocked.html')
    };
  }
  return {};
}

// Configurer l'interception des requêtes
browser.webRequest.onBeforeRequest.addListener(
  handleRequest,
  { urls: ["<all_urls>"], types: ["main_frame"] },
  ["blocking"]
);

// Communication avec le popup
browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.action) {
    case 'getState':
      sendResponse({ ...state });
      break;

    case 'setEnabled':
      state.enabled = message.value;
      updateStatus();
      saveConfig();
      sendResponse({ success: true });
      break;

    case 'setMode':
      state.mode = message.value;
      updateStatus();
      saveConfig();
      sendResponse({ success: true });
      break;

    case 'addIP':
      if (message.ip && isValidIP(message.ip) && !state.allowedIPs.includes(message.ip)) {
        state.allowedIPs.push(message.ip);
        updateStatus();
        saveConfig();
        sendResponse({ success: true });
      } else {
        sendResponse({ success: false, error: 'IP invalide ou déjà présente' });
      }
      break;

    case 'removeIP':
      const ipIndex = state.allowedIPs.indexOf(message.ip);
      if (ipIndex > -1) {
        state.allowedIPs.splice(ipIndex, 1);
        updateStatus();
        saveConfig();
        sendResponse({ success: true });
      }
      break;

    case 'addCurrentIP':
      if (state.currentIP && !state.allowedIPs.includes(state.currentIP)) {
        state.allowedIPs.push(state.currentIP);
        updateStatus();
        saveConfig();
        sendResponse({ success: true });
      }
      break;

    case 'addDomain':
      if (message.domain) {
        const domain = message.domain.toLowerCase().trim();
        if (!state.blockedDomains.includes(domain)) {
          state.blockedDomains.push(domain);
          saveConfig();
          sendResponse({ success: true });
        } else {
          sendResponse({ success: false, error: 'Domaine déjà présent' });
        }
      } else {
        sendResponse({ success: false, error: 'Domaine invalide' });
      }
      break;

    case 'removeDomain':
      const domainIndex = state.blockedDomains.indexOf(message.domain);
      if (domainIndex > -1) {
        state.blockedDomains.splice(domainIndex, 1);
        saveConfig();
        sendResponse({ success: true });
      }
      break;

    case 'refreshIP':
      checkPublicIP().then(() => {
        sendResponse({ ...state });
      });
      return true; // Indique une réponse asynchrone

    case 'setCheckInterval':
      state.checkInterval = message.value;
      saveConfig();
      setupPeriodicCheck();
      sendResponse({ success: true });
      break;
  }
});

// Vérification périodique de l'IP
let checkIntervalId = null;

function setupPeriodicCheck() {
  if (checkIntervalId) {
    clearInterval(checkIntervalId);
  }
  checkIntervalId = setInterval(checkPublicIP, state.checkInterval);
}

// Initialisation
async function init() {
  await loadConfig();
  state.status = 'checking';
  updateBadge();
  await checkPublicIP();
  setupPeriodicCheck();
}

init();
