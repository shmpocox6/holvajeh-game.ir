// --- سیستم مدیریت صدا مرکزی (Shared Sound Manager) ---
const SoundManager = {
    ctx: null,
    buffers: {},
    activeSources: {},
    enabled: localStorage.getItem('soundEnabled') !== 'false',
    
    // لیست صداهای این بازی
// لیست صداهای این بازی
    sounds: {
        'move': 'assets/sounds/move.ogg',
        'correct': 'assets/sounds/correct.ogg',
        'win': 'assets/sounds/win.ogg',
        'lose': 'assets/sounds/lose.ogg',         // صدای باخت
        'extract': 'assets/sounds/extract.ogg',   // صدای کنده شدن مهره
        'error': 'assets/sounds/error.ogg',       // صدای ارور (نبود سکه)
        'click': 'assets/sounds/click.ogg',        // صدای کلیک ساده دکمه‌ها
        'swap-move': 'assets/sounds/swap-move.ogg',       // صدای جابجایی دو مهره
        'select': 'assets/sounds/select.ogg',             // انتخاب مهره برای جابجایی
        'holding-click': 'assets/sounds/holding-click.ogg', // کلیک روی هولدینگ آریا
        'place': 'assets/sounds/place.ogg',               // قرار دادن مهره در خانه خالی
        'hint-pulse': 'assets/sounds/hint-pulse.ogg',      // پالس تک‌تک مهره‌ها در راهنما
        'claim': 'assets/sounds/claim.ogg', // <--- صدای جدید دریافت سکه
        'level_unlock': 'assets/sounds/level_unlock.ogg',
        'board_unlock': 'assets/sounds/board_unlock.ogg',
        'coin_drop': 'assets/sounds/coin_drop.ogg',
        'coin_back': 'assets/sounds/coin_back.ogg'


    },    init() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
            this.unlockAudio(); // برای سازگاری با موبایل
            this.loadAll();     // شروع دانلود همه صداها
        } catch (e) {
            console.warn('Web Audio API not supported', e);
        }
    },

    async loadAll() {
        if (!this.ctx) return;
        const promises = Object.entries(this.sounds).map(async ([key, url]) => {
            if (this.buffers[key]) return; // قبلا لود شده
            try {
                const res = await fetch(url);
                const arrayBuffer = await res.arrayBuffer();
                this.buffers[key] = await this.ctx.decodeAudioData(arrayBuffer);
            } catch (e) {
                console.error(`Failed to load sound: ${key} at ${url}`, e);
            }
        });
        await Promise.all(promises);
    },

    play(name, vol = 1, pitchVar = 0) {
        if (!this.enabled || !this.buffers[name] || !this.ctx) return;
        if (this.ctx.state === 'suspended') this.ctx.resume();

        const src = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();

        src.buffer = this.buffers[name];
        gain.gain.value = vol;

        if (pitchVar > 0) {
            src.playbackRate.value = 1 + (Math.random() * pitchVar - (pitchVar / 2));
        }

        src.connect(gain).connect(this.ctx.destination);
        src.start(0);
        this.activeSources[name] = src;

        src.onended = () => {
            if (this.activeSources[name] === src) {
                delete this.activeSources[name];
            }
        };
    },
    
    stopSFX(name) {
        if (this.activeSources[name]) {
            try {
                this.activeSources[name].stop();
            } catch (e) {
                console.warn("Error stopping sound:", name, e);
            }
            delete this.activeSources[name];
        }
    },

    toggle(state) {
        this.enabled = state;
        localStorage.setItem('soundEnabled', state);
        if (!state) {
            Object.keys(this.activeSources).forEach(key => this.stopSFX(key));
        }
    },

    unlockAudio() {
        const unlock = () => {
            if (this.ctx && this.ctx.state === 'suspended') {
                this.ctx.resume();
            }
            document.removeEventListener('touchstart', unlock);
            document.removeEventListener('click', unlock);
        };
        document.addEventListener('touchstart', unlock, { once: true });
        document.addEventListener('click', unlock, { once: true });
    }
};
