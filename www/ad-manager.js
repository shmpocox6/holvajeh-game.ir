// ==========================================
// OFFLINE AD MANAGER (CROSS-PROMOTION)
// ==========================================
var AdManager = {

    // لیست تبلیغات آفلاین برای نمایش چرخشی (نوبتی)
    ads: [
        {
            id: 'heyvooni',
            image: 'assets/promo-ad.webp',
            packageName: 'com.shmousavi.heyvooni',
            url: 'https://myket.ir/app/com.shmousavi.heyvooni'
        },
        {
            id: 'twentyquestion',
            image: 'assets/promo-ad2.webp',
            packageName: 'com.shmousavi.twentyquestion',
            url: 'https://myket.ir/app/com.shmousavi.twentyquestion'
        }
    ],

    // گرفتن تعداد مراحلی که تا الان بازی شده
    getPlayedCount() {
        return parseInt(localStorage.getItem('played_levels_count') || '0', 10);
    },
    
    // تنظیم تعداد مراحل بازی شده
    setPlayedCount(count) {
        localStorage.setItem('played_levels_count', count);
    },

    // دریافت ایندکس نوبت فعلی تبلیغ در چرخش
    getNextAdIndex() {
        const savedIndex = parseInt(localStorage.getItem('promo_ad_rotation_index') || '0', 10);
        return (isNaN(savedIndex) ? 0 : savedIndex) % this.ads.length;
    },

    // ذخیره ایندکس نوبت بعدی تبلیغ
    setNextAdIndex(index) {
        localStorage.setItem('promo_ad_rotation_index', (index % this.ads.length).toString());
    },

    // بررسی نصب بودن یک بازی روی گوشی بر اساس پکیج‌نیم
    async isAppInstalled(packageName) {
        if (window.Capacitor && window.Capacitor.isNativePlatform() && window.Capacitor.Plugins && window.Capacitor.Plugins.AppLauncher) {
            try {
                const { AppLauncher } = window.Capacitor.Plugins;
                const canOpen = await AppLauncher.canOpenUrl({ url: packageName });
                return Boolean(canOpen && canOpen.value);
            } catch (err) {
                console.error(`خطا در بررسی نصب (${packageName}):`, err);
            }
        }
        return false;
    },

    // --- نمایش تبلیغ آفلاین اختصاصی ---
    showOfflineAd(actionCallback, adItem) {
        // اگر تبلیغ مشخصی پاس داده نشده بود، از نوبت فعلی چرخش استفاده کن
        if (!adItem) {
            const currentIndex = this.getNextAdIndex();
            adItem = this.ads[currentIndex];
            this.setNextAdIndex(currentIndex + 1);
        }

        window.isWatchingAd = true;

        // ساخت کانتینر اصلی تبلیغ
        const adContainer = document.createElement('div');
        adContainer.id = 'offline-ad-overlay';
        adContainer.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
            background-color: #000; z-index: 999999;
            display: flex; flex-direction: column; justify-content: center; align-items: center;
        `;

        // تصویر پس‌زمینه فول اسکرین تبلیغ
        const img = document.createElement('img');
        img.src = adItem.image;
        img.style.cssText = `
            width: 100%; 
            height: 100%; 
            object-fit: cover; 
            object-position: center center;
            position: absolute; 
            top: 0; 
            left: 0;
        `;
        
        // دکمه بستن (ضربدر طوسی با آیکون ضربدر سفید ضخیم)
        const closeBtn = document.createElement('div');
        closeBtn.innerHTML = '&#10006;';
        closeBtn.style.cssText = `
            position: absolute; top: 48px; right: 20px;
            width: 44px; height: 44px; background-color: rgba(255, 0, 0, 0.85); border-radius: 50%;
            display: flex; justify-content: center; align-items: center;
            color: white; font-size: 26px; font-weight: 900; cursor: pointer; z-index: 10;
            box-shadow: 0 2px 5px rgba(0,0,0,0.4);
        `;

        // استایل انیمیشن دکمه نصب (تزریق به صفحه)
        if (!document.getElementById('ad-pulse-style')) {
            const style = document.createElement('style');
            style.id = 'ad-pulse-style';
            style.innerHTML = `
                @keyframes adBtnPulse {
                    0% { transform: translateX(-50%) scale(1); }
                    50% { transform: translateX(-50%) scale(1.15); }
                    100% { transform: translateX(-50%) scale(1); }
                }
            `;
            document.head.appendChild(style);
        }

        // دکمه نصب بازی (سبز، با انیمیشن ضربان)
        const installBtn = document.createElement('button');
        installBtn.innerText = typeof I18n !== 'undefined' ? I18n.t('ads.installGame') : 'نصب بازی';
        installBtn.style.cssText = `
            position: absolute; bottom: 50px; left: 50%; transform: translateX(-50%);
            background-color: #4CAF50; color: white; border: 2px solid white; border-radius: 12px;
            padding: 12px 40px; font-size: 24px; font-weight: bold; cursor: pointer;
            z-index: 2; animation: adBtnPulse 1.2s infinite ease-in-out;
            box-shadow: 0 6px 15px rgba(0,0,0,0.5); text-shadow: 1px 1px 3px rgba(0,0,0,0.4);
            font-family: 'Vazirmatn', sans-serif;
        `;

        adContainer.appendChild(img);
        adContainer.appendChild(closeBtn);
        adContainer.appendChild(installBtn);
        document.body.appendChild(adContainer);

        let isClosed = false;

        // تابع بستن تبلیغ و ادامه فرآیند بازی
        const closeAd = () => {
            if (isClosed) return;
            isClosed = true;
            window.isWatchingAd = false;
            adContainer.remove();
            window.removeEventListener('popstate', onPopState);
            if (typeof actionCallback === 'function') actionCallback(true); 
        };

        // هندل کردن دکمه Back فیزیکی گوشی بدون اختلال در دکمه ضربدر
        const onPopState = () => { closeAd(); };
        window.addEventListener('popstate', onPopState);

        // بستن مستقیم و فوری تبلیغ با کلیک روی دکمه ضربدر قرمز
        closeBtn.onclick = (e) => {
            if (e) e.stopPropagation();
            if (typeof SoundManager !== 'undefined') SoundManager.play('click', 0.6);
            closeAd();
        };

        // تابع مشترک برای رفتن به صفحه نصب بازی مربوط به همین تبلیغ
        const openInstallPage = async () => {
            if (typeof SoundManager !== 'undefined') SoundManager.play('click', 0.8);
            const externalUrl = adItem.url || `https://myket.ir/app/${adItem.packageName}`;
            const eitaaApp = window.parent?.Eitaa?.WebApp || window.Eitaa?.WebApp || null;

            if (eitaaApp && eitaaApp.openLink) {
                eitaaApp.openLink(externalUrl, { try_browser: true });
            } else if (window.Capacitor && window.Capacitor.isNativePlatform()) {
                try {
                    const { Browser } = window.Capacitor.Plugins;
                    if (Browser) {
                        await Browser.open({ url: externalUrl });
                    } else {
                        window.open(externalUrl, '_system');
                    }
                } catch (err) {
                    window.open(externalUrl, '_system');
                }
            } else {
                window.open(externalUrl, '_blank');
            }
        };

        // کلیک روی دکمه نصب
        installBtn.onclick = openInstallPage;

        // کلیک روی تصویر
        img.style.cursor = 'pointer';
        img.onclick = openInstallPage;
    },

    // --- تابع بررسی و اجرای تبلیغ چرخشی به ازای هر 7 مرحله (همراه با بررسی نصب بودن) ---
    async triggerAdIfNeeded(actionCallback) { 
        let count = this.getPlayedCount();
        count++; // یک مرحله به بازی‌های کاربر اضافه شد
        this.setPlayedCount(count);

        // بررسی رسیدن نوبت نمایش تبلیغ
        if (count % 5 === 0) {
            const startIndex = this.getNextAdIndex();
            let selectedAd = null;

            // بررسی نوبتی تبلیغ‌ها: از نوبت فعلی شروع می‌کند و اولین بازی‌ای که نصب نیست را انتخاب می‌کند
            for (let i = 0; i < this.ads.length; i++) {
                const candidateIndex = (startIndex + i) % this.ads.length;
                const candidateAd = this.ads[candidateIndex];
                const isInstalled = await this.isAppInstalled(candidateAd.packageName);

                if (!isInstalled) {
                    selectedAd = candidateAd;
                    // نوبت دفعه بعد را روی بازی بعدی تنظیم می‌کنیم تا گردش حفظ شود
                    this.setNextAdIndex(candidateIndex + 1);
                    break;
                }
            }

            // اگر هر دو بازی روی گوشی نصب بودند، تبلیغ را نشان نده و بازی را ادامه بده
            if (!selectedAd) {
                console.log("تمام بازی‌های تبلیغاتی روی گوشی نصب هستند. عبور از تبلیغ...");
                if (typeof actionCallback === 'function') actionCallback(true);
            } else {
                // نمایش تبلیغ بازیِ نصب‌نشده که نوبتش رسیده است
                this.showOfflineAd(actionCallback, selectedAd);
            }

        } else {
            // اگر نوبت تبلیغ نیست، مستقیماً ادامه بده
            if (typeof actionCallback === 'function') actionCallback(true);
        }
    } 
};

// قرار دادن منیجر در شیء window برای دسترسی در تمام صفحات بازی
if (typeof window !== 'undefined') window.AdManager = AdManager;