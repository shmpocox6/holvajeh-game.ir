// ==========================================
// campaigns.js - Dynamic Multi-Language Campaign Loader
// Exposes LEVELS_CONFIG dynamically for the active language.
// ==========================================

var LEVELS_CONFIG = (typeof I18n !== 'undefined') ? I18n.getCampaigns() : [];

if (typeof window !== 'undefined') {
    window.addEventListener('app:languagechange', function () {
        if (typeof I18n !== 'undefined') {
            LEVELS_CONFIG = I18n.getCampaigns();
            window.LEVELS_CONFIG = LEVELS_CONFIG;
        }
    });
}
