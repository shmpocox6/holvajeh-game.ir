// ==========================================
// Centralized Internationalization (i18n) Engine
// Extensible architecture: add any new language by creating
// locales/<code>.js (and optional locales/campaigns-<code>.js)
// and calling I18n.registerLanguage(code, config).
// ==========================================

(function (global) {
    const STORAGE_KEY = 'app_language';
    const DEFAULT_LANG = 'fa';

    const registry = {};
    const campaignRegistry = {};
    let currentLang = DEFAULT_LANG;

    // Inline SVG fallbacks for categories that may not yet have a dedicated .webp icon
    const SVG_CATEGORY_ICONS = {
        countries: `<svg viewBox="0 0 24 24" width="24" height="24" style="vertical-align:middle;" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#2e86de" stroke="#1b4f72" stroke-width="1.5"/><ellipse cx="12" cy="12" rx="4.5" ry="10" fill="none" stroke="#d6eaf8" stroke-width="1.3"/><line x1="2.5" y1="9" x2="21.5" y2="9" stroke="#d6eaf8" stroke-width="1.3"/><line x1="2.5" y1="15" x2="21.5" y2="15" stroke="#d6eaf8" stroke-width="1.3"/></svg>`,
        basics: `<svg viewBox="0 0 24 24" width="24" height="24" style="vertical-align:middle;" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4" fill="#d4a056" stroke="#5d3210" stroke-width="1.6"/><text x="12" y="16" text-anchor="middle" font-size="11" font-weight="bold" fill="#3e1e08" font-family="sans-serif">AB</text></svg>`
    };

    function safeGetStoredLang() {
        try {
            const val = global.localStorage ? global.localStorage.getItem(STORAGE_KEY) : null;
            if (val && typeof val === 'string') {
                return val.trim().toLowerCase();
            }
        } catch (e) {
            // Ignore storage access errors
        }
        return null;
    }

    function safeSetStoredLang(code) {
        try {
            if (global.localStorage) {
                global.localStorage.setItem(STORAGE_KEY, code);
            }
        } catch (e) {
            // Ignore storage access errors
        }
    }

    function resolvePath(obj, path) {
        if (!obj || !path) return undefined;
        const parts = path.split('.');
        let cur = obj;
        for (let i = 0; i < parts.length; i++) {
            if (cur === null || cur === undefined || typeof cur !== 'object') return undefined;
            cur = cur[parts[i]];
        }
        return cur;
    }

    function interpolate(template, params) {
        if (typeof template !== 'string' || !params) return template;
        return template.replace(/\{(\w+)\}/g, (match, key) => {
            return Object.prototype.hasOwnProperty.call(params, key) ? String(params[key]) : match;
        });
    }

    const I18n = {
        DEFAULT_LANG,
        STORAGE_KEY,

        /**
         * Register a language pack.
         * @param {string} code - ISO language code (e.g. 'fa', 'en', 'de', 'tr', 'ar', 'fr')
         * @param {object} config - { meta, strings, wordDb, tutorials, splashTiles, campaigns? }
         */
        registerLanguage(code, config) {
            const normalized = String(code).trim().toLowerCase();
            registry[normalized] = config;
            if (Array.isArray(config.campaigns)) {
                campaignRegistry[normalized] = config.campaigns;
            }
        },

        /**
         * Register or override campaign levels for a language.
         * Allows separating large campaign datasets into locales/campaigns-<code>.js.
         */
        registerCampaigns(code, levels) {
            const normalized = String(code).trim().toLowerCase();
            campaignRegistry[normalized] = levels;
            if (registry[normalized]) {
                registry[normalized].campaigns = levels;
            }
        },

        /**
         * Initialize language from storage (defaults to 'fa' if unset or unavailable).
         */
        init() {
            const stored = safeGetStoredLang();
            if (stored && registry[stored]) {
                currentLang = stored;
            } else if (registry[DEFAULT_LANG]) {
                currentLang = DEFAULT_LANG;
            } else {
                const available = Object.keys(registry);
                currentLang = available.length > 0 ? available[0] : DEFAULT_LANG;
            }
            this.applyDirection();
            this.syncGlobals();
            return currentLang;
        },

        getLanguage() {
            return currentLang;
        },

        getLanguageMeta(code) {
            const lang = code || currentLang;
            return (registry[lang] && registry[lang].meta) || {
                code: lang,
                name: lang,
                nativeName: lang,
                dir: 'ltr'
            };
        },

        getDirection(code) {
            return this.getLanguageMeta(code).dir === 'rtl' ? 'rtl' : 'ltr';
        },

        isRTL(code) {
            return this.getDirection(code) === 'rtl';
        },

        getAvailableLanguages() {
            return Object.keys(registry).map(code => ({
                code,
                ...this.getLanguageMeta(code)
            }));
        },

        setLanguage(code) {
            const normalized = String(code).trim().toLowerCase();
            if (!registry[normalized]) {
                console.warn(`[I18n] Language "${normalized}" is not registered.`);
                return false;
            }
            currentLang = normalized;
            safeSetStoredLang(normalized);
            this.applyDirection();
            this.syncGlobals();
            if (typeof document !== 'undefined') {
                this.applyTranslations(document);
            }
            if (typeof global.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
                global.dispatchEvent(new CustomEvent('app:languagechange', {
                    detail: { lang: normalized, meta: this.getLanguageMeta(normalized) }
                }));
            }
            return true;
        },

        applyDirection() {
            if (typeof document === 'undefined' || !document.documentElement) return;
            const meta = this.getLanguageMeta(currentLang);
            const dir = meta.dir === 'rtl' ? 'rtl' : 'ltr';
            document.documentElement.lang = meta.code || currentLang;
            document.documentElement.dir = dir;
            document.documentElement.classList.toggle('rtl-mode', dir === 'rtl');
            document.documentElement.classList.toggle('ltr-mode', dir === 'ltr');
        },

        syncGlobals() {
            const campaigns = this.getCampaigns();
            if (campaigns) {
                global.LEVELS_CONFIG = campaigns;
            }
        },

        /**
         * Translate a key with optional parameter interpolation.
         * Falls back to default language, then key itself.
         */
        t(key, params) {
            const activePack = registry[currentLang];
            let val = resolvePath(activePack && activePack.strings, key);
            if (val === undefined && currentLang !== DEFAULT_LANG && registry[DEFAULT_LANG]) {
                val = resolvePath(registry[DEFAULT_LANG].strings, key);
            }
            if (val === undefined) return key;
            return interpolate(val, params);
        },

        /**
         * Apply translations to all elements with data-i18n* attributes inside root.
         */
        applyTranslations(root) {
            const container = root || (typeof document !== 'undefined' ? document : null);
            if (!container) return;

            container.querySelectorAll('[data-i18n]').forEach(el => {
                const key = el.getAttribute('data-i18n');
                if (key) el.textContent = this.t(key);
            });

            container.querySelectorAll('[data-i18n-html]').forEach(el => {
                const key = el.getAttribute('data-i18n-html');
                if (key) el.innerHTML = this.t(key);
            });

            container.querySelectorAll('[data-i18n-title]').forEach(el => {
                const key = el.getAttribute('data-i18n-title');
                if (key) el.setAttribute('title', this.t(key));
            });

            container.querySelectorAll('[data-i18n-alt]').forEach(el => {
                const key = el.getAttribute('data-i18n-alt');
                if (key) el.setAttribute('alt', this.t(key));
            });

            container.querySelectorAll('[data-i18n-aria]').forEach(el => {
                const key = el.getAttribute('data-i18n-aria');
                if (key) el.setAttribute('aria-label', this.t(key));
            });

            container.querySelectorAll('[data-i18n-logo]').forEach(el => {
                const targetSrc = this.getLogoSrc();
                el.onerror = function() { this.onerror = null; this.src = 'assets/logo.webp'; };
                el.setAttribute('src', targetSrc);
            });

            // Page <title> support via <title data-i18n="...">
            if (container === document) {
                const titleEl = document.querySelector('title[data-i18n]');
                if (titleEl) {
                    document.title = this.t(titleEl.getAttribute('data-i18n'));
                }
            }
        },

        getCampaigns(code) {
            const lang = code || currentLang;
            return campaignRegistry[lang] ||
                (registry[lang] && registry[lang].campaigns) ||
                campaignRegistry[DEFAULT_LANG] ||
                (registry[DEFAULT_LANG] && registry[DEFAULT_LANG].campaigns) ||
                [];
        },

        getWordDb(code) {
            const lang = code || currentLang;
            return (registry[lang] && registry[lang].wordDb) ||
                (registry[DEFAULT_LANG] && registry[DEFAULT_LANG].wordDb) ||
                {};
        },

        getCategoryName(category) {
            const key = `categories.${category}`;
            const translated = this.t(key);
            return translated === key ? this.t('categories.unknown') : translated;
        },

        getLogoSrc(code) {
            const meta = this.getLanguageMeta(code);
            return meta.logoSrc || 'assets/logo.webp';
        },

        getCategoryIcon(category) {
            const alt = this.getCategoryName(category);
            const iconPath = `assets/icons/${category}.webp`;
            if (SVG_CATEGORY_ICONS[category]) {
                const svgDataUri = 'data:image/svg+xml;utf8,' + encodeURIComponent(SVG_CATEGORY_ICONS[category]);
                return `<img src="${iconPath}" onerror="this.onerror=null;this.src='${svgDataUri}';" style="width:24px; height:24px; object-fit:contain; vertical-align:middle;" alt="${alt}">`;
            }
            return `<img src="${iconPath}" style="width:24px; height:24px; object-fit:contain; vertical-align:middle;" alt="${alt}">`;
        },

        getTutorialConfig(levelIndex) {
            const pack = registry[currentLang] || registry[DEFAULT_LANG];
            if (!pack || !pack.tutorials) return null;
            return pack.tutorials[levelIndex] || null;
        },

        getSplashTiles() {
            const pack = registry[currentLang] || registry[DEFAULT_LANG];
            if (pack && Array.isArray(pack.splashTiles) && pack.splashTiles.length > 0) {
                return pack.splashTiles;
            }
            return ['هـ', 'ل', 'و', 'ا', 'ژ', 'ه'];
        },

        getCoinIconHtml(sizeClass = 'ui-icon-inline', customStyle = '') {
            const alt = this.t('common.coin');
            if (customStyle) {
                return `<img src="assets/icons/coin.webp" style="${customStyle}" alt="${alt}">`;
            }
            return `<img src="assets/icons/coin.webp" class="${sizeClass}" alt="${alt}">`;
        }
    };

    global.I18n = I18n;

    // Auto-apply DOM translations once DOM is ready
    if (typeof document !== 'undefined') {
        document.addEventListener('DOMContentLoaded', () => {
            I18n.init();
            I18n.applyTranslations(document);
        });
    }
})(typeof window !== 'undefined' ? window : globalThis);
