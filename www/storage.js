const STORAGE_KEY = 'word_puzzle_data';

function getActiveStorageLang() {
    if (typeof window !== 'undefined' && window.I18n && typeof window.I18n.getLanguage === 'function') {
        return window.I18n.getLanguage() || 'fa';
    }
    return localStorage.getItem('app_language') || 'fa';
}

function getRawStorageData() {
    const rawStr = localStorage.getItem(STORAGE_KEY);
    if (!rawStr) {
        const initRaw = {
            coins: 100,
            currentLevel: 1,
            levels: {},
            langProgress: {}
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initRaw));
        return initRaw;
    }
    const parsed = JSON.parse(rawStr);
    if (!parsed.levels) parsed.levels = {};
    if (typeof parsed.currentLevel !== 'number') parsed.currentLevel = 1;
    if (typeof parsed.coins !== 'number') parsed.coins = 100;
    if (!parsed.langProgress) parsed.langProgress = {};
    return parsed;
}

// 1. دریافت اطلاعات بازیکن (جداگانه برای هر زبان مثل فارسی و انگلیسی)
function getPlayerData() {
    const lang = getActiveStorageLang();
    const raw = getRawStorageData();

    if (lang === 'fa') {
        return {
            coins: raw.coins,
            currentLevel: raw.currentLevel,
            levels: raw.levels
        };
    }

    if (!raw.langProgress[lang]) {
        raw.langProgress[lang] = {
            currentLevel: 1,
            levels: {}
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(raw));
    }

    return {
        coins: raw.coins,
        currentLevel: raw.langProgress[lang].currentLevel || 1,
        levels: raw.langProgress[lang].levels || {}
    };
}

// 2. ذخیره اطلاعات بازیکن
function savePlayerData(data) {
    const lang = getActiveStorageLang();
    const raw = getRawStorageData();

    if (typeof data.coins === 'number') {
        raw.coins = data.coins;
    }

    if (lang === 'fa') {
        raw.currentLevel = data.currentLevel || 1;
        raw.levels = data.levels || {};
    } else {
        raw.langProgress[lang] = {
            currentLevel: data.currentLevel || 1,
            levels: data.levels || {}
        };
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(raw));
}

// 3. بروزرسانی سکه‌ها (مقدار می‌تواند مثبت یا منفی باشد)
function updateCoins(amount) {
    const data = getPlayerData();
    data.coins += amount;
    if (data.coins < 0) data.coins = 0;
    savePlayerData(data);
    return data.coins;
}

// 4. ثبت پایان یک مرحله (ذخیره ستاره‌ها و باز کردن مرحله بعد)
function completeLevel(levelNumber, stars, time, moves, gridSize) {
    const data = getPlayerData();

    if (!data.levels[levelNumber]) {
        data.levels[levelNumber] = {
            stars: stars,
            completed: true,
            time: time,
            moves: moves,
            gridSize: gridSize
        };
    } else {
        const levelData = data.levels[levelNumber];
        if (stars > levelData.stars) levelData.stars = stars;
        if (time < (levelData.time || Infinity)) levelData.time = time;
        if (moves < (levelData.moves || Infinity)) levelData.moves = moves;
        levelData.gridSize = gridSize;
    }

    if (levelNumber >= data.currentLevel) {
        data.currentLevel = levelNumber + 1;
    }

    savePlayerData(data);
}

// ==========================================
// --- سیستم مدیریت نشست فعال (Save/Resume) ---
// ==========================================
function getSessionKeyPrefix() {
    const lang = getActiveStorageLang();
    return lang === 'fa' ? '' : `_${lang}`;
}

function saveActiveSession(levelIndex, boardState, moves, timeElapsed, extractedTileLetter, foundBonusWords, swapPrice, extractPrice) {
    const playerData = getPlayerData();
    const suffix = getSessionKeyPrefix();
    const isMainLevel = (levelIndex + 1 === playerData.currentLevel);
    const key = (isMainLevel ? 'word_puzzle_active_session_main' : 'word_puzzle_active_session_replay') + suffix;

    const session = {
        levelIndex: levelIndex,
        boardState: boardState,
        moves: moves,
        timeElapsed: timeElapsed,
        extractedTileLetter: extractedTileLetter,
        foundBonusWords: foundBonusWords,
        currentSwapPrice: swapPrice,
        currentExtractPrice: extractPrice
    };
    localStorage.setItem(key, JSON.stringify(session));
}

function getActiveSession(levelIndex) {
    const playerData = getPlayerData();
    const suffix = getSessionKeyPrefix();
    const isMainLevel = (levelIndex + 1 === playerData.currentLevel);
    const key = (isMainLevel ? 'word_puzzle_active_session_main' : 'word_puzzle_active_session_replay') + suffix;

    const session = localStorage.getItem(key);
    if (session) {
        const parsedSession = JSON.parse(session);
        if (parsedSession.levelIndex === levelIndex) {
            return parsedSession;
        }
    }
    return null;
}

function clearActiveSession(levelIndex) {
    const playerData = getPlayerData();
    const suffix = getSessionKeyPrefix();
    const isMainLevel = (levelIndex + 1 === playerData.currentLevel);
    const key = (isMainLevel ? 'word_puzzle_active_session_main' : 'word_puzzle_active_session_replay') + suffix;

    localStorage.removeItem(key);

    ['word_puzzle_active_session_main' + suffix, 'word_puzzle_active_session_replay' + suffix].forEach(k => {
        const s = localStorage.getItem(k);
        if (s) {
            const parsedSession = JSON.parse(s);
            if (parsedSession.levelIndex === levelIndex) {
                localStorage.removeItem(k);
            }
        }
    });
}

// ==========================================
// --- سیستم مدیریت نشست بازی آزاد (Record Game) ---
// ==========================================
function saveRecordSession(size, boardState, moves, timeElapsed, extractedTileLetter, foundBonusWords, swapPrice, extractPrice, targetWords, missionProgress, strictColoring) {
    const suffix = getSessionKeyPrefix();
    const session = {
        boardState: boardState,
        moves: moves,
        timeElapsed: timeElapsed,
        extractedTileLetter: extractedTileLetter,
        foundBonusWords: foundBonusWords,
        currentSwapPrice: swapPrice,
        currentExtractPrice: extractPrice,
        targetWords: targetWords,
        missionProgress: missionProgress,
        strictColoring: strictColoring
    };
    localStorage.setItem(`word_puzzle_record_session_${size}${suffix}`, JSON.stringify(session));
}

function getRecordSession(size) {
    const suffix = getSessionKeyPrefix();
    const session = localStorage.getItem(`word_puzzle_record_session_${size}${suffix}`);
    return session ? JSON.parse(session) : null;
}

function clearRecordSession(size) {
    const suffix = getSessionKeyPrefix();
    localStorage.removeItem(`word_puzzle_record_session_${size}${suffix}`);
}
