// --- راه‌اندازی مینی‌اپ ایتا و دکمه فول‌اسکرین ---
document.addEventListener('DOMContentLoaded', () => {
    const restoreBtn = document.getElementById('restoreFullscreenBtn');

    if (window.Eitaa && window.Eitaa.WebApp) {
        const eitaa = window.Eitaa.WebApp;
        eitaa.ready();
        eitaa.expand();
        if (eitaa.disableVerticalSwipes) {
            eitaa.disableVerticalSwipes();
        }
        if (eitaa.requestFullscreen) {
            eitaa.requestFullscreen();
        }
        eitaa.onEvent('fullscreenChanged', function () {
            if (restoreBtn) {
                restoreBtn.style.display = this.isFullscreen ? 'none' : 'block';
            }
        });
        if (eitaa.BackButton) {
            eitaa.BackButton.hide();
            eitaa.BackButton.onClick(function () {
                const frame = document.getElementById('gameFrame');
                if (frame && frame.contentWindow) {
                    if (typeof frame.contentWindow.onEitaaBackButton === 'function') {
                        frame.contentWindow.onEitaaBackButton();
                    } else {
                        frame.contentWindow.history.back();
                    }
                }
            });
        }
    }

    if (restoreBtn) {
        document.addEventListener('fullscreenchange', () => {
            restoreBtn.style.display = document.fullscreenElement ? 'none' : 'block';
        });

        restoreBtn.addEventListener('click', () => {
            if (window.Eitaa && window.Eitaa.WebApp && window.Eitaa.WebApp.requestFullscreen) {
                window.Eitaa.WebApp.requestFullscreen();
            } else {
                const elem = document.documentElement;
                if (elem.requestFullscreen) elem.requestFullscreen();
                else if (elem.webkitRequestFullscreen) elem.webkitRequestFullscreen();
                else if (elem.msRequestFullscreen) elem.msRequestFullscreen();
            }
        });
    }
});

document.addEventListener("DOMContentLoaded", () => {
    const tiles = Array.from(document.querySelectorAll('.tile'));
    const container = document.getElementById('splash-tiles-container');
    const logo = document.getElementById('splash-logo');
    const loadingBar = document.getElementById('loading-bar');
    const sliderTile = document.querySelector('.loading-slider-tile');

    // Apply localized logo & splash tiles
    if (typeof I18n !== 'undefined') {
        if (logo) {
            logo.onerror = function() { this.onerror = null; this.src = 'assets/logo.webp'; };
            logo.src = I18n.getLogoSrc();
        }
        const splashLetters = I18n.getSplashTiles();
        tiles.forEach((t, i) => {
            const span = t.querySelector('span');
            if (span && splashLetters[i] !== undefined) {
                span.textContent = splashLetters[i];
            }
        });
    }

    // ۱. آماده‌سازی مهره‌ها (ورود از راست در RTL و از چپ در LTR)
    const isRtl = document.documentElement.dir !== 'ltr';
    const positions = tiles.map(t => t.offsetLeft);
    tiles.forEach((t, i) => {
        t.style.zIndex = 10 - i;
        t.style.transition = 'none';
        const offscreen = isRtl ? window.innerWidth : -window.innerWidth;
        t.style.transform = `translate3d(${positions[0] - positions[i] + offscreen}px, 0, 0)`;
    });

    void container.offsetWidth;
    tiles.forEach(t => t.style.transition = 'transform 400ms cubic-bezier(0.25, 1, 0.5, 1)');

    // ۲. توزیع مهره‌ها (تکمیل کلمه هـ ل و ا ژ ه)
    let currentStep = 0;
    function dealNextTile() {
        if (currentStep >= tiles.length) {
            setTimeout(triggerSuccessAndLogo, 250);
            return;
        }
        tiles.forEach((t, i) => {
            if (i === currentStep) t.style.transform = 'translate3d(0, 0, 0)';
            else if (i > currentStep) t.style.transform = `translate3d(${positions[currentStep] - positions[i]}px, 0, 0)`;
        });
        if (typeof SoundManager !== 'undefined') SoundManager.play('click', 0.2);
        currentStep++;
        setTimeout(dealNextTile, currentStep === 1 ? 400 : 150);
    }

    // ۳. انیمیشن موفقیت و نمایش لوگو
    function triggerSuccessAndLogo() {
        if (typeof SoundManager !== 'undefined') SoundManager.play('win', 0.6);
        tiles.forEach(t => t.classList.add('correct', 'newly-correct'));
        
        setTimeout(() => {
            logo.classList.add('reveal');
            // شروع عملیات واقعی بارگذاری در پس‌زمینه
            initGameResources();
        }, 500);
    }

    // ۴. منطق لودینگ فیزیکی (شبیه‌ساز مراحل بارگذاری)
    async function initGameResources() {
        const tasks = [
            { name: "Sound Engine", delay: 500 },
            { name: "Security Check", delay: 600 },
            { name: "Database Sync", delay: 800 },
            { name: "Assets Prep", delay: 400 },
            { name: "Ready", delay: 200 }
        ];

        for (let i = 0; i < tasks.length; i++) {
            await new Promise(resolve => setTimeout(resolve, tasks[i].delay));
            // جابجایی مهره لودینگ به خانه بعدی
            sliderTile.style.transform = `translateX(${i * 30}px)`;
        }

// اتمام بارگذاری و انتقال
// اتمام بارگذاری و انتقال
        setTimeout(() => {
            if (container) {
                container.style.transition = 'opacity 0.4s ease';
                container.style.opacity = '0';
            }
            if (loadingBar) {
                loadingBar.style.transition = 'opacity 0.4s ease';
                loadingBar.style.opacity = '0';
            }
            if (logo) {
                logo.style.position = 'relative';
                logo.style.zIndex = '1000000';
            }

            setTimeout(() => {
                sessionStorage.setItem('seamless_splash', 'true');

                const isInEitaa = window.Eitaa && window.Eitaa.WebApp && window.Eitaa.WebApp.platform !== 'unknown';
                try {
                    if (isInEitaa && window.Eitaa.WebApp.requestFullscreen) {
                        window.Eitaa.WebApp.requestFullscreen();
                    }
                } catch (err) {
                    console.warn('Fullscreen request error:', err);
                }

                document.body.classList.remove('fade-in');
                document.body.classList.add('fade-out');

                setTimeout(() => {
                    const splashScreen = document.querySelector('.splash-container') || document.body.firstElementChild;
                    if (splashScreen && splashScreen.id !== 'gameFrame') {
                        splashScreen.style.display = 'none';
                    }

                    const gameFrame = document.createElement('iframe');
                    gameFrame.id = 'gameFrame';
                    gameFrame.src = 'main.html';
                    gameFrame.setAttribute('allow', 'autoplay');
                    Object.assign(gameFrame.style, {
                        position: 'fixed',
                        top: '0',
                        left: '0',
                        width: '100%',
                        height: '100%',
                        border: 'none',
                        zIndex: '1000',
                        backgroundColor: '#000000'
                    });
                    document.body.appendChild(gameFrame);

                    setTimeout(() => {
                        document.body.classList.remove('fade-out');
                        document.body.classList.add('fade-in');
                    }, 50);
                }, 150);
            }, 400);
        }, 300);
    }

    setTimeout(dealNextTile, 300);
});