// ==========================================
// RATING & MYKET MODULE (Holvajeh Smooth Edition)
// ==========================================
const RatingManager = {
    selectedRating: 0,
    packageName: "com.shmousavi.holvajeh", 

    init() {
        if (document.getElementById('ratingModal')) return;
        this.injectModal();
        this.bindEvents();
    },

    injectModal() {
        const modalHTML = `
        <div id="ratingModal">
            <div class="custom-modal-box">
                <div style="margin-bottom: 12px;">
                    <img id="ratingAnimalImg" src="assets/icons/rate-0.webp" alt="Rate" onerror="this.src='assets/logo.webp'">
                </div>
                <h3 class="modal-title" style="color: #6F3514; font-size: 1.4rem; margin-bottom: 5px;">${typeof I18n !== 'undefined' ? I18n.t('rating.title') : 'هُل‌واژه رو دوست داشتی؟'}</h3>
                <p id="ratingDescText" style="color: #f5f5f5; margin-bottom: 20px; font-size: 0.95rem; text-shadow: 1px 1px 2px rgba(0,0,0,0.8);">
                    ${typeof I18n !== 'undefined' ? I18n.t('rating.subtitle') : 'نظرت به ما انرژی میده تا بازی رو بهتر کنیم!'}
                </p>
                <div class="rating-stars" style="display: flex; justify-content: center; gap: 8px; margin-bottom: 25px; direction: ltr; touch-action: none;">
                    <i class="fas fa-star rating-star" data-val="1"></i>
                    <i class="fas fa-star rating-star" data-val="2"></i>
                    <i class="fas fa-star rating-star" data-val="3"></i>
                    <i class="fas fa-star rating-star" data-val="4"></i>
                    <i class="fas fa-star rating-star" data-val="5"></i>
                </div>
                <div class="rating-actions" style="flex-direction: column; gap: 10px; align-items: center;">
                    <div id="shareRatingWrapper" style="display: none; width: 100%; justify-content: center;">
                        <button type="button" id="shareRatingBtn" style="width: 100%; max-width: 240px; padding: 11px 16px; border-radius: 12px; border: 2px solid #ffd54f; background: linear-gradient(135deg, #00b4ff 0%, #0077cc 100%); color: #fff; font-family: inherit; font-size: 0.98rem; font-weight: bold; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 4px 12px rgba(0, 145, 234, 0.35);">
                            <i class="fas fa-share-alt"></i>
                            <span id="shareRatingText">${(typeof I18n !== 'undefined' && I18n.getLanguage() === 'en') ? 'Invite Friends in Eitaa' : 'دعوت از دوستان در ایتا'}</span>
                        </button>
                    </div>
                    <div style="display: flex; gap: 10px; width: 100%; justify-content: center;">
                        <div class="rating-btn-wrapper" id="submitRatingWrapper" style="display: none;">
                            <div class="rating-btn-content" id="submitRatingBtn">
                                <span id="submitRatingText">${typeof I18n !== 'undefined' ? I18n.t('rating.submit') : 'ثبت نظر'}</span>
                            </div>
                        </div>
                        <div class="rating-btn-wrapper">
                            <div class="rating-btn-content rating-btn-cancel" id="closeRatingBtn">${typeof I18n !== 'undefined' ? I18n.t('rating.later') : 'بعداً'}</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>`;
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    },

    updateRating(val) {
        if (val === this.selectedRating) return; 
        
        this.selectedRating = val;
        if (typeof SoundManager !== 'undefined') SoundManager.play('click', 0.8);

        const modal = document.getElementById('ratingModal');
        const submitWrapper = document.getElementById('submitRatingWrapper');
        const submitBtn = document.getElementById('submitRatingBtn');
        const animalImg = document.getElementById('ratingAnimalImg');
        const descText = document.getElementById('ratingDescText');
        const submitText = document.getElementById('submitRatingText');

        // ۱. رنگ‌آمیزی ستاره‌ها
        modal.querySelectorAll('.rating-star').forEach(s => {
            s.classList.toggle('active', parseInt(s.getAttribute('data-val')) <= this.selectedRating);
        });

        // ۲. مرئی کردن دکمه ثبت نظر
        submitWrapper.style.display = 'flex';

        // ۳. تغییر عکس حیوان (کاملاً ثابت و بدون کلاس انیمیشن)
        animalImg.src = `assets/icons/rate-${this.selectedRating}.webp`;

        // ۴. منطق مدیریت پویای عکس پس‌زمینه و استایل متن دکمه ثبت نظر بر اساس ستاره‌ها
        let bgAsset = "assets/tile-bg.webp";
        let fontColor = "#3e2723";
        let shadowStyle = "none";

        if (this.selectedRating === 2 || this.selectedRating === 3) {
            bgAsset = "assets/red-tile-bg.webp";
            fontColor = "rgb(79, 12, 0)";
        } else if (this.selectedRating === 4 || this.selectedRating === 5) {
            bgAsset = "assets/tile-correct-bg.webp";
            fontColor = "#103306"; // هماهنگ با رنگ برد ردیف سبز
            shadowStyle = "-1px -1px 2px rgba(0, 0, 0, 0.5), 1px 1px 1px rgba(255, 255, 255, 0.4)";
        }

        // اعمال بک‌گراند و ویژگی‌های ظاهری به لایه محتوای دکمه
        submitBtn.style.background = `url('${bgAsset}') center/cover no-repeat`;
        submitBtn.style.color = fontColor;
        submitBtn.style.textShadow = shadowStyle;

        // ۵. تنظیم جهت ارسال اطلاعات (مایکت یا پشتیبانی) + دکمه دعوت دوستان برای ۴ و ۵ ستاره
        const shareWrapper = document.getElementById('shareRatingWrapper');
        const shareBtn = document.getElementById('shareRatingBtn');
        if (this.selectedRating <= 3) {
            if (shareWrapper) shareWrapper.style.display = 'none';
            descText.innerText = typeof I18n !== "undefined" ? I18n.t("rating.lowRatingDesc") : "مشکلی پیش اومده؟ بهمون بگو تا برطرفش کنیم!";
            submitText.innerText = typeof I18n !== "undefined" ? I18n.t("rating.supportBtn") : "پشتیبانی";
            submitBtn.onclick = () => this.sendSupportEmail();
        } else {
            if (shareWrapper) shareWrapper.style.display = 'flex';
            if (shareBtn) shareBtn.onclick = () => this.shareWithFriends();
            descText.innerText = typeof I18n !== "undefined" ? I18n.t("rating.highRatingDesc") : "هُل واژه هم تو رو دوست داره! 😊";
            submitText.innerText = typeof I18n !== "undefined" ? I18n.t("rating.rateBtn") : "ثبت امتیاز";
            submitBtn.onclick = () => this.openMyket();
        }
    },

    bindEvents() {
        const modal = document.getElementById('ratingModal');
        const closeBtn = document.getElementById('closeRatingBtn');
        const submitBtn = document.getElementById('submitRatingBtn');
        const starsContainer = modal.querySelector('.rating-stars');

        modal.addEventListener('click', (e) => {
            if (e.target === modal) e.stopPropagation(); 
        });

        closeBtn.addEventListener('click', () => {
            if (typeof SoundManager !== 'undefined') SoundManager.play('click', 0.6);
            this.close();
        });

        modal.querySelectorAll('.rating-star').forEach(star => {
            star.addEventListener('click', (e) => {
                const val = parseInt(e.target.getAttribute('data-val'));
                this.updateRating(val);
            });
        });

        starsContainer.addEventListener('touchmove', (e) => {
            e.preventDefault(); 
            const touch = e.touches[0];
            const elem = document.elementFromPoint(touch.clientX, touch.clientY);
            
            if (elem && elem.classList.contains('rating-star')) {
                const val = parseInt(elem.getAttribute('data-val'));
                this.updateRating(val);
            }
        }, { passive: false });
    },

    open() {
        if (localStorage.getItem('hasRatedGame') === 'true') return;
        this.init(); 
        
        const modal = document.getElementById('ratingModal');
        if (modal) {
            setTimeout(() => {
                modal.classList.add('active');
                if (typeof SoundManager !== 'undefined') SoundManager.play('paper_whoosh', 0.6);
            }, 10);
        }
    },

    close() {
        const modal = document.getElementById('ratingModal');
        if (modal) {
            modal.classList.remove('active');
            if (typeof SoundManager !== 'undefined') SoundManager.play('paper_whoosh', 0.4);
        }
    },


    shareWithFriends() {
        if (typeof SoundManager !== 'undefined') SoundManager.play('click', 0.7);
        const appLink = 'https://eitaa.com/store_app/app?startapp=app_706&btn=مرکز.برنامک.های.ایتا';
        const isEn = typeof I18n !== 'undefined' && I18n.getLanguage() === 'en';
        const shareText = isEn
            ? 'Play Holvajeh word puzzle inside Eitaa!'
            : 'بیا بازی جذاب هُل‌واژه رو داخل ایتا بازی کنیم! 🧩✨';
        const eitaaApp = window.parent?.Eitaa?.WebApp || window.Eitaa?.WebApp || null;

        if (navigator.share) {
            navigator.share({
                title: isEn ? 'Holvajeh' : 'هُل‌واژه',
                text: shareText,
                url: appLink
            }).catch(() => {});
            return;
        }

        const eitaaShareUrl = `https://eitaa.com/share/url?url=${encodeURIComponent(appLink)}&text=${encodeURIComponent(shareText)}`;
        if (eitaaApp && eitaaApp.openLink) {
            eitaaApp.openLink(eitaaShareUrl, { try_browser: false });
        } else {
            window.open(eitaaShareUrl, '_blank');
        }
    },

    openMyket() {
        localStorage.setItem('hasRatedGame', 'true');
        this.close();

        const url = `myket://comment?id=${this.packageName}`;
        if (window.Capacitor && window.Capacitor.isNativePlatform()) {
            window.open(url, '_system');
        } else {
            const ratingUrl = `https://myket.ir/app/${this.packageName}`;
            const eitaaApp = window.parent?.Eitaa?.WebApp || window.Eitaa?.WebApp || null;
            if (eitaaApp && eitaaApp.openLink) {
                eitaaApp.openLink(ratingUrl, { try_browser: true });
            } else {
                window.open(ratingUrl, '_blank');
            }
        }
    },

    sendSupportEmail() {
        localStorage.setItem('hasRatedGame', 'true');
        this.close();
        const subj = encodeURIComponent(typeof I18n !== "undefined" ? I18n.t("rating.emailSubject") : "انتقاد و پیشنهاد برای بازی هل واژه");
        window.location.href = `mailto:seyyed.hossein.mousavi110@gmail.com?subject=${subj}`;
    }
};

window.openRatingModal = () => RatingManager.open();