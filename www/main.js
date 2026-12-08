// ===> کنترلر مرکزی ایتا (Eitaa SDK Controller) <===
window.EitaaController = {
    getApp: function() {
        return window.parent?.Eitaa?.WebApp || window.Eitaa?.WebApp || null;
    },
    showBack: function() {
        const app = this.getApp();
        if (app && app.BackButton) app.BackButton.show();
    },
    hideBack: function() {
        const app = this.getApp();
        if (app && app.BackButton) app.BackButton.hide();
    },
    closeApp: function() {
        const app = this.getApp();
        if (app && app.close) app.close();
    }
};

// main.js - Updated with SoundManager

// ===> راه‌اندازی سیستم صدا در صفحه اصلی <===
if (typeof SoundManager !== 'undefined') {
    SoundManager.init();
}

// Initialization
document.addEventListener("DOMContentLoaded", () => {
    setTimeout(() => {
        document.documentElement.classList.remove('bypass-black');
    }, 500);
    setupExitAppBackButtonHandler();
    // بررسی نسخه جدید با ۱.۵ ثانیه تاخیر برای جلوگیری از تداخل با انیمیشن‌های ورود (fadeSlideUp)
    setTimeout(() => {
        if (typeof window.checkForAppUpdate === 'function') {
            window.checkForAppUpdate();
        }
    }, 60);
    // Context Menu Event
    document.addEventListener('contextmenu', event => {
        event.preventDefault();
    });

    // ==========================================
    // بررسی پایان بازی و تغییر لوگو
    // ==========================================
    const playerData = typeof getPlayerData === 'function' ? getPlayerData() : { currentLevel: 1, levels: {} };
    const mainLogo = document.querySelector('.logo');
    
    // بررسی می‌کنیم که آیا رکورد پیروزی مرحله 57 در دیتابیس ثبت شده است یا خیر
    const updateMainLogo = () => {
        if (!mainLogo) return;
        const lang = typeof I18n !== 'undefined' ? I18n.getLanguage() : 'fa';
        const isGameFinished = Boolean(playerData.levels && playerData.levels[57] && playerData.levels[57].completed);
        if (lang !== 'fa' && typeof I18n !== 'undefined') {
            const langLogo = I18n.getLogoSrc();
            mainLogo.onerror = function() {
                this.onerror = null;
                this.src = isGameFinished ? 'assets/logo-2.webp' : 'assets/logo.webp';
            };
            mainLogo.src = langLogo;
        } else if (isGameFinished) {
            mainLogo.onerror = null;
            mainLogo.src = 'assets/logo-2.webp';
        } else {
            mainLogo.onerror = null;
            mainLogo.src = 'assets/logo.webp';
        }
    };
    updateMainLogo();
    window.addEventListener('app:languagechange', updateMainLogo);
    // ==========================================

    // DOM Elements
    const btnStart = document.getElementById("btn-start");
    const btnStats = document.getElementById("btn-stats");
    const btnSound = document.getElementById("btn-sound"); // دریافت دکمه صدا
    const btnRecordGame = document.getElementById("btn-record-game");
    const recordModal = document.getElementById("record-modal");
    const closeRecordModal = document.getElementById("close-record-modal");

    // Modal Events (بازی آزاد)
    if (btnRecordGame) {
        btnRecordGame.addEventListener("click", () => {
            if (typeof SoundManager !== 'undefined') SoundManager.play('click', 0.6); // پخش صدای کلیک
            
            if (typeof syncRecordGridButtons === "function") syncRecordGridButtons();
            if (window.EitaaController) window.EitaaController.showBack();
            recordModal.style.display = "flex";
            setTimeout(() => {
                recordModal.classList.add("show");
            }, 10);
        });
    }

    const closeModal = () => {
        if (window.EitaaController) window.EitaaController.hideBack();
        recordModal.classList.remove("show");
        setTimeout(() => {
            if (!recordModal.classList.contains("show")) {
                recordModal.style.display = "none";
            }
        }, 300);
    };

    if (closeRecordModal) {
        closeRecordModal.addEventListener("click", () => {
            if (typeof SoundManager !== 'undefined') SoundManager.play('click', 0.6); // پخش صدای کلیک
            closeModal();
        });
    }

    recordModal.addEventListener("click", (e) => {
        if (e.target === recordModal) {
            closeModal();
        }
    });

    // Navigation Logic
    const navigateTo = (url) => {
        setTimeout(() => {
            window.navigateTo(url);
        }, 150);
    };

    // Main Buttons Events
    if (btnStart) {
        btnStart.addEventListener("click", () => {
            if (typeof SoundManager !== 'undefined') SoundManager.play('click', 0.6); // پخش صدای کلیک
            navigateTo("map.html");
        });
    }

    if (btnStats) {
        btnStats.addEventListener("click", () => {
            if (typeof SoundManager !== 'undefined') SoundManager.play('click', 0.6); // پخش صدای کلیک
            navigateTo("stats.html");
        });
    }

// ==========================================
    // تنظیمات دکمه صدا (تغییر عکس به جای تغییر شفافیت)
    // ==========================================
    if (btnSound) {
        const soundIcon = btnSound.querySelector('img');
        
        // تنظیم عکس دکمه بر اساس وضعیت فعلی صدا در لود اولیه
        if (typeof SoundManager !== 'undefined' && !SoundManager.enabled) {
            soundIcon.src = "assets/sound_off.webp";
        } else {
            soundIcon.src = "assets/sound.webp";
        }

        btnSound.addEventListener("click", () => {
            if (typeof SoundManager !== 'undefined') {
                // تغییر وضعیت (Toggle)
                const newState = !SoundManager.enabled;
                SoundManager.toggle(newState);
                
                // تغییر عکس دکمه برای نمایش حالت روشن یا خاموش
                soundIcon.src = newState ? "assets/sound.webp" : "assets/sound_off.webp";
                
                // پخش صدای کلیک (در صورت روشن شدن صدا)
                if (newState) {
                    SoundManager.play('click', 0.6);
                }
            }
        });
    }


    // ==========================================
    // مودال تنظیمات و انتخاب زبان (پویا و قابل توسعه)
    // ==========================================
    const btnSettings = document.getElementById("btn-settings");
    const settingsModal = document.getElementById("settings-modal");
    const closeSettingsModalBtn = document.getElementById("close-settings-modal");
    const langPrevBtn = document.getElementById("lang-prev-btn");
    const langNextBtn = document.getElementById("lang-next-btn");
    const langCurrentBtn = document.getElementById("lang-current-btn");
    const langCurrentLabel = document.getElementById("lang-current-label");

    const syncSoundUI = () => {
        const isEnabled = typeof SoundManager !== 'undefined' ? SoundManager.enabled : true;
        if (btnSound) {
            const soundIcon = btnSound.querySelector('img');
            if (soundIcon) soundIcon.src = isEnabled ? "assets/sound.webp" : "assets/sound_off.webp";
        }
    };

    const renderLanguageOptions = () => {
        if (!langCurrentLabel || typeof I18n === 'undefined') return;
        const meta = I18n.getLanguageMeta();
        langCurrentLabel.textContent = meta.nativeName || meta.code.toUpperCase();
    };

    const cycleLanguage = (step) => {
        if (typeof I18n === 'undefined') return;
        const langs = I18n.getAvailableLanguages();
        if (langs.length < 2) return;
        const currentIdx = Math.max(0, langs.findIndex(l => l.code === I18n.getLanguage()));
        const nextIdx = (currentIdx + step + langs.length) % langs.length;
        if (typeof SoundManager !== 'undefined') SoundManager.play('click', 0.6);
        I18n.setLanguage(langs[nextIdx].code);
        renderLanguageOptions();
        syncSoundUI();
        updateMainLogo();
    };

    if (langPrevBtn) langPrevBtn.addEventListener('click', () => cycleLanguage(-1));
    if (langNextBtn) langNextBtn.addEventListener('click', () => cycleLanguage(1));
    if (langCurrentBtn) langCurrentBtn.addEventListener('click', () => cycleLanguage(1));

    const closeSettings = () => {
        if (window.EitaaController) window.EitaaController.hideBack();
        if (!settingsModal) return;
        settingsModal.classList.remove("show");
        setTimeout(() => {
            if (!settingsModal.classList.contains("show")) {
                settingsModal.style.display = "none";
            }
        }, 300);
    };

    if (btnSettings && settingsModal) {
        btnSettings.addEventListener("click", () => {
            if (typeof SoundManager !== 'undefined') SoundManager.play('click', 0.6);
            renderLanguageOptions();
            syncSoundUI();
            if (window.EitaaController) window.EitaaController.showBack();
            settingsModal.style.display = "flex";
            setTimeout(() => settingsModal.classList.add("show"), 10);
        });
    }

    if (closeSettingsModalBtn) {
        closeSettingsModalBtn.addEventListener("click", () => {
            if (typeof SoundManager !== 'undefined') SoundManager.play('click', 0.6);
            closeSettings();
        });
    }

    if (settingsModal) {
        settingsModal.addEventListener("click", (e) => {
            if (e.target === settingsModal) closeSettings();
        });
    }

    renderLanguageOptions();
    syncSoundUI();

    // ==========================================
    // منطق کلیک و همگام‌سازی دکمه‌های انتخاب جدول بازی (Record Game) بر اساس زبان فعال
    // ==========================================
    const gridButtons = document.querySelectorAll("#record-modal .grid-btn");

    const syncRecordGridButtons = () => {
        const freshData = typeof getPlayerData === 'function' ? getPlayerData() : { currentLevel: 1 };
        const effectiveLevel = freshData.currentLevel || 1;
        gridButtons.forEach(btn => {
            const unlockLevel = parseInt(btn.getAttribute("data-unlock"), 10);
            if (effectiveLevel <= unlockLevel) {
                btn.classList.add("locked");
            } else {
                btn.classList.remove("locked");
            }
        });
    };

    window.syncRecordGridButtons = syncRecordGridButtons;
    syncRecordGridButtons();
    window.addEventListener('app:languagechange', syncRecordGridButtons);
    window.addEventListener('pageshow', syncRecordGridButtons);

    gridButtons.forEach(btn => {
        const size = parseInt(btn.getAttribute("data-size"), 10);

        btn.addEventListener("click", () => {
            syncRecordGridButtons();
            if (btn.classList.contains("locked")) {
                if (typeof SoundManager !== 'undefined') SoundManager.play('error', 0.8);
            } else {
                if (typeof SoundManager !== 'undefined') SoundManager.play('click', 0.6);
                navigateTo(`record-game.html?size=${size}`);
            }
        });
    });

    // ==========================================
    // سیستم جایزه سکه روزانه (Retention)
    // ==========================================
    (function initDailyRewardModal() {
        const DAILY_REWARDS = [30, 40, 50, 75, 100, 125, 200];
        const DAILY_KEY = 'holvajeh_daily_reward';
        const modal = document.getElementById('daily-reward-modal');
        const closeBtn = document.getElementById('close-daily-modal');
        const gridEl = document.getElementById('dailyRewardGrid');
        const claimBtn = document.getElementById('claimDailyRewardBtn');
        const claimText = document.getElementById('claimDailyRewardText');
        const titleEl = document.getElementById('dailyRewardTitle');
        const subEl = document.getElementById('dailyRewardSubtitle');

        if (!modal || !gridEl || !claimBtn) return;

        const getTodayStr = () => {
            const d = new Date();
            return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        };
        const getYesterdayStr = () => {
            const d = new Date();
            d.setDate(d.getDate() - 1);
            return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        };

        let saved = { lastClaimDate: '', streak: -1 };
        try {
            const raw = localStorage.getItem(DAILY_KEY);
            if (raw) saved = JSON.parse(raw);
        } catch (e) {}

        const today = getTodayStr();
        if (saved.lastClaimDate === today) return;

        const yesterday = getYesterdayStr();
        const todayIndex = (saved.lastClaimDate === yesterday && typeof saved.streak === 'number')
            ? (saved.streak + 1) % DAILY_REWARDS.length
            : 0;
        const rewardAmount = DAILY_REWARDS[todayIndex];

        const isEn = typeof I18n !== 'undefined' && I18n.getLanguage() === 'en';
        if (titleEl) titleEl.textContent = isEn ? 'Daily Reward' : 'جایزه روزانه';
        if (subEl) subEl.textContent = isEn ? 'Come back every day for free coins!' : 'هر روز برگرد و سکه رایگان بگیر!';
        if (claimText) claimText.textContent = isEn ? `Claim +${rewardAmount} Coins` : `دریافت +${rewardAmount} سکه`;

        gridEl.innerHTML = '';
        DAILY_REWARDS.forEach((amt, idx) => {
            const card = document.createElement('div');
            card.className = 'daily-card' + (idx === 6 ? ' day-7' : '');
            if (idx < todayIndex) card.classList.add('claimed');
            else if (idx === todayIndex) card.classList.add('today');

            const dayLabel = isEn ? `Day ${idx + 1}` : `روز ${idx + 1}`;
            const statusText = idx < todayIndex ? '✓' : `+${amt}`;
            card.innerHTML = `
                <span>${dayLabel}</span>
                <img src="assets/icons/coin.webp" alt="coin">
                <span class="daily-amt">${statusText}</span>
            `;
            gridEl.appendChild(card);
        });

        const closeDaily = () => {
            if (window.EitaaController) window.EitaaController.hideBack();
            modal.classList.remove('show');
            setTimeout(() => {
                if (!modal.classList.contains('show')) modal.style.display = 'none';
            }, 300);
        };

        if (closeBtn) {
            closeBtn.onclick = () => {
                if (typeof SoundManager !== 'undefined') SoundManager.play('click', 0.6);
                closeDaily();
            };
        }
        modal.onclick = (e) => {
            if (e.target === modal) closeDaily();
        };

        let claimedNow = false;
        claimBtn.onclick = () => {
            if (claimedNow) return;
            claimedNow = true;
            if (typeof updateCoins === 'function') updateCoins(rewardAmount);
            if (typeof SoundManager !== 'undefined') SoundManager.play('win', 0.8);
            localStorage.setItem(DAILY_KEY, JSON.stringify({ lastClaimDate: today, streak: todayIndex }));
            closeDaily();
        };

        setTimeout(() => {
            if (window.EitaaController) window.EitaaController.showBack();
            modal.style.display = 'flex';
            setTimeout(() => modal.classList.add('show'), 20);
        }, 650);
    })();
});

// Exit App Logic
function isModalCurrentlyOpen(modalEl) {
    if (!modalEl) return false;
    if (modalEl.classList.contains('show') || modalEl.classList.contains('active') || modalEl.classList.contains('open')) {
        return true;
    }
    const style = window.getComputedStyle(modalEl);
    return style.display !== 'none' && style.visibility !== 'hidden' && parseFloat(style.opacity) > 0;
}

function closeOpenModalsOnBack() {
    // ۰. بررسی مودال تنظیمات
    const settingsModal = document.getElementById('settings-modal');
    if (isModalCurrentlyOpen(settingsModal)) {
        const closeSettingsBtn = document.getElementById('close-settings-modal');
        if (closeSettingsBtn) closeSettingsBtn.click();
        else {
            settingsModal.classList.remove('show');
            settingsModal.style.display = 'none';
        }
        if (window.EitaaController) window.EitaaController.hideBack();
        return true;
    }

    // -۱. بررسی مودال جایزه روزانه
    const dailyModal = document.getElementById('daily-reward-modal');
    if (isModalCurrentlyOpen(dailyModal)) {
        const closeDailyBtn = document.getElementById('close-daily-modal');
        if (closeDailyBtn) closeDailyBtn.click();
        else {
            dailyModal.classList.remove('show');
            dailyModal.style.display = 'none';
        }
        if (window.EitaaController) window.EitaaController.hideBack();
        return true;
    }

    // ۰. بررسی مودال نصب
    const installModal = document.getElementById('install-modal');
    if (isModalCurrentlyOpen(installModal)) {
        const closeInstallBtn = document.getElementById('close-install-modal');
        if (closeInstallBtn) {
            closeInstallBtn.click();
        } else if (typeof window.closeInstallModal === 'function') {
            window.closeInstallModal();
        } else {
            installModal.classList.remove('show', 'active', 'open');
            installModal.style.display = 'none';
        }
        if (window.EitaaController) window.EitaaController.hideBack();
        return true;
    }

    // ۱. بررسی مودال فروشگاه
    const shopModal = document.getElementById('shop-modal');
    if (isModalCurrentlyOpen(shopModal)) {
        const closeShopBtn = document.getElementById('close-shop-modal');
        if (closeShopBtn) {
            closeShopBtn.click();
        } else if (typeof window.closeShopModal === 'function') {
            window.closeShopModal();
        } else {
            shopModal.classList.remove('show', 'active', 'open');
            shopModal.style.display = 'none';
        }
        if (window.EitaaController) window.EitaaController.hideBack();
        return true;
    }

    // ۲. بررسی مودال انتخاب مرحله (بازی آزاد)
    const recordModal = document.getElementById('record-modal');
    if (isModalCurrentlyOpen(recordModal)) {
        const closeRecordBtn = document.getElementById('close-record-modal');
        if (closeRecordBtn) {
            closeRecordBtn.click();
        } else {
            recordModal.classList.remove('show');
            recordModal.style.display = 'none';
        }
        if (window.EitaaController) window.EitaaController.hideBack();
        return true;
    }

    // ۳. بررسی مودال بروزرسانی
    const updateModal = document.getElementById('updateModal');
    if (isModalCurrentlyOpen(updateModal)) {
        if (typeof window.deferUpdate === 'function') {
            window.deferUpdate();
        } else {
            updateModal.classList.remove('active');
        }
        return true;
    }

    return false;
}

function setupExitAppBackButtonHandler() {
    const eitaaApp = window.EitaaController ? window.EitaaController.getApp() : null;
    const syncMainHeaderButton = () => {
        const anyOpen = [
            document.getElementById('daily-reward-modal'),
            document.getElementById('install-modal'),
            document.getElementById('shop-modal'),
            document.getElementById('record-modal'),
            document.getElementById('settings-modal'),
            document.getElementById('updateModal')
        ].some(m => m && (m.classList.contains('show') || m.classList.contains('active') || m.style.display === 'flex'));
        if (anyOpen) {
            window.EitaaController.showBack();
        } else {
            window.EitaaController.hideBack();
        }
    };

    if (eitaaApp) {
        syncMainHeaderButton();
        window.addEventListener('pageshow', syncMainHeaderButton);
    }

    window.onEitaaBackButton = function() {
        if (closeOpenModalsOnBack()) {
            window.EitaaController.hideBack();
            return;
        }
        window.EitaaController.hideBack();
    };

    const exitApplication = () => {
        if (eitaaApp) {
            window.EitaaController.closeApp();
        } else if (typeof Capacitor !== 'undefined' && Capacitor.Plugins && Capacitor.Plugins.App) {
            Capacitor.Plugins.App.exitApp();
        } else {
            window.close();
            if (!window.closed) {
                console.log("Browser restriction on closing tab.");
            }
        }
    };

    if (typeof Capacitor !== 'undefined' && Capacitor.Plugins && Capacitor.Plugins.App) {
        Capacitor.Plugins.App.addListener('backButton', () => {
            if (closeOpenModalsOnBack()) return;
            exitApplication();
        });
    }

    window.addEventListener('popstate', (event) => {
        if (closeOpenModalsOnBack()) {
            history.pushState(null, '', window.location.href);
            return;
        }
        exitApplication();
    });

    if (typeof Capacitor === 'undefined' || !Capacitor.isNativePlatform?.()) {
        history.pushState(null, '', window.location.href);
    }
}

// ====================== سیستم به‌روزرسانی هوشمند (متصل به گیت‌هاب) ======================
window.checkForAppUpdate = async function () {
    if (!window.Capacitor || !window.Capacitor.isNativePlatform()) return;

    const lastDeferred = parseInt(localStorage.getItem('update_deferred_until') || '0');
    if (Date.now() < lastDeferred) return;

    const CURRENT_VERSION_CODE = 3; 

    try {
        const cacheBuster = new Date().getTime();
        const response = await fetch(`https://shmpocox6.github.io/holvajeh-updates/version.json?t=${cacheBuster}`);
        
        if (!response.ok) return;
        const data = await response.json();

        if (data.latest_version_code > CURRENT_VERSION_CODE) {
            showUpdateModal(data.changelog);
        }
    } catch (err) {
        console.warn("ارتباط با سرور گیت‌هاب برقرار نشد.");
    }
};

function showUpdateModal(dynamicChangelog) {
    const modal = document.getElementById('updateModal');
    const changelogEl = document.getElementById('updateChangelog');

    if (changelogEl && dynamicChangelog) {
        changelogEl.innerHTML = dynamicChangelog;
    }

    modal.classList.add('active');
    // استفاده از SoundManager تنظیم‌شده در صفحه
    if (typeof SoundManager !== 'undefined') {
        SoundManager.play('paper_whoosh', 0.5);
    }
}

window.performMyketUpdate = async function () {
    const updateModal = document.getElementById('updateModal');
    const confirmBtn = updateModal.querySelector('.update-btn-confirm');
    const originalBtnText = confirmBtn.innerHTML;
    
    confirmBtn.disabled = true;
    confirmBtn.innerHTML = typeof I18n !== "undefined" ? I18n.t("main.checkingUpdate") : `در حال بررسی...`;

    let isOnline = true; 
    if (typeof OnlineManager !== 'undefined' && OnlineManager.checkConnection) {
        isOnline = await OnlineManager.checkConnection();
    }

    confirmBtn.disabled = false;
    confirmBtn.innerHTML = originalBtnText;

    if (!isOnline) {
        if (typeof window.showAppModal === 'function') {
            window.showAppModal({
                title: typeof I18n !== 'undefined' ? I18n.t('main.noInternetTitle') : 'بدون اینترنت',
                message: typeof I18n !== 'undefined' ? I18n.t('main.noInternetMsg') : 'برای دریافت به‌روزرسانی نیاز به اتصال اینترنت دارید.',
                icon: 'offline.webp',
                danger: true
            });
        }
        return;
    }

    updateModal.classList.remove('active');
    const packageName = "com.shmousavi.holvajeh";
    const url = `myket://check-update?id=${packageName}`;

    try {
        await window.Capacitor.Plugins.Browser.open({ url: url });
    } catch (err) {
        window.open(url, '_system');
    }
};

window.deferUpdate = function () {
    const twoDaysLater = Date.now() + (2 * 24 * 60 * 60 * 1000);
    localStorage.setItem('update_deferred_until', twoDaysLater.toString());
    
    document.getElementById('updateModal').classList.remove('active');
    if (typeof SoundManager !== 'undefined') {
        SoundManager.play('paper_whoosh', 0.3);
    }
};