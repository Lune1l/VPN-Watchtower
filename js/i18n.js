// VPN Killswitch - Internationalization

const translations = {
  fr: {
    // Header
    appName: 'VPN Killswitch',

    // Modes
    modeKillswitch: 'Killswitch',
    modeKillswitchDesc: 'Bloquer tout',
    modeBlacklist: 'Liste noire',
    modeBlacklistDesc: 'Domaines ciblés',

    // Status
    statusSafe: 'Connexion Protégée',
    statusSafeDesc: 'Votre IP est dans la liste autorisée',
    statusBlocked: 'Navigation Bloquée',
    statusBlockedDesc: 'IP non autorisée détectée',
    statusPartial: 'Protection Partielle',
    statusPartialDesc: '{count} domaine(s) bloqué(s) sans VPN',
    statusChecking: 'Vérification...',
    statusCheckingDesc: 'Connexion au service de détection',
    statusDisabled: 'Protection Désactivée',
    statusDisabledDesc: 'Activez pour protéger votre navigation',
    statusNoConfig: 'Configuration requise',
    statusNoConfigDesc: 'Ajoutez des IPs autorisées',
    statusError: 'Erreur',
    statusErrorDesc: 'Impossible de vérifier l\'IP',

    // Info section
    currentIP: 'IP Actuelle',
    lastCheck: 'Dernière vérification',

    // IPs section
    allowedIPs: 'IPs Autorisées (VPN)',
    addCurrentIP: 'Ajouter IP actuelle',
    noIPConfigured: 'Aucune IP configurée',
    noIPConfiguredDesc: 'Ajoutez votre IP VPN pour activer la protection',
    enterIP: 'Entrez une adresse IP...',
    add: 'Ajouter',
    current: 'actuelle',

    // Domains section
    blockedDomains: 'Domaines Bloqués',
    domainsHint: 'Ces domaines seront bloqués sans VPN',
    noDomainConfigured: 'Aucun domaine configuré',
    noDomainConfiguredDesc: 'Ajoutez des domaines sensibles (ex: netflix.com)',
    enterDomain: 'exemple.com ou *.exemple.com',

    // Settings
    settings: 'Paramètres',
    checkInterval: 'Intervalle de vérification',
    language: 'Langue',
    seconds10: '10 secondes',
    seconds30: '30 secondes',
    minute1: '1 minute',
    minutes5: '5 minutes',

    // Blocked page
    blockedTitle: 'Navigation Bloquée',
    blockedTitlePartial: 'Accès Restreint',
    blockedSubtitle: 'Votre adresse IP actuelle n\'est pas dans la liste des IPs autorisées. Connectez-vous à votre VPN pour continuer.',
    blockedSubtitlePartial: 'Ce domaine est dans votre liste noire et nécessite une connexion VPN.',
    yourCurrentIP: 'Votre IP actuelle',
    blockedDomain: 'Domaine bloqué',
    vpnStatus: 'Statut VPN',
    vpnNotConnected: 'Non connecté',
    retry: 'Réessayer',
    settingsBtn: 'Paramètres',
    whatToDo: 'Que faire ?',
    tip1: 'Vérifiez que votre VPN est bien connecté',
    tip2: 'Essayez de vous reconnecter à votre serveur VPN',
    tip3: 'Si le problème persiste, ajoutez votre IP actuelle à la liste autorisée',
    tipPartial1: 'Connectez-vous à votre VPN pour accéder à ce site',
    tipPartial2: 'Ou retirez ce domaine de la liste noire dans les paramètres',
    tipPartial3: 'Les autres sites restent accessibles normalement',
    footerText: 'VPN Killswitch - Protection de votre vie privée',
    modeKillswitchBadge: 'Mode Killswitch',
    modeBlacklistBadge: 'Mode Liste Noire',
    checking: 'Vérification en cours...',
    settingsAlert: 'Cliquez sur l\'icône VPN Killswitch dans la barre d\'outils pour accéder aux paramètres.',
    unknown: 'Inconnu'
  },

  en: {
    // Header
    appName: 'VPN Killswitch',

    // Modes
    modeKillswitch: 'Killswitch',
    modeKillswitchDesc: 'Block all',
    modeBlacklist: 'Blacklist',
    modeBlacklistDesc: 'Targeted domains',

    // Status
    statusSafe: 'Connection Protected',
    statusSafeDesc: 'Your IP is in the allowed list',
    statusBlocked: 'Browsing Blocked',
    statusBlockedDesc: 'Unauthorized IP detected',
    statusPartial: 'Partial Protection',
    statusPartialDesc: '{count} domain(s) blocked without VPN',
    statusChecking: 'Checking...',
    statusCheckingDesc: 'Connecting to detection service',
    statusDisabled: 'Protection Disabled',
    statusDisabledDesc: 'Enable to protect your browsing',
    statusNoConfig: 'Configuration required',
    statusNoConfigDesc: 'Add allowed IPs',
    statusError: 'Error',
    statusErrorDesc: 'Unable to check IP',

    // Info section
    currentIP: 'Current IP',
    lastCheck: 'Last check',

    // IPs section
    allowedIPs: 'Allowed IPs (VPN)',
    addCurrentIP: 'Add current IP',
    noIPConfigured: 'No IP configured',
    noIPConfiguredDesc: 'Add your VPN IP to activate protection',
    enterIP: 'Enter an IP address...',
    add: 'Add',
    current: 'current',

    // Domains section
    blockedDomains: 'Blocked Domains',
    domainsHint: 'These domains will be blocked without VPN',
    noDomainConfigured: 'No domain configured',
    noDomainConfiguredDesc: 'Add sensitive domains (e.g., netflix.com)',
    enterDomain: 'example.com or *.example.com',

    // Settings
    settings: 'Settings',
    checkInterval: 'Check interval',
    language: 'Language',
    seconds10: '10 seconds',
    seconds30: '30 seconds',
    minute1: '1 minute',
    minutes5: '5 minutes',

    // Blocked page
    blockedTitle: 'Browsing Blocked',
    blockedTitlePartial: 'Restricted Access',
    blockedSubtitle: 'Your current IP address is not in the allowed list. Connect to your VPN to continue.',
    blockedSubtitlePartial: 'This domain is in your blacklist and requires a VPN connection.',
    yourCurrentIP: 'Your current IP',
    blockedDomain: 'Blocked domain',
    vpnStatus: 'VPN Status',
    vpnNotConnected: 'Not connected',
    retry: 'Retry',
    settingsBtn: 'Settings',
    whatToDo: 'What to do?',
    tip1: 'Check that your VPN is connected',
    tip2: 'Try reconnecting to your VPN server',
    tip3: 'If the problem persists, add your current IP to the allowed list',
    tipPartial1: 'Connect to your VPN to access this site',
    tipPartial2: 'Or remove this domain from the blacklist in settings',
    tipPartial3: 'Other sites remain accessible normally',
    footerText: 'VPN Killswitch - Protecting your privacy',
    modeKillswitchBadge: 'Killswitch Mode',
    modeBlacklistBadge: 'Blacklist Mode',
    checking: 'Checking...',
    settingsAlert: 'Click on the VPN Killswitch icon in the toolbar to access settings.',
    unknown: 'Unknown'
  }
};

// Détecter la langue du navigateur
function detectLanguage() {
  const browserLang = navigator.language.slice(0, 2);
  return translations[browserLang] ? browserLang : 'en';
}

// Obtenir une traduction
function t(key, params = {}) {
  const lang = window.currentLang || 'fr';
  let text = translations[lang][key] || translations['en'][key] || key;

  // Remplacer les paramètres
  Object.keys(params).forEach(param => {
    text = text.replace(`{${param}}`, params[param]);
  });

  return text;
}

// Charger la langue sauvegardée
async function loadLanguage() {
  try {
    const result = await browser.storage.local.get(['language']);
    window.currentLang = result.language || detectLanguage();
  } catch (e) {
    window.currentLang = detectLanguage();
  }
  return window.currentLang;
}

// Sauvegarder la langue
async function saveLanguage(lang) {
  window.currentLang = lang;
  await browser.storage.local.set({ language: lang });
}
