// Database Configuration (loaded dynamically from active I18n locale)
const _t = (key, params) => (typeof I18n !== 'undefined' ? I18n.t(key, params) : key);
const WORD_DB = (typeof I18n !== 'undefined') ? JSON.parse(JSON.stringify(I18n.getWordDb())) : {};

const categoryNames = new Proxy({}, {
    get(_, prop) {
        return typeof I18n !== 'undefined' ? I18n.getCategoryName(String(prop)) : String(prop);
    }
});
// ==========================================
// --- سیستم هوشمند پاکسازی و اصلاح دیتابیس ---
// ==========================================
(function sanitizeAndRebuildDB() {
    for (let category in WORD_DB) {
        let allCleanWords = new Set(); // استفاده از Set برای حذف خودکار کلمات تکراری
        
        // ۱. جمع‌آوری تمام کلماتِ دسته و پاکسازی آن‌ها
        for (let lengthKey in WORD_DB[category]) {
            WORD_DB[category][lengthKey].forEach(word => {
                // حذف اسپیس (\s)، نیم‌فاصله (\u200C) و فاصله‌های صفر (\u200B)
                let cleanWord = word.replace(/[\s\u200C\u200B]/g, '');
                if (cleanWord.length > 0) {
                    allCleanWords.add(cleanWord);
                }
            });
        }
        
        // ۲. تخریب ساختار قدیمی و ساخت مجدد بر اساس طول واقعی کلمات
        WORD_DB[category] = {};
        allCleanWords.forEach(word => {
            let actualLength = word.length;
            
            // اگر آرایه‌ای برای این طول وجود ندارد، آن را بساز
            if (!WORD_DB[category][actualLength]) {
                WORD_DB[category][actualLength] = [];
            }
            
            // کلمه را در جایگاه درست و قطعی خودش قرار بده
            WORD_DB[category][actualLength].push(word);
        });
    }
})();

// DOM Elements
const boardElement = document.getElementById('board');
const messageElement = document.getElementById('message');
const titleElement = document.getElementById('level-title');
const movesCountElement = document.getElementById('moves-count');
const resetBtn = document.getElementById('reset-btn');
const nextLevelBtn = document.getElementById('next-level-btn');

let levelGenerated = false;
const exitBtn = document.getElementById('exit-btn');
const modalMapBtn = document.getElementById('modal-map-btn');
const winModal = document.getElementById('win-modal');
const loseModal = document.getElementById('lose-modal');
const modalWinMoves = document.getElementById('modal-win-moves');
const modalWinTime = document.getElementById('modal-win-time');
const modalNextBtn = document.getElementById('modal-next-btn');
const modalRetryBtn = document.getElementById('modal-retry-btn');
const loseReasonText = document.getElementById('lose-reason-text');

const limitsContainer = document.getElementById('limits-container');
const timerDisplay = document.getElementById('timer-display');
const timeRemainingElement = document.getElementById('time-remaining');
const moveLimitDisplay = document.getElementById('move-limit-display');
const movesRemainingElement = document.getElementById('moves-remaining');
const timeElapsedElement = document.getElementById('time-elapsed');

const extractBtn = document.getElementById('extract-btn');
const holdingAreaContainer = document.getElementById('holding-area-container');
const holdingArea = document.getElementById('holding-area');
const swapBtn = document.getElementById("swap-btn");

// Game Constants
// GAME STATE & CONSTANTS
let currentSwapPrice = 50;
let currentExtractPrice = 100;
let currentRevealPrice = 40;
let isFreeSwapActive = false;
let lastSwapPaidPrice = 50;

(function injectFreeGoldSwapStyles() {
    if (typeof document !== 'undefined' && !document.getElementById('free-gold-swap-style')) {
        const style = document.createElement('style');
        style.id = 'free-gold-swap-style';
        style.textContent = `
            #swap-btn.free-gold-swap {
                filter: sepia(1) saturate(4) hue-rotate(8deg) brightness(1.18) drop-shadow(0px 6px 4px rgba(0, 0, 0, 0.55)) drop-shadow(0px 0px 12px rgba(255, 215, 0, 0.9)) !important;
                animation: goldSwapPulse 1.5s infinite ease-in-out;
            }
            #swap-btn.free-gold-swap:active {
                transform: scale(0.9) !important;
                animation: none;
            }
            @keyframes goldSwapPulse {
                0%, 100% { transform: scale(1); }
                50% { transform: scale(1.08); }
            }
            .helper-price-tag.free-gold-tag {
                background: linear-gradient(145deg, #ffe066, #ffb300) !important;
                color: #3e1f00 !important;
                border: 1px solid #fff3b0 !important;
                box-shadow: 0 0 10px rgba(255, 215, 0, 0.8), inset 0 1px 2px rgba(255, 255, 255, 0.8) !important;
                font-weight: 900 !important;
            }
        `;
        document.head.appendChild(style);
    }
})();

function updateSwapButtonUI() {
    if (!swapBtn) return;
    const swapPriceTag = swapBtn.nextElementSibling;

    if (isFreeSwapActive) {
        if (!swapMode) {
            swapBtn.classList.add('free-gold-swap');
        } else {
            swapBtn.classList.remove('free-gold-swap');
        }
        if (swapPriceTag) {
            if (!swapPriceTag.classList.contains('free-gold-tag')) {
                swapPriceTag.classList.add('free-gold-tag', 'anim-update');
                setTimeout(() => swapPriceTag.classList.remove('anim-update'), 600);
            }
            swapPriceTag.innerHTML = _t('game.freeTag');
        }
    } else {
        swapBtn.classList.remove('free-gold-swap');
        if (swapPriceTag) {
            swapPriceTag.classList.remove('free-gold-tag');
            swapPriceTag.innerHTML = `${currentSwapPrice} <img src="assets/icons/coin.webp" class="ui-icon-inline" alt="سکه">`;
        }
    }
}

function updateFreeSwapState() {
    let shouldBeFree = false;

    // فعال در هر دو حالت عادی و strictColoring (به‌جز پازل تصویری) زمانی که مهره‌ای بیرون از جدول نباشد
    if (currentScenario !== "picture_puzzle" && extractedTileLetter === null) {
        const solvedCount = correctRows.filter(Boolean).length;
        if (solvedCount === gridSize - 1) {
            const unsolvedRow = correctRows.indexOf(false);
            // فقط اگر تنها ردیف ناقص، ردیف اول (0) یا ردیف آخر (gridSize - 1) باشد
            if (unsolvedRow === 0 || unsolvedRow === gridSize - 1) {
                const rowStart = unsolvedRow * gridSize;
                const rowCells = boardState.slice(rowStart, rowStart + gridSize);
                const rowWord = rowCells.filter(cell => cell !== "").join('');

                let remainingWord = null;
                if (strictColoring) {
                    remainingWord = targetWords[unsolvedRow];
                } else {
                    const remainingTargets = [...targetWords];
                    for (let r = 0; r < gridSize; r++) {
                        if (r === unsolvedRow) continue;
                        const rStart = r * gridSize;
                        const rWord = boardState.slice(rStart, rStart + gridSize).filter(cell => cell !== "").join('');
                        const idx = remainingTargets.indexOf(rWord);
                        if (idx !== -1) {
                            remainingTargets.splice(idx, 1);
                        }
                    }
                    remainingWord = remainingTargets[0];
                }

                const minWordLength = Math.min(...targetWords.map(w => w.length));

                // فقط اگر کلمه باقی‌مانده کوچک‌ترین کلمه مرحله (دارای خانه خالی) باشد و ترتیب حروفش به هم ریخته باشد
                if (
                    remainingWord &&
                    remainingWord.length === minWordLength &&
                    rowWord.length === remainingWord.length &&
                    rowWord !== remainingWord
                ) {
                    shouldBeFree = true;
                }
            }
        }
    }

    isFreeSwapActive = shouldBeFree;
    updateSwapButtonUI();
}
let lastRevealedHintWord = null;
const revealBtn = document.getElementById("reveal-btn"); // فرض بر این است که دکمه‌ای با این آیدی در HTML دارید
let foundBonusWords = [];
const categoryIcons = new Proxy({}, {
    get(_, prop) {
        if (typeof I18n !== 'undefined') return I18n.getCategoryIcon(String(prop));
        return `<img src="assets/icons/${String(prop)}.webp" style="width:24px; height:24px; object-fit:contain; vertical-align:middle;" alt="${String(prop)}">`;
    }
});

// State Variables
const interactionState = {
    isActive: false,
    isDragging: false,
    startX: 0,
    startY: 0,
    startTime: 0,
    startIndex: -1,
    threshold: 10, 
};

let missionProgress = {};
let boardState = [];
let targetWords = [];
let correctRows = [];
let moves = 0;
let previousCorrectRows = [];
let timeElapsed = 0;
let elapsedTimerInterval = null;
let isGameWon = false;
let gridSize = 3;
let isAnimating = false;
let bufferedMoveIndex = null;
let strictColoring = false;
let currentScenario = "specific_words";
let timeLimit = null;
let moveLimit = null;
let timeRemaining = 0;
let timerInterval = null;

let swapMode = false;
let firstSwapIndex = null;
let extractMode = false;
let placingMode = false;
let extractedTileLetter = null;

let toastTimeout = null; 
let hideTimeout = null;  

// Initialization
SoundManager.init(); 
initGame();

function triggerRecordStateSave() {
    if (isGameWon) return;
    if (correctRows.length === gridSize && correctRows.every(isCorrect => isCorrect === true) && extractedTileLetter === null) {
        return;
    }
    if (typeof saveRecordSession === 'function') {
        saveRecordSession(
            gridSize,
            boardState,
            moves,
            timeElapsed,
            extractedTileLetter,
            foundBonusWords,
            currentSwapPrice,
            currentExtractPrice,
            targetWords,
            missionProgress,
            strictColoring
        );
    }
}

// Core Logic
function initGame() {
    lastRevealedHintWord = null;
    if (typeof resetExtractionState === 'function') {
        resetExtractionState(true);
    }
    extractedTileLetter = null; 
    isFreeSwapActive = false;
    lastSwapPaidPrice = 50;
    initCoinDisplay();
    isGameWon = false;

    // پیدا کردن سایز جدول از URL
    const urlParams = new URLSearchParams(window.location.search);
    gridSize = parseInt(urlParams.get('size')) || 3;

    // بررسی باز بودن این ابعاد برای زبان فعال
    const unlockMap = { 3: 9, 4: 25, 5: 50, 6: 56 };
    const reqLevel = unlockMap[gridSize] || 9;
    const activePlayerData = typeof getPlayerData === 'function' ? getPlayerData() : { currentLevel: 1 };
    if ((activePlayerData.currentLevel || 1) <= reqLevel) {
        const eitaaApp = window.parent?.Eitaa?.WebApp || window.Eitaa?.WebApp || null;
        if (eitaaApp && eitaaApp.BackButton) eitaaApp.BackButton.hide();
        window.navigateTo('main.html');
        return;
    }

    // --- منطق بازیابی نشست بازی آزاد ---
    let activeSession = typeof getRecordSession === 'function' ? getRecordSession(gridSize) : null;
    if (activeSession && Array.isArray(activeSession.targetWords) && activeSession.targetWords.length > 0 && typeof I18n !== 'undefined') {
        const sampleWord = activeSession.targetWords[0] || '';
        const hasPersianChars = /[\u0600-\u06FF]/.test(sampleWord);
        const expectRtlPersian = I18n.getLanguage() === 'fa';
        if (hasPersianChars !== expectRtlPersian) {
            if (typeof clearRecordSession === 'function') clearRecordSession(gridSize);
            activeSession = null;
        }
    }

    // اگر نشست ذخیره‌شده از قبل در حالت برنده (تکمیل‌شده) مانده باشد، آن را پاک کن تا مرحله جدید ساخته شود
    if (activeSession && Array.isArray(activeSession.boardState) && Array.isArray(activeSession.targetWords)) {
        const isSessionAlreadyWon = (() => {
            if (activeSession.extractedTileLetter !== null && activeSession.extractedTileLetter !== undefined) return false;
            for (let i = 0; i < gridSize; i++) {
                const rowStart = i * gridSize;
                const rowCells = activeSession.boardState.slice(rowStart, rowStart + gridSize);
                const rowWord = rowCells.filter(cell => cell !== "").join('');
                let wordChars = [];
                let hasGap = false;
                for (let j = 0; j < rowCells.length; j++) {
                    if (rowCells[j] !== "") {
                        if (wordChars.length > 0 && rowCells[j - 1] === "") {
                            hasGap = true;
                            break;
                        }
                        wordChars.push(rowCells[j]);
                    }
                }
                if (hasGap || wordChars.join('') !== rowWord || rowWord === "") return false;
                const rowMatched = activeSession.strictColoring
                    ? rowWord === activeSession.targetWords[i]
                    : activeSession.targetWords.includes(rowWord);
                if (!rowMatched) return false;
            }
            return true;
        })();

        if (isSessionAlreadyWon) {
            if (typeof clearRecordSession === 'function') clearRecordSession(gridSize);
            activeSession = null;
        }
    }

if (activeSession) {
        // لود کردن دیتای ذخیره شده
        boardState = activeSession.boardState;
        moves = activeSession.moves;
        timeElapsed = activeSession.timeElapsed || 0;
        extractedTileLetter = activeSession.extractedTileLetter || null;
        foundBonusWords = activeSession.foundBonusWords || [];
        currentSwapPrice = activeSession.currentSwapPrice ?? 50;
        currentExtractPrice = activeSession.currentExtractPrice ?? 100;
        targetWords = activeSession.targetWords;
        missionProgress = activeSession.missionProgress;
        strictColoring = activeSession.strictColoring;

        // +++ این خط اضافه شد +++
        // به بازی می‌فهمانیم که کلمات این مرحله قبلاً ساخته شده‌اند
        levelGenerated = true; 

        if (strictColoring) {
            boardElement.classList.add('strict-mode-active');
        } else {
            boardElement.classList.remove('strict-mode-active');
        }
        renderMissionUI(strictColoring);
    } else {
        // ساخت مرحله کاملاً جدید یا ریست کردن مرحله فعلی
        if (typeof clearRecordSession === 'function') clearRecordSession(gridSize);
        
        // +++ این شرط اضافه شد +++
        if (!levelGenerated) {
            generateDynamicLevel(); // فقط بار اول که صفحه لود می‌شود کلمات جدید بساز
            levelGenerated = true;
        } else {
            // در حالت ریست، فقط شمارنده‌های UI را صفر کن تا کاربر روی همان کلمات قبلی تلاش کند
            for (let category in missionProgress) {
                missionProgress[category].found = 0;
            }
            renderMissionUI(strictColoring);
        }
        
        boardState = generateSolvableBoard(targetWords, gridSize); // بر زدن مجدد با همان کلمات
        moves = 0;
        timeElapsed = 0;
        extractedTileLetter = null;
        foundBonusWords = [];
        currentSwapPrice = 50;      
        currentExtractPrice = 100;  
    }

    // آپدیت ظاهر دکمه‌های کمکی
    const swapPriceTag = swapBtn.nextElementSibling;
    if (swapPriceTag) swapPriceTag.innerHTML = `${currentSwapPrice} <img src="assets/icons/coin.webp" class="ui-icon-inline" alt="سکه">`;
    const extractPriceTag = extractBtn.nextElementSibling;
    if (extractPriceTag) extractPriceTag.innerHTML = `${currentExtractPrice} <img src="assets/icons/coin.webp" class="ui-icon-inline" alt="سکه">`;

    if (extractedTileLetter !== null) {
        holdingAreaContainer.style.visibility = "visible";
        holdingAreaContainer.style.opacity = "1";
        holdingArea.style.border = "none";
        holdingArea.innerHTML = `<div class="tile" style="margin: 0; position: relative; width: 100%; height: 100%;"><span>${extractedTileLetter}</span></div>`;
    }

    if (elapsedTimerInterval) clearInterval(elapsedTimerInterval);
    if (timeElapsedElement) {
        let minutes = Math.floor(timeElapsed / 60);
        let seconds = timeElapsed % 60;
        timeElapsedElement.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }

    elapsedTimerInterval = setInterval(() => {
        timeElapsed++;
        if (timeElapsedElement) {
            let minutes = Math.floor(timeElapsed / 60);
            let seconds = timeElapsed % 60;
            timeElapsedElement.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        }
        triggerRecordStateSave(); // ذخیره هر ثانیه
    }, 1000);

    if (!timeLimit && !moveLimit) {
        limitsContainer.style.display = 'none';
        boardElement.classList.add('no-limits');
    } else {
        limitsContainer.style.display = 'flex';
        boardElement.classList.remove('no-limits');
    }

    if (timeLimit) {
        timeRemaining = Math.max(0, timeLimit - timeElapsed);
        timerDisplay.style.display = 'inline';
        timeRemainingElement.textContent = timeRemaining;
        if (timeRemaining <= 0) {
            gameOver(_t("game.timeUp"));
        } else {
            startTimer();
        }
    } else {
        timerDisplay.style.display = 'none';
        stopTimer();
    }

    if (moveLimit) {
        moveLimitDisplay.style.display = 'inline';
        movesRemainingElement.textContent = moveLimit - moves;
    } else {
        moveLimitDisplay.style.display = 'none';
    }

    correctRows = new Array(gridSize).fill(false);
    updateMoves();
    resetBtn.style.display = 'inline-block';
    nextLevelBtn.style.display = 'none';
    setupBoard();
    renderBoard(true);
}

// ==========================================
// --- سیستم هوشمند انتخاب کلمه (Smart Word Picker) ---
// ==========================================
function getSmartWord(requiredLength, usedInCurrentLevel) {
    // ۱. خواندن حافظه بلندمدت بازی از مرورگر
    const historyKey = 'holvajeh_word_history_' + (typeof I18n !== 'undefined' ? I18n.getLanguage() : 'fa');
    let history = JSON.parse(localStorage.getItem(historyKey)) || [];

    // ۲. ساخت استخر کلمات: تمام کلمات با طول مورد نظر را از همه دسته‌ها جمع می‌کنیم
    let pool = [];
    for (let category in WORD_DB) {
        if (WORD_DB[category][requiredLength]) {
            WORD_DB[category][requiredLength].forEach(word => {
                pool.push({ word: word, category: category });
            });
        }
    }

    // ۳. فیلتر کردن: کلماتی که در این مرحله یا در تاریخچه اخیر آمده‌اند را حذف می‌کنیم
    let freshPool = pool.filter(item => 
        !usedInCurrentLevel.includes(item.word) && 
        !history.includes(item.word)
    );

    // ۴. اگر استخر کلماتِ تازه خالی شد (یعنی همه کلمات این طول را حداقل یکبار بازی کرده)
    if (freshPool.length === 0) {
        // تاریخچه را فقط برای کلمات همین سایز پاک می‌کنیم تا دوباره قابل استفاده شوند
        history = history.filter(hWord => !pool.some(p => p.word === hWord));
        // دوباره استخر را پر می‌کنیم (فقط کلمات همین مرحله را خط می‌زنیم)
        freshPool = pool.filter(item => !usedInCurrentLevel.includes(item.word));
        
        // بک‌آپ امنیتی: اگر دیتابیس برای این طول کمتر از خانه‌های جدول کلمه داشت
        if (freshPool.length === 0) freshPool = pool; 
    }

    // ۵. انتخاب رندوم از استخرِ فیلتر شده (اینجا وزن‌دهی به صورت خودکار اعمال می‌شود!)
    let selectedIndex = Math.floor(Math.random() * freshPool.length);
    let selection = freshPool[selectedIndex];

    // ۶. آپدیت حافظه بلندمدت
    history.push(selection.word);
    // برای جلوگیری از سنگین شدن حافظه، فقط ۱۰۰ کلمه آخر را نگه می‌داریم
    if (history.length > 100) history.shift();
    localStorage.setItem(historyKey, JSON.stringify(history));

    return selection;
}
function generateDynamicLevel() {
    let lastStrict = localStorage.getItem('lastStrictColoring');
    if (lastStrict === 'true') {
        strictColoring = false;
    } else {
        strictColoring = true;
    }
    localStorage.setItem('lastStrictColoring', strictColoring.toString());

    currentScenario = "specific_words";
    targetWords = [];
    missionProgress = {};
    let usedWords = []; // لیست کلمات استفاده شده در همین دست
    
    for (let i = 0; i < gridSize; i++) {
        // محاسبه طول کلمه‌ای که برای این ردیف نیاز داریم
        const requiredLength = (i === gridSize - 1) ? gridSize - 1 : gridSize;
        
        // درخواست یک کلمه از سیستم هوشمند
        let selection = getSmartWord(requiredLength, usedWords);
        
        usedWords.push(selection.word);

        // ثبت در ماموریت‌ها (Missions)
        if (!missionProgress[selection.category]) {
            missionProgress[selection.category] = { total: 0, found: 0, words: [] };
        }
        missionProgress[selection.category].total += 1;
        missionProgress[selection.category].words.push(selection.word);

        targetWords.push(selection.word);
    }

    // تنظیم استایل‌های جدول بر اساس سختی
    if (strictColoring) {
        boardElement.classList.add('strict-mode-active');
    } else {
        boardElement.classList.remove('strict-mode-active');
    }
    renderMissionUI(strictColoring);
}

// Helper State Handlers
function resetAllHelperModes() {
    resetSwapState(true);
    resetExtractionState(true);
}

function resetSwapState(deactivate = true) {
    if (firstSwapIndex !== null && boardElement.children[firstSwapIndex]) {
        boardElement.children[firstSwapIndex].classList.remove('selected-swap');
    }
    document.querySelectorAll('.tile').forEach(tile => {
        tile.classList.remove('swap-ready', 'selected-swap');
    });
    firstSwapIndex = null;
    if (deactivate) {
        swapMode = false;
        swapBtn.classList.remove('active');
        swapBtn.style.backgroundImage = "";
    }
}

function resetExtractionState(deactivate = true) {
    if (deactivate) {
        extractMode = false;
        extractBtn.style.backgroundImage = "";
    }
    placingMode = false;
    extractedTileLetter = null;

    // === رفع مشکل اصلی: پاک کردن jiggle-mode از همه تایل‌ها ===
    const tiles = boardElement.querySelectorAll('.tile.jiggle-mode');
    tiles.forEach(tile => {
        tile.classList.remove('jiggle-mode');
    });

    if (holdingAreaContainer) {
        holdingAreaContainer.style.visibility = "hidden";
        holdingAreaContainer.style.opacity = "0";
        holdingArea.innerHTML = "";
        holdingArea.style.border = "none";
    }
}

// Board Setup
function setupBoard() {
    boardElement.style.gridTemplateColumns = `repeat(${gridSize}, 1fr)`;
    boardElement.style.gridTemplateRows = `repeat(${gridSize}, 1fr)`;   
}

// Score Evaluation
function evaluateBoardScore(board, words, size, isStrictColoring) {
    let score = 0;
    let flatTarget = words.join('').split('');

    for (let i = 0; i < board.length; i++) {
        let tile = board[i];
        if (tile === "") continue;

        let targetIndex = flatTarget.indexOf(tile);
        if (targetIndex === -1) continue;

        if (tile === flatTarget[i]) score += 10;

        if (isStrictColoring) {
            let targetRow = Math.floor(targetIndex / size);
            let currentRow = Math.floor(i / size);
            if (targetRow === currentRow) score += 5;
        }

        let adjacentIndices = getValidMoves(i, size);
        for (let adj of adjacentIndices) {
            if (board[adj] === "") continue;
            if (targetIndex < flatTarget.length - 1 && board[adj] === flatTarget[targetIndex + 1]) score += 3;
            if (targetIndex > 0 && board[adj] === flatTarget[targetIndex - 1]) score += 3;
        }
    }
    return score;
}

// Board Generation
// Board Generation
function generateSolvableBoard(words, size) {
    const flatTarget = words.join('');
    const solvedBoard = flatTarget.split('');
    solvedBoard.push(""); 
    
    let bestBoard = [];
    let minColoredTiles = Infinity;
    let bestPenalty = Infinity;

    for (let attempt = 0; attempt < 1000; attempt++) {
        let candidate = [...solvedBoard];
        let emptyIndex = candidate.length - 1;
        
        const shuffleMoves = size * size * 15;
        for (let i = 0; i < shuffleMoves; i++) {
            const validMoves = getValidMoves(emptyIndex, size);
            const move = validMoves[Math.floor(Math.random() * validMoves.length)];
            [candidate[emptyIndex], candidate[move]] = [candidate[move], candidate[emptyIndex]];
            emptyIndex = move;
        }

        let coloredCount = 0;
        for (let i = 0; i < flatTarget.length; i++) {
            if (candidate[i] === flatTarget[i]) {
                coloredCount++;
            }
        }

        if (strictColoring) {
            if (coloredCount < minColoredTiles) {
                minColoredTiles = coloredCount;
                bestBoard = [...candidate];
                if (coloredCount === 0) {
                    break;
                }
            }
        } else {
            let penalty = evaluateBoardDifficulty(candidate, words, size, false);
            if (penalty < bestPenalty) {
                bestPenalty = penalty;
                bestBoard = [...candidate];
            }
        }
    }

    if (strictColoring && minColoredTiles > 0) {
        let candidate = [...solvedBoard];
        let emptyIndex = candidate.length - 1;
        for (let extra = 0; extra < 5000; extra++) {
            const validMoves = getValidMoves(emptyIndex, size);
            const move = validMoves[Math.floor(Math.random() * validMoves.length)];
            [candidate[emptyIndex], candidate[move]] = [candidate[move], candidate[emptyIndex]];
            emptyIndex = move;

            let coloredCount = 0;
            for (let i = 0; i < flatTarget.length; i++) {
                if (candidate[i] === flatTarget[i]) {
                    coloredCount++;
                }
            }
            if (coloredCount === 0) {
                bestBoard = [...candidate];
                break;
            }
        }
    }

    if (bestBoard.length === 0 || bestBoard.join('') === solvedBoard.join('')) {
        let candidate = [...solvedBoard];
        let emptyIndex = candidate.length - 1;
        const validMoves = getValidMoves(emptyIndex, size);
        const move = validMoves[0];
        [candidate[emptyIndex], candidate[move]] = [candidate[move], candidate[emptyIndex]];
        bestBoard = candidate;
    }

    return bestBoard;
}

// Board Difficulty Evaluation
function evaluateBoardDifficulty(boardArray, targetWords, size, isStrict) {
    let penaltyScore = 0;

    for (let i = 0; i < size; i++) {
        const rowStart = i * size;
        const rowLetters = boardArray.slice(rowStart, rowStart + size);
        const rowWord = rowLetters.join('');

        if (isStrict) {
            if (rowWord === targetWords[i]) penaltyScore += 1000;
        } else {
            if (targetWords.includes(rowWord)) penaltyScore += 1000;
        }

        let consecutiveMatches = 0;
        for (let w of targetWords) {
            for (let j = 0; j <= size - 3; j++) {
                const chunk = rowWord.substring(j, j + 3);
                if (chunk.length === 3 && w.includes(chunk)) {
                    consecutiveMatches++;
                }
            }
        }
        penaltyScore += (consecutiveMatches * 50);
        
        for (let j = 0; j < size; j++) {
            const currentTile = boardArray[rowStart + j];
            if (currentTile === "") continue;

            if (isStrict) {
                if (currentTile === targetWords[i][j]) penaltyScore += 15;
            } else {
                for (let w of targetWords) {
                    if (currentTile === w[j]) {
                        penaltyScore += 5;
                        break;
                    }
                }
            }
        }
    }
    return penaltyScore;
}

// Valid Moves Computation
function getValidMoves(emptyIndex, size) {
    const validMoves = [];
    const row = Math.floor(emptyIndex / size);
    const col = emptyIndex % size;
    if (row > 0) validMoves.push(emptyIndex - size);
    if (row < size - 1) validMoves.push(emptyIndex + size);
    if (col > 0) validMoves.push(emptyIndex - 1);
    if (col < size - 1) validMoves.push(emptyIndex + 1);
    return validMoves;
}

// Rendering
function renderBoard(isInit = false) {
    document.querySelectorAll('.tile.jiggle-mode').forEach(t => t.classList.remove('jiggle-mode'));
    boardElement.innerHTML = '';
    checkCorrectRows(isInit);
    
    boardState.forEach((tile, index) => {
        const div = document.createElement('div');
        div.className = 'tile';
        let rowIndex = Math.floor(index / gridSize);

        if (tile === "") {
            div.classList.add('empty');
            if (placingMode) {
                div.style.cursor = "pointer";
                div.style.borderColor = "#4caf50";
                div.style.backgroundColor = "rgba(76, 175, 80, 0.1)";
            }
        } else {
            div.innerHTML = `<span>${tile}</span>`;
            if (extractMode) {
                // اضافه کردن کلاس لرزش به جای استایل‌های خطی قبلی
                div.classList.add('jiggle-mode');
            } else if (swapMode && firstSwapIndex === null) {
                div.style.cursor = "grab";
            }

            if (correctRows[rowIndex]) {
                div.classList.add('correct');
                
                // +++ تغییر مهم: اضافه شدن شرط !isInit +++
                // فقط در صورتی انیمیشن و صدا پخش شود که لود اولیه نباشد
                if (!isInit && !previousCorrectRows[rowIndex]) {
                    div.classList.add('newly-correct');
                    if (typeof SoundManager !== 'undefined') SoundManager.play('correct');
                }
            } else if (strictColoring) {
                const flatTarget = targetWords.join('');
                if (tile === flatTarget[index]) {
                    let colorPattern = rowIndex % 3;
                    if (colorPattern === 0) div.style.backgroundImage = "url('assets/red-tile-bg.webp')",div.style.color = '#4f0c00';
                    else if (colorPattern === 1) div.style.backgroundImage = "url('assets/purple-tile-bg.webp')",div.style.color = '#32005dff';
                    else if (colorPattern === 2) div.style.backgroundImage = "url('assets/blue-tile-bg.webp')",div.style.color = '#000640';
                }
            }
            div.addEventListener('mousedown', (e) => handleInteractionStart(e, index));
            div.addEventListener('touchstart', (e) => handleInteractionStart(e, index), { passive: false });
        }
        div.addEventListener('click', () => handleTileClick(index));
        boardElement.appendChild(div);
    });

    previousCorrectRows = [...correctRows];
    
    document.querySelectorAll('.row-tab').forEach(tab => tab.remove());

    if (strictColoring) {
        boardElement.style.marginRight = "24px"; 
        boardElement.style.paddingRight = ""; 
        
        const gap = 10; 
        const padding = 10; 
        const tabWidth = 24; 
        
        for (let r = 0; r < gridSize; r++) {
            const tab = document.createElement("div");
            tab.classList.add("row-tab");
            
            let colorPattern = r % 3;
            let baseColor, darkColor;
            
            if (colorPattern === 0) {
                baseColor = "#ef4444";
                darkColor = "#b91c1c";
            } else if (colorPattern === 1) {
                baseColor = "#a855f7";
                darkColor = "#7e22ce";
            } else if (colorPattern === 2) {
                baseColor = "#3b82f6";
                darkColor = "#1d4ed8";
            }
            
            tab.style.background = `linear-gradient(145deg, ${baseColor}, ${darkColor})`;
            tab.style.boxShadow = "3px 3px 6px rgba(0,0,0,0.3), inset 1px 1px 2px rgba(255,255,255,0.5)"; 
            tab.style.border = "1px solid rgba(0,0,0,0.2)"; 
            tab.style.borderLeft = "none"; 
            
            tab.style.position = "absolute";
            tab.style.right = `-${tabWidth-1.5}px`; 
            tab.style.width = `${tabWidth}px`;
            
            tab.style.borderTopRightRadius = "12px";
            tab.style.borderBottomRightRadius = "12px";
            tab.style.borderTopLeftRadius = "0"; 
            tab.style.borderBottomLeftRadius = "0";
            
            tab.style.zIndex = "5";
            
            tab.style.height = `calc((100% - ${padding * 2}px - ${(gridSize - 1) * gap}px) / ${gridSize})`;
            tab.style.top = `calc(${padding}px + (${r} * ((100% - ${padding * 2}px - ${(gridSize - 1) * gap}px) / ${gridSize})) + (${r} * ${gap}px))`;
            
            boardElement.appendChild(tab);
        }
    } else {
        boardElement.style.marginRight = ""; 
    }
}

// Interaction Handlers
async function handleTileClick(index) {
    if (isGameWon) return;
    
    if (isAnimating) {
        bufferedMoveIndex = index;
        return;
    }

    if (placingMode && boardState[index] === "") {
        await handleTileClickForPlacing(index);
        return;
    }

    if (extractMode && boardState[index] !== "") {
        await handleTileClickForExtraction(index);
        return;
    }

    if (swapMode) {
        await handleTileClickForSwap(index);
        return;
    }

    if (boardState[index] === "") {
        return;
    }

    const empties = findReachableEmpties(index);
    if (empties.length > 1) {
        showToast(_t("game.ambiguousPath"));
        return;
    }

    if (empties.length === 1) {
        const targetEmptyIndex = empties[0].index;
        const movePath = getMovePath(index, targetEmptyIndex);
        if (movePath.length > 0) {
            animateMove(movePath);
        }
    }
}

function handleInteractionStart(e, index) {
    if (interactionState.isActive || isAnimating || isGameWon || boardState[index] === "") return;
    interactionState.isActive = true;
    interactionState.isDragging = false;
    interactionState.startIndex = index;
    interactionState.startTime = Date.now();
    const T = e.type === 'touchstart';
    interactionState.startX = T ? e.touches[0].clientX : e.clientX;
    interactionState.startY = T ? e.touches[0].clientY : e.clientY;
    if (T) {
        document.addEventListener('touchmove', handleInteractionMove, { passive: false });
        document.addEventListener('touchend', handleInteractionEnd);
        document.addEventListener('touchcancel', handleInteractionEnd);
    } else {
        document.addEventListener('mousemove', handleInteractionMove);
        document.addEventListener('mouseup', handleInteractionEnd);
    }
}

function handleInteractionMove(e) {
    if (!interactionState.isActive) return;
    
    // <--- این خط اضافه شد --->
    // اگر در حالت‌های کمکی هستیم (مثل جابجایی)، کشیدن مهره را کلا مسدود کن!
    if (swapMode || extractMode || placingMode) return;

    e.preventDefault();
    const T = e.type === 'touchmove';
    const currentX = T ? e.touches[0].clientX : e.clientX;
    const currentY = T ? e.touches[0].clientY : e.clientY;
    const distance = Math.hypot(currentX - interactionState.startX, currentY - interactionState.startY);
    if (distance > interactionState.threshold) {
        interactionState.isDragging = true;
    }
}

function handleInteractionEnd(e) {
    if (!interactionState.isActive) return;
    const T = e.type.startsWith('touch');
    if (T) {
        document.removeEventListener('touchmove', handleInteractionMove);
        document.removeEventListener('touchend', handleInteractionEnd);
        document.removeEventListener('touchcancel', handleInteractionEnd);
    } else {
        document.removeEventListener('mousemove', handleInteractionMove);
        document.removeEventListener('mouseup', handleInteractionEnd);
    }

    if (interactionState.isDragging) {
        const endX = T ? e.changedTouches[0].clientX : e.clientX;
        const endY = T ? e.changedTouches[0].clientY : e.clientY;
        const deltaX = endX - interactionState.startX;
        const deltaY = endY - interactionState.startY;
        let direction = Math.abs(deltaX) > Math.abs(deltaY) ? (deltaX > 0 ? 'right' : 'left') : (deltaY > 0 ? 'down' : 'up');
        resolveSwipe(interactionState.startIndex, direction);
    } else {
        handleTileClick(interactionState.startIndex);
    }
    interactionState.isActive = false;
    interactionState.isDragging = false;
    interactionState.startIndex = -1;
}

function resolveSwipe(index, direction) {
    // <--- این خط اضافه شد --->
    // امنیت بیشتر: اگر دستوری به اینجا رسید اما حالت کمکی فعال بود، آن را لغو کن
    if (swapMode || extractMode || placingMode) return;

    if (boardState[index] === "") return;
    const empties = findReachableEmpties(index);
    const row = Math.floor(index / gridSize);
    const col = index % gridSize;
    let targetEmpty = null;

    for (const empty of empties) {
        const emptyRow = Math.floor(empty.index / gridSize);
        const emptyCol = empty.index % gridSize;
        const isRtlBoard = document.documentElement.dir === 'rtl';
        if (direction === 'up' && emptyCol === col && emptyRow < row) targetEmpty = empty.index;
        if (direction === 'down' && emptyCol === col && emptyRow > row) targetEmpty = empty.index;
        if (isRtlBoard) {
            if (direction === 'left' && emptyRow === row && emptyCol > col) targetEmpty = empty.index;
            if (direction === 'right' && emptyRow === row && emptyCol < col) targetEmpty = empty.index;
        } else {
            if (direction === 'left' && emptyRow === row && emptyCol < col) targetEmpty = empty.index;
            if (direction === 'right' && emptyRow === row && emptyCol > col) targetEmpty = empty.index;
        }
        if (targetEmpty !== null) break;
    }
    if (targetEmpty !== null) {
        const movePath = getMovePath(index, targetEmpty);
        if (movePath && movePath.length > 0) animateMove(movePath);
    }
}

function findReachableEmpties(index) {
    const row = Math.floor(index / gridSize), col = index % gridSize;
    let empties = [];
    for (let r = row - 1; r >= 0; r--) if (boardState[r * gridSize + col] === "") { empties.push({ index: r * gridSize + col, direction: 'up' }); break; }
    for (let r = row + 1; r < gridSize; r++) if (boardState[r * gridSize + col] === "") { empties.push({ index: r * gridSize + col, direction: 'down' }); break; }
    for (let c = col - 1; c >= 0; c--) if (boardState[row * gridSize + c] === "") { empties.push({ index: row * gridSize + c, direction: 'left' }); break; }
    for (let c = col + 1; c < gridSize; c++) if (boardState[row * gridSize + c] === "") { empties.push({ index: row * gridSize + c, direction: 'right' }); break; }
    return empties;
}

function getMovePath(fromIndex, emptyIndex) {
    const fromRow = Math.floor(fromIndex / gridSize), fromCol = fromIndex % gridSize;
    const emptyRow = Math.floor(emptyIndex / gridSize), emptyCol = emptyIndex % gridSize;
    const path = [];
    if (fromRow === emptyRow) { 
        const step = (emptyCol > fromCol) ? 1 : -1;
        for (let c = fromCol; c !== emptyCol + step; c += step) path.push(fromRow * gridSize + c);
    } else if (fromCol === emptyCol) { 
        const step = (emptyRow > fromRow) ? 1 : -1;
        for (let r = fromRow; r !== emptyRow + step; r += step) path.push(r * gridSize + fromCol);
    }
    return path;
}

function animateMove(path) {
    if (path.length < 2 || isAnimating) return;
    SoundManager.play('move', 0.8);
    isAnimating = true;
    const tiles = Array.from(boardElement.querySelectorAll('.tile'));
    const clones = [];

    for (let i = 0; i < path.length - 1; i++) {
        const currentIndex = path[i];
        const nextIndex = path[i + 1];
        const currentTile = tiles[currentIndex];
        const nextTile = tiles[nextIndex];

        currentTile.classList.remove('correct', 'newly-correct');
        currentTile.style.visibility = 'hidden';

        const clone = currentTile.cloneNode(true);
        clone.style.visibility = 'visible';
        clone.style.position = 'absolute';
        clone.style.left = `${currentTile.offsetLeft}px`;
        clone.style.top = `${currentTile.offsetTop}px`;
        clone.style.width = `${currentTile.offsetWidth}px`;
        clone.style.height = `${currentTile.offsetHeight}px`;
        clone.style.transition = 'transform 0.07s ease-out';
        
        clone.style.animation = 'none'; 
        clone.style.zIndex = '100';

        boardElement.appendChild(clone);

        const dx = nextTile.offsetLeft - currentTile.offsetLeft;
        const dy = nextTile.offsetTop - currentTile.offsetTop;

        clones.push({ clone, dx, dy });
    }

    const sourceTile = tiles[path[0]];
    sourceTile.textContent = '';
    
    sourceTile.style.backgroundImage = '';
    sourceTile.style.color = '';
    
    sourceTile.classList.remove('correct', 'newly-correct'); 
    sourceTile.classList.add('empty');      
    
    sourceTile.style.visibility = 'visible';

    requestAnimationFrame(() => {
        clones.forEach(item => {
            item.clone.style.transform = `translate(${item.dx}px, ${item.dy}px)`;
        });
    });

    setTimeout(() => {
        for (let i = path.length - 1; i > 0; i--) {
            boardState[path[i]] = boardState[path[i - 1]];
        }
        boardState[path[0]] = "";

        moves++;
        updateMoves();

        renderBoard();

        isAnimating = false;
        checkWinCondition();
        triggerRecordStateSave();

        if (bufferedMoveIndex !== null) {
            let nextIndex = bufferedMoveIndex;
            bufferedMoveIndex = null;
            handleTileClick(nextIndex);
        }

    }, 70);
}

// Logic Validations
// LOGIC VALIDATIONS
function checkCorrectRows(isInit = false) {
    correctRows = new Array(gridSize).fill(false);
    let currentlyFoundWords = []; 
    
    for (let i = 0; i < gridSize; i++) {
        const rowStart = i * gridSize;
        const rowEnd = rowStart + gridSize;
        const rowCells = boardState.slice(rowStart, rowEnd);
        
        const rowWord = rowCells.filter(cell => cell !== "").join('');
        
        let wordChars = [];
        let hasGap = false;
        
        for (let j = 0; j < rowCells.length; j++) {
            if (rowCells[j] !== "") {
                if (wordChars.length > 0 && rowCells[j-1] === "") {
                    hasGap = true;
                    break;
                }
                wordChars.push(rowCells[j]);
            }
        }
        
        const isValidFormation = (!hasGap && wordChars.join('') === rowWord);

        if (isValidFormation && rowWord !== "") {
            if (strictColoring ? rowWord === targetWords[i] : targetWords.includes(rowWord)) {
                correctRows[i] = true;
                currentlyFoundWords.push(rowWord); 
            } else if (!strictColoring && !targetWords.includes(rowWord) && !foundBonusWords.includes(rowWord)) {
                // BONUS VALIDATION CONDITION
                let isBonus = false;
                for (let category in missionProgress) {
                    if (WORD_DB[category] && WORD_DB[category][rowWord.length]) {
                        if (WORD_DB[category][rowWord.length].includes(rowWord)) {
                            isBonus = true;
                            break;
                        }
                    }
                }
                if (isBonus) {
                    foundBonusWords.push(rowWord);
                    if (!isInit) {
                        triggerBonusReward(rowWord);
                    }
                }
            }
        }
    }

    if (typeof missionProgress !== 'undefined' && Object.keys(missionProgress).length > 0) {
        for (const [category, data] of Object.entries(missionProgress)) {
            let foundCount = data.words.filter(w => currentlyFoundWords.includes(w)).length;
            
            const counterElement = document.getElementById(`mission-count-${category}`);
            if (counterElement) {
                if (counterElement.textContent !== `${foundCount}/${data.total}`) {
                    counterElement.textContent = `${foundCount}/${data.total}`;
                    
                    counterElement.classList.remove("anim-update");
                    void counterElement.offsetWidth; 
                    counterElement.classList.add("anim-update");
                }
            }
            
const missionElement = document.getElementById(`mission-${category}`);
            if (missionElement) {
                if (foundCount >= data.total) {
                    missionElement.style.opacity = "0.6";
                } else {
                    missionElement.style.opacity = "1";
                    missionElement.style.filter = "none";
                }
            }
        }
    }

    updateFreeSwapState();
}
function checkWinCondition() {
    if (correctRows.every(isCorrect => isCorrect === true) && extractedTileLetter === null) {
        if (isGameWon) return;

        // بلافاصله وضعیت برد را ثبت و نشست ذخیره‌شده را پاک می‌کنیم تا حالت نهایی مهره‌ها ذخیره نشود
        isGameWon = true;
        if (elapsedTimerInterval) clearInterval(elapsedTimerInterval);
        stopTimer();
        if (typeof clearRecordSession === 'function') clearRecordSession(gridSize);

        setTimeout(() => {
            SoundManager.play('win');
            
            modalWinMoves.textContent = moves;
            modalWinTime.textContent = timeElapsedElement.textContent;
            
            // مدیریت نمایش ابتدایی دکمه‌ها در مودال
            const modalClaimBtn = document.getElementById('modal-claim-btn');
            if (modalClaimBtn) {
                modalClaimBtn.style.display = 'flex';
                modalClaimBtn.style.pointerEvents = 'auto'; // فعال‌سازی مجدد کلیک برای دست بعدی
                modalClaimBtn.dataset.claimed = 'false';
                
                // محاسبه جایزه داینامیک بر اساس سایز جدول
                const rewardAmount = (gridSize - 2) * 20;
                
                // آپدیت کردن متن دکمه با جایزه محاسبه شده
                modalClaimBtn.innerHTML = `<img src="assets/icons/coin.webp" class="ui-icon-inline" alt="سکه"> ${rewardAmount}+`;
            }
            modalNextBtn.style.display = 'none';
            
            // باز کردن مودال پیروزی
            winModal.classList.add('active');
    if (window.showAdlyInSlot) window.showAdlyInSlot('adly-win-slot');
            resetBtn.style.display = 'none';

            if (window.ConfettiSystem) window.ConfettiSystem.start();

        }, 350); 
    }
}

function triggerBonusReward(bonusWord) { 
    let targetBtn, priceTag;

    // ۱. تعیین میزان ضریب قیمت بر اساس طول کلمه پنهان
    // ضریب 0.6 یعنی کاربر 60 درصد مبلغ اصلی را می‌پردازد (معادل 40 درصد تخفیف)
    let priceMultiplier = 0.6; 
    const wordLength = bonusWord.length;

    if (wordLength === gridSize) {
        // کلمات پنهان کامل (هم‌سایز جدول): 40٪ تخفیف
        priceMultiplier = 0.6;
    } else if (wordLength === gridSize - 1) {
        // شمارش تعداد کلمات پنهانی که تا الان با این طول پیدا شده‌اند
        const matchCount = foundBonusWords.filter(w => w.length === gridSize - 1).length;
        
        if (matchCount > 1) {
            // دفعات بعدی (تکراری): فقط 20٪ تخفیف
            priceMultiplier = 0.8; 
        } else {
            // دفعه اول: 40٪ تخفیف
            priceMultiplier = 0.6;
        }
    } else if (wordLength <= gridSize - 2) {
        // کلمات کوتاه (مثلا استخراج شده‌ها): فقط 10٪ تخفیف
        priceMultiplier = 0.9; 
    }

    // ۲. انتخاب تصادفی آیتم با سیستم وزن‌دهی
    const rand = Math.random();

    // ۴۵٪ شانس راهنما | ۴۵٪ شانس جابجایی | ۱۰٪ شانس استخراج
    if (rand < 0.45) { 
        currentRevealPrice = Math.floor(currentRevealPrice * priceMultiplier);
        targetBtn = revealBtn;
        priceTag = revealBtn.nextElementSibling;
    } else if (rand < 0.90) { 
        currentSwapPrice = Math.floor(currentSwapPrice * priceMultiplier);
        targetBtn = swapBtn;
        priceTag = swapBtn.nextElementSibling;
    } else { 
        currentExtractPrice = Math.floor(currentExtractPrice * priceMultiplier);
        targetBtn = extractBtn;
        priceTag = extractBtn.nextElementSibling;
    }

    // ۳. اجرای انیمیشن پرواز سکه به سمت دکمه تخفیف خورده
    const rect = priceTag.getBoundingClientRect();
    const coin = document.createElement('div');
    coin.innerHTML = '<img src="assets/icons/coin.webp" style="width:26px; height:26px; object-fit:contain;" alt="سکه">';
    coin.style.position = 'fixed';
    coin.style.left = (window.innerWidth / 2) + 'px';
    coin.style.top = '20px';
    coin.style.fontSize = '26px';
    coin.style.color = '#ffd54f';
    coin.style.zIndex = '9999';
    coin.style.transition = 'all 0.8s cubic-bezier(0.25, 1, 0.5, 1)';
    document.body.appendChild(coin);

    void coin.offsetWidth;

    coin.style.left = (rect.left + rect.width / 2 - 12) + 'px';
    coin.style.top = (rect.top) + 'px';
    coin.style.transform = 'rotate(360deg)';

    setTimeout(() => {
        coin.remove();
        
        // آپدیت متن قیمت روی دکمه مربوطه در رابط کاربری
        if (targetBtn === revealBtn) {
            priceTag.innerHTML = `${currentRevealPrice} <img src="assets/icons/coin.webp" class="ui-icon-inline" alt="سکه">`;
        } else if (targetBtn === swapBtn) {
            updateSwapButtonUI();
        } else {
            priceTag.innerHTML = `${currentExtractPrice} <img src="assets/icons/coin.webp" class="ui-icon-inline" alt="سکه">`;
        }
        
        priceTag.classList.remove('anim-update');
        void priceTag.offsetWidth;
        priceTag.classList.add('anim-update');
        
        // محاسبه درصد تخفیف (مثلاً ضریب 0.6 می‌شود 40)
        const discountPercent = Math.round((1 - priceMultiplier) * 100);
        
        // تعیین صفت کلمه (کوتاه، تکراری یا معمولی)
        let wordAdjective = "";
        if (wordLength <= gridSize - 2) wordAdjective = _t("game.shortWordAdj");
        // نمایش یک پیام داینامیک و تمیز
        showToast(_t("game.bonusWordFound", { adj: wordAdjective, word: bonusWord, percent: discountPercent }), 4000);
    }, 800);
}

// Game Stats Updates
function updateMoves() {
    movesCountElement.textContent = moves;
    if (moveLimit) {
        const remaining = moveLimit - moves;
        movesRemainingElement.textContent = remaining;
        if (remaining <= 0 && !isGameWon) gameOver("❌ Limit Reached!");
    }
}

function startTimer() {
    stopTimer();
    timerInterval = setInterval(() => {
        timeRemaining--;
        timeRemainingElement.textContent = timeRemaining;
        if (timeRemaining <= 0) {
            stopTimer();
            gameOver("⏳ Time Limit Reached!");
        }
    }, 1000);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function gameOver(message) {
    isGameWon = true; 
    clearInterval(timerInterval);
    clearInterval(elapsedTimerInterval);
    if (typeof clearRecordSession === 'function') clearRecordSession(gridSize);
    if (typeof SoundManager !== 'undefined') SoundManager.play('lose', 0.9); // <--- این خط اضافه شود
    
    loseReasonText.textContent = message;
    loseModal.classList.add('active');
    if (window.showAdlyInSlot) window.showAdlyInSlot('adly-lose-slot');
}

// Helpers

function triggerHint() {
    if (isAnimating || isGameWon) return;

    if (typeof extractedTileLetter !== 'undefined' && extractedTileLetter !== null) {
        showToast(_t("game.placeExtractedEmpty"), 2500);
        return; 
    }

    // ۱. استخراج کلماتی که کاربر در حال حاضر به درستی چیده است
    let currentlyFoundWords = [];
    for (let i = 0; i < gridSize; i++) {
        const rowStart = i * gridSize;
        const rowCells = boardState.slice(rowStart, rowStart + gridSize);
        const rowWord = rowCells.filter(cell => cell !== "").join('');
        
        let wordChars = [];
        let hasGap = false;
        for (let j = 0; j < rowCells.length; j++) {
            if (rowCells[j] !== "") {
                if (wordChars.length > 0 && rowCells[j-1] === "") hasGap = true;
                wordChars.push(rowCells[j]);
            }
        }
        
        if (!hasGap && wordChars.join('') === rowWord && rowWord !== "") {
            if (targetWords.includes(rowWord)) {
                currentlyFoundWords.push(rowWord);
            }
        }
    }

    // ۲. لیست کلمات باقی‌مانده و پیدا نشده
    let availableWords = targetWords.filter(word => !currentlyFoundWords.includes(word));

    if (availableWords.length === 0) {
        showToast(_t("game.allWordsFound"));
        return;
    }

    // ۳. منطق چرخشی انتخاب کلمات برای نمایش
    let wordToReveal = null;

    if (lastRevealedHintWord && availableWords.includes(lastRevealedHintWord)) {
        let currentIndex = availableWords.indexOf(lastRevealedHintWord);
        let nextIndex = (currentIndex + 1) % availableWords.length;
        wordToReveal = availableWords[nextIndex];
    } else {
        wordToReveal = availableWords[0];
    }

    // ۴. منطق جدید: تخصیص، رزرو و توزیع حروف بین تمام کلمات باقی‌مانده
    // الف) ساخت استخر مهره‌های موجود روی تخته
    let tileMap = {};
    for (let i = 0; i < boardState.length; i++) {
        let char = boardState[i];
        if (!char) continue;
        
        if (!tileMap[char]) {
            tileMap[char] = { free: [], locked: [] };
        }
        
        let rowIndex = Math.floor(i / gridSize);
        // تفکیک مهره‌های آزاد از مهره‌های ردیف سبز
        if (correctRows[rowIndex]) {
            tileMap[char].locked.push(i);
        } else {
            tileMap[char].free.push(i);
        }
    }

    let letterIndices = [];
    let canFindAllLetters = true;

    // ب) توزیع مهره‌ها به ترتیب بین کلمات هدف (برای جلوگیری از انتخاب تکراری حروف یکسان)
    for (let word of targetWords) {
        if (currentlyFoundWords.includes(word)) continue; // از کلمات کامل شده رد می‌شویم
        
        let isTargetWord = (word === wordToReveal);
        let tempIndices = [];
        
        for (let char of word) {
            let chosenIdx = null;
            
            // اولویت با مهره‌های آزاد است (متد shift مهره را از لیست برمی‌دارد تا برای کلمه بعدی استفاده نشود)
            if (tileMap[char] && tileMap[char].free.length > 0) {
                chosenIdx = tileMap[char].free.shift(); 
            } 
            // اگر مهره آزاد تمام شده بود، به ناچار از مهره‌های سبز استفاده می‌کنیم
            else if (tileMap[char] && tileMap[char].locked.length > 0) {
                chosenIdx = tileMap[char].locked.shift(); 
            } 
            else {
                if (isTargetWord) canFindAllLetters = false;
            }
            
            if (chosenIdx !== null) {
                tempIndices.push(chosenIdx);
            }
        }
        
        // اگر این همان کلمه‌ای است که نوبتش شده تا پالس بزند، مهره‌های رزرو شده‌اش را ذخیره می‌کنیم
        if (isTargetWord) {
            letterIndices = tempIndices;
            if (letterIndices.length !== wordToReveal.length) {
                canFindAllLetters = false;
            }
        }
    }

    if (!canFindAllLetters) {
        showToast(_t("game.invalidBoard"));
        return;
    }

    // ۵. کسر سکه 
    if (!tryPurchaseHelper(revealBtn, currentRevealPrice)) return;
    currentRevealPrice = 40;
    revealBtn.nextElementSibling.innerHTML = `40 <img src="assets/icons/coin.webp" class="ui-icon-inline" alt="سکه">`;
    triggerRecordStateSave();
    // آپدیت کردن حافظه برای دفعه بعدی که کاربر کلیک کرد
    lastRevealedHintWord = wordToReveal;

    // ۶. اجرای انیمیشن ملایم 
    isAnimating = true; 
    boardElement.style.pointerEvents = 'none';

    letterIndices.forEach((boardIdx, i) => {
        setTimeout(() => {
            let tileEl = boardElement.children[boardIdx];
            if (tileEl && !tileEl.classList.contains('empty')) {
                tileEl.classList.add('clean-pulse-hint');
                if(typeof SoundManager !== 'undefined') SoundManager.play('hint-pulse', 0.7, 0.4);
                
                setTimeout(() => {
                    tileEl.classList.remove('clean-pulse-hint');
                }, 1000); 
            }
            
            if (i === letterIndices.length - 1) {
                setTimeout(() => {
                    isAnimating = false;
                    boardElement.style.pointerEvents = 'auto';
                }, 1000); 
            }
        }, i * 750); 
    });
}
function createCoinParticles(x, y) {
    for (let i = 0; i < 4; i++) {
        const coin = document.createElement('div');
        coin.innerHTML = '<img src="assets/icons/coin.webp" style="width:22px; height:22px; object-fit:contain; vertical-align:middle;" alt="سکه">';        coin.className = 'flying-coin';
        coin.style.color = '#ffd54f'; 
        
        const offsetX = (Math.random() - 0.5) * 50;
        coin.style.left = (x + offsetX) + 'px';
        coin.style.top = y + 'px';
        coin.style.animationDelay = (Math.random() * 0.1) + 's';
        
        document.body.appendChild(coin);
        setTimeout(() => coin.remove(), 1000);
    }
}

// --- انیمیشن معکوس سکه‌ها (ریختن از هوا به سمت دکمه) ---
function createRefundCoinParticles(x, y) {
    for (let i = 0; i < 5; i++) {
        const coin = document.createElement('div');
        coin.innerHTML = '<img src="assets/icons/coin.webp" style="width:22px; height:22px; object-fit:contain; vertical-align:middle;" alt="سکه">';
        coin.style.position = 'fixed';
        coin.style.fontSize = '1.4rem';
        coin.style.color = '#FFD700';
        coin.style.textShadow = '0px 2px 4px rgba(0,0,0,0.8)';
        coin.style.zIndex = '9999';
        coin.style.pointerEvents = 'none';

        // نقطه شروع: کمی بالاتر از دکمه و با پراکندگی
        const startX = x + (Math.random() - 0.5) * 60;
        const startY = y - 50 - (Math.random() * 40);

        coin.style.left = startX + 'px';
        coin.style.top = startY + 'px';
        coin.style.opacity = '0';
        coin.style.transform = 'scale(0.3)';
        // تنظیم ترانزیشن برای شتاب گرفتن به سمت پایین (مثل سقوط)
        coin.style.transition = 'all 0.4s cubic-bezier(0.5, 0, 0.8, 0.2)'; 

        document.body.appendChild(coin);

        // رفرش DOM برای اعمال انیمیشن
        void coin.offsetWidth; 

        // حرکت به سمت مختصات دقیق خود دکمه
        coin.style.top = y + 'px';
        coin.style.left = x + 'px';
        coin.style.opacity = '1';
        coin.style.transform = 'scale(1)';

        // محو و حذف کردن سکه پس از برخورد به دکمه
        setTimeout(() => {
            coin.style.transition = 'opacity 0.2s';
            coin.style.opacity = '0';
            setTimeout(() => coin.remove(), 200);
        }, 400);
    }
}

function toggleSwapMode() {
    if (swapMode) {
        swapMode = false;
        resetSwapState(true);
        swapBtn.classList.remove('active');
        swapBtn.style.backgroundImage = "";
        refundHelper(swapBtn, lastSwapPaidPrice);
        updateSwapButtonUI();
        return;
    }
    // پاک‌سازی کامل Extract قبل از ورود به Swap
    if (extractMode) {
        toggleExtractMode(false);
        resetExtractionState(true);
    }
    
    if (placingMode) {
        resetExtractionState(false);
    }

    const swapCost = isFreeSwapActive ? 0 : currentSwapPrice;
    if (!tryPurchaseHelper(swapBtn, swapCost)) return;
    lastSwapPaidPrice = swapCost;

    swapMode = true;
    swapBtn.classList.remove('free-gold-swap');
    swapBtn.classList.add('active');
    swapBtn.style.backgroundImage = "url('assets/red-swap-btn.webp')";

    // رندر فوری بعد از تغییر حالت
    renderBoard();
    setTimeout(() => {
        document.querySelectorAll('.tile').forEach((tile, index) => {
            if (boardState[index] !== "") {
                tile.classList.add('swap-ready');
            }
        });
    }, 50); // یک تاخیر بسیار کوتاه برای اطمینان از پایان رندر
}
async function handleTileClickForSwap(index) {
    if (boardState[index] === "" && firstSwapIndex === null) return;
    if (firstSwapIndex === index) return;

    if (firstSwapIndex === null) {
        firstSwapIndex = index;
        
        // 1. مهره اول انتخاب می‌شود: استایل انتخاب را گرفته و انیمیشن تپش از روی آن برداشته می‌شود
        const selectedTile = boardElement.children[index];
        if (selectedTile) {
            selectedTile.classList.add('selected-swap');
            selectedTile.classList.remove('swap-ready');
        }

        if (typeof SoundManager !== 'undefined') SoundManager.play('select', 0.8);
        return;
    }

    if (boardState[index] === "") {
        showToast(_t("game.cannotSwapEmpty"));
        return;
    }

    isAnimating = true;
    boardElement.style.pointerEvents = 'none';

    // 🔴 2. قبل از شروع انیمیشن جابجایی فیزیکی، تمام کلاس‌های انیمیشن و انتخاب از کل صفحه پاک می‌شوند
    for (let i = 0; i < boardElement.children.length; i++) {
        boardElement.children[i].classList.remove('swap-ready', 'selected-swap');
    }

    const allChildren = boardElement.children;
    const firstEl = allChildren[firstSwapIndex];
    const secondEl = allChildren[index];

    if (typeof SoundManager !== 'undefined') SoundManager.play('swap-move', 1);
    
    // توقف موقت هرگونه ترانزیشن قبل از محاسبه موقعیت
    firstEl.style.transition = 'none';
    secondEl.style.transition = 'none';
    void firstEl.offsetWidth; // اجبار به آپدیت (Reflow)

    // استفاده از offsetLeft و offsetTop به جای getBoundingClientRect برای دقت کامل در گرید
    const dx = secondEl.offsetLeft - firstEl.offsetLeft;
    const dy = secondEl.offsetTop - firstEl.offsetTop;

    [firstEl, secondEl].forEach(el => {
        el.style.zIndex = 10;
        // بازگرداندن ترانزیشن با یک انیمیشن نرم
        el.style.transition = 'transform 0.6s cubic-bezier(0.25, 0.8, 0.25, 1)';
    });

    // جابجایی مهره‌ها
    firstEl.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    secondEl.style.transform = `translate3d(${-dx}px, ${-dy}px, 0)`;

    await new Promise(resolve => {
        let resolved = false;
        const end = () => { if (!resolved) { resolved = true; resolve(); } };
        firstEl.addEventListener('transitionend', end, { once: true });
        setTimeout(end, 500); // تایمر پشتیبان
    });

    // RESET SWAP PRICE AFTER USE
    [boardState[firstSwapIndex], boardState[index]] = [boardState[index], boardState[firstSwapIndex]];
    if (lastSwapPaidPrice > 0) {
        currentSwapPrice = 50;
    }
    
    resetSwapState(true); // این تابع هم تمام کلاس‌های باقی‌مانده رو پاکسازی می‌کنه
    renderBoard();
    updateSwapButtonUI();
    
    isAnimating = false;
    boardElement.style.pointerEvents = 'auto';
    checkWinCondition();
    triggerRecordStateSave();
}

function toggleExtractMode(doRender = true) {
    if (isAnimating) return;
    
    if (extractedTileLetter !== null) {
        showToast(_t("game.placeExtractedFirst"));
        return;
    }

    // اگر حالت Extract فعال بود → خاموش کردن
    if (extractMode) {
        extractMode = false;
        extractBtn.style.backgroundImage = "";
        
        resetExtractionState(true);   // حالا jiggle-mode را هم پاک می‌کند
        
        // بازگشت پول
        refundHelper(extractBtn, currentExtractPrice);
        
        if (doRender) renderBoard();
        return;
    }

    // === بقیه کد بدون تغییر ===
    if (swapMode) {
        toggleSwapMode();
    }

    if (!tryPurchaseHelper(extractBtn, currentExtractPrice)) return;

    extractMode = true;
    extractBtn.style.backgroundImage = "url('assets/red-extract-btn.webp')";

    if (doRender) renderBoard();
}
async function handleTileClickForExtraction(index) {
    if (isAnimating) return; // جلوگیری از اجرای موازی
    isAnimating = true;
    boardElement.style.pointerEvents = 'none';
    if (typeof SoundManager !== 'undefined') SoundManager.play('extract', 1);
    const tileElement = boardElement.children[index];
    const tileRect = tileElement.getBoundingClientRect();

    // RESET EXTRACT PRICE AFTER USE
    extractedTileLetter = boardState[index];
    boardState[index] = "";
    extractMode = false;
    currentExtractPrice = 100;
    const extractPriceTag = extractBtn.nextElementSibling;
    if (extractPriceTag) {
        extractPriceTag.innerHTML = `100 <img src="assets/icons/coin.webp" style="width:22px; height:22px; object-fit:contain; vertical-align:middle;" alt="سکه">`;
    }

    holdingAreaContainer.style.visibility = "visible";
    holdingArea.style.border = "none";
    holdingAreaContainer.style.opacity = "1";
    
    // --- اعمال استایل عکس برای حالت پازل روی مهره استخراج شده ---
    let holdingTileStyle = "margin: 0; position: relative; opacity: 0; width: 100%; height: 100%;";
    if (currentScenario === "picture_puzzle") {
        const currentLevel = LEVELS_CONFIG[currentLevelIndex];
        const flatTarget = targetWords.join('');
        const correctIndex = flatTarget.indexOf(extractedTileLetter);

        if (correctIndex !== -1) {
            const correctRow = Math.floor(correctIndex / gridSize);
            const correctCol = correctIndex % gridSize;
            
            const posX = document.documentElement.dir === 'rtl' ? 
                         100 - ((correctCol / (gridSize - 1)) * 100) : 
                         ((correctCol / (gridSize - 1)) * 100);
            const posY = (correctRow / (gridSize - 1)) * 100;
            
            holdingTileStyle += ` background-image: url('${currentLevel.imageTarget}');`;
            holdingTileStyle += ` background-size: ${gridSize * 100}% ${gridSize * 100}%;`;
            holdingTileStyle += ` background-position: ${posX}% ${posY}%;`;
            holdingTileStyle += ` color: transparent;`;
        }
    }
    
    holdingArea.innerHTML = `<div class="tile" style="${holdingTileStyle}"><span>${extractedTileLetter}</span></div>`;
    // ۲. محاسبه مختصات هدف قبل از شروع هرگونه انیمیشن (حل مشکل لگ)
    const holdingTile = holdingArea.querySelector('.tile');
    const targetRect = holdingTile.getBoundingClientRect();
    
    const dx = (targetRect.left + targetRect.width / 2) - (tileRect.left + tileRect.width / 2);
    const dy = (targetRect.top + targetRect.height / 2) - (tileRect.top + tileRect.height / 2);
    const scaleFactor = targetRect.width / tileRect.width;

    // ۳. ساخت کلون برای انیمیشن
    const clone = tileElement.cloneNode(true);
    
    // 🌟 راه‌حل رفع باگ: حذف کلاس لرزش و توقف انیمیشن CSS روی کلون 🌟
    clone.classList.remove('jiggle-mode');
    clone.style.animation = 'none';

    Object.assign(clone.style, {
        position: 'fixed', 
        top: `${tileRect.top}px`, 
        left: `${tileRect.left}px`,
        width: `${tileRect.width}px`, 
        height: `${tileRect.height}px`,
        margin: '0', 
        zIndex: '1000', 
        pointerEvents: 'none',
        boxShadow: '', 
        transition: 'transform 0.15s ease-out', // ترانزیشن اولیه
        transformOrigin: 'center'
    });
    document.body.appendChild(clone);

    // خالی کردن ظاهر مهره اصلی
    tileElement.className = 'tile empty';
    tileElement.textContent = '';
    tileElement.style.backgroundImage = ''; 
    tileElement.style.backgroundColor = ''; 
    tileElement.style.color = '';  

    // اجبار مرورگر به اعمال استایل‌های اولیه قبل از انیمیشن (Reflow اجباری)
    void clone.offsetWidth; 

    // --- مرحله ۱: کنده شدن ---
    clone.style.transform = 'scale(1.15)'; 

    // برای اطمینان از گیر نکردن بازی (Fallback Timer)، از یک متغیر استفاده می‌کنیم
    let step1Done = false;
    const finishStep1 = () => {
        if (step1Done) return;
        step1Done = true;
        
        // --- مرحله ۲: حرکت به سمت Holding Area ---
        clone.style.transition = 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)';
        clone.style.transform = `translate(${dx}px, ${dy}px) scale(${scaleFactor})`;

        let step2Done = false;
        const finishStep2 = () => {
            if (step2Done) return;
            step2Done = true;
            clone.remove();
            holdingTile.style.opacity = '1'; 
            renderBoard(); 
            isAnimating = false;
            boardElement.style.pointerEvents = 'auto';
            triggerRecordStateSave();
        };

        clone.addEventListener('transitionend', finishStep2, { once: true });
        // تایمر پشتیبان برای مرحله دوم
        setTimeout(finishStep2, 450); 
    };

    clone.addEventListener('transitionend', finishStep1, { once: true });
    // تایمر پشتیبان برای مرحله اول (اگر به هر دلیلی transitionend شلیک نشد)
    setTimeout(finishStep1, 200); 
}

async function handleTileClickForPlacing(index) {
    if (typeof SoundManager !== 'undefined') SoundManager.play('place', 1);
    isAnimating = true;
    boardElement.style.pointerEvents = 'none';
    const holdingTile = holdingArea.querySelector('.tile');
    const startRect = holdingTile.getBoundingClientRect();
    const targetRect = boardElement.children[index].getBoundingClientRect();

    const clone = holdingTile.cloneNode(true);
    Object.assign(clone.style, {
        position: 'fixed', 
        opacity: '1', 
        top: `${startRect.top}px`, 
        left: `${startRect.left}px`,
        width: `${startRect.width}px`, 
        height: `${startRect.height}px`,
        margin: '0', 
        zIndex: '1000', 
        pointerEvents: 'none',
        transition: 'transform 0.5s ease-in-out, opacity 0.5s ease-in-out',
        transformOrigin: 'center'
    });
    document.body.appendChild(clone);
    holdingTile.style.opacity = '0';

    requestAnimationFrame(() => {
        const dx = (targetRect.left + targetRect.width / 2) - (startRect.left + startRect.width / 2);
        const dy = (targetRect.top + targetRect.height / 2) - (startRect.top + startRect.height / 2);
        
        const scaleFactor = targetRect.width / startRect.width;

        clone.style.transform = `translate(${dx}px, ${dy}px) scale(${scaleFactor})`;

        clone.addEventListener('transitionend', () => {
            clone.remove();
            boardState[index] = extractedTileLetter;
            resetExtractionState(true);
            renderBoard();
            isAnimating = false;
            boardElement.style.pointerEvents = 'auto';
            checkWinCondition();
            triggerRecordStateSave();
        }, { once: true });
    });
}

// Event Listeners Connections
resetBtn.addEventListener('click', () => {
    // جلوگیری از کلیک مجدد در حین پخش انیمیشن
    if (isAnimating) return; 
    isAnimating = true;
    boardElement.style.pointerEvents = 'none';

    // ۱. خواندن مختصات فعلی مهره‌های واقعی (حفره خالی را کاملاً نادیده می‌گیریم)
    const oldTiles = Array.from(boardElement.children);
    const oldPositions = [];

    oldTiles.forEach(tile => {
        if (!tile.classList.contains('empty')) {
            oldPositions.push({
                letter: tile.textContent.trim(),
                left: tile.offsetLeft,
                top: tile.offsetTop
            });
        }
    });

    // ۲. اجرای منطق اصلی ریست بازی در حالت رکورد
    if (typeof clearRecordSession === 'function') clearRecordSession(gridSize);
    initGame();

    // ۳. خواندن مهره‌های چیده شده‌ی جدید
    const newTiles = Array.from(boardElement.children);
    const usedOldIndices = new Set();
    const tilesToAnimate = [];
    const newEmptyTiles = [];

    // ۴. تفکیک مهره‌ها: مخفی کردن آنی سایه خانه‌های خالی و آماده‌سازی مهره‌های متحرک
    newTiles.forEach(newTile => {
        if (newTile.classList.contains('empty')) {
            newTile.style.boxShadow = 'none';
            newTile.style.transition = 'box-shadow 0.25s ease'; 
            newEmptyTiles.push(newTile);
            return;
        }

        const letter = newTile.textContent.trim();
        let matchIndex = oldPositions.findIndex((oldPos, i) =>
            oldPos.letter === letter && !usedOldIndices.has(i)
        );

        if (matchIndex !== -1) {
            usedOldIndices.add(matchIndex);
            const oldPos = oldPositions[matchIndex];

            const dx = oldPos.left - newTile.offsetLeft;
            const dy = oldPos.top - newTile.offsetTop;

            newTile.style.transition = 'none';
            newTile.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
            newTile.style.zIndex = '20';
            
            tilesToAnimate.push(newTile);
        }
    });

    // ۵. اجبار مرورگر به اعمال تغییرات اولیه (Reflow)
    void boardElement.offsetWidth;

    if (typeof SoundManager !== 'undefined') SoundManager.play('swap-move', 1);

    // ۶. اجرای انیمیشن پرواز مهره‌های فیزیکی به سمت مختصات جدید
    tilesToAnimate.forEach(newTile => {
        newTile.style.transition = 'transform 0.6s cubic-bezier(0.25, 0.8, 0.25, 1)';
        newTile.style.transform = 'translate3d(0, 0, 0)';

        newTile.addEventListener('transitionend', () => {
            newTile.style.zIndex = '';
            newTile.style.transition = '';
            newTile.style.transform = '';
        }, { once: true });
    });

    // ۷. پدیدار شدن تدریجی (Fade-in) سایه حفره‌ها 
    setTimeout(() => {
        newEmptyTiles.forEach(tile => {
            tile.style.boxShadow = ''; 
        });
    }, 300); 

    // ۸. آزادسازی قفل کلیک و پاکسازی نهایی استایل‌ها 
    setTimeout(() => {
        isAnimating = false;
        boardElement.style.pointerEvents = 'auto';
        newEmptyTiles.forEach(tile => {
            tile.style.transition = '';
        });
    }, 650); 
});
if (revealBtn) {
    revealBtn.addEventListener("click", () => {
        // جلوگیری از فعال شدن Reveal وقتی یکی از حالت‌های کمکی دیگر فعال است
        if (swapMode || extractMode || placingMode) {
            return;
        }
        triggerHint();
    });
}if (swapBtn) swapBtn.addEventListener("click", () => {
    // اگر حالت استخراج یا جایگذاری فعال است، دکمه جابجایی کار نکند
    if (extractMode || placingMode) return;
    toggleSwapMode();
});

if (extractBtn) extractBtn.addEventListener('click', () => {
    // اگر حالت جابجایی فعال است، دکمه استخراج کار نکند
    if (swapMode) return;
    toggleExtractMode();
});

if (holdingArea) {
    holdingArea.addEventListener('click', () => {
        if (isAnimating || extractedTileLetter === null) return;
        placingMode = !placingMode;
        holdingArea.style.border = placingMode ? "3px dashed #4caf50" : "none";
        if (typeof SoundManager !== 'undefined') SoundManager.play('holding-click', 0.8);
        renderBoard();
    });
}

function showToast(msg, duration = 1500) {
    if (toastTimeout) clearTimeout(toastTimeout);
    if (hideTimeout) clearTimeout(hideTimeout);

    if (messageElement.classList.contains('show')) {
        messageElement.classList.remove('show');
        
        hideTimeout = setTimeout(() => {
            messageElement.innerHTML = msg;
            messageElement.classList.add('show');
            
            toastTimeout = setTimeout(() => {
                messageElement.classList.remove('show');
            }, duration);
            
        }, 300); 
        
    } else {
        messageElement.innerHTML = msg;
        messageElement.classList.add('show');
        
        toastTimeout = setTimeout(() => {
            messageElement.classList.remove('show');
        }, duration);
    }
}

// Modal Buttons Actions (Reload for Record mode)
modalNextBtn.addEventListener('click', () => {
    const proceedToNext = () => {
        if (typeof clearRecordSession === 'function') clearRecordSession(gridSize);
        window.location.reload(); // شروع یک دست جدید
    };
    
    // بررسی اینکه آیا نوبت نمایش تبلیغ آفلاین رسیده است یا خیر
    if (window.AdManager) {
        window.AdManager.triggerAdIfNeeded(proceedToNext);
    } else {
        proceedToNext();
    }
});

modalRetryBtn.addEventListener('click', () => {
    const proceedToRetry = () => {
        loseModal.classList.remove('active');
        resetBtn.click(); 
    };
    
    // بررسی تبلیغ قبل از تلاش مجدد
    if (window.AdManager) {
        window.AdManager.triggerAdIfNeeded(proceedToRetry);
    } else {
        proceedToRetry();
    }
});

// خروج از بالای صفحه (همانند بخش داستانی، خروج اختیاری تبلیغ ندارد تا کاربر کلافه نشود)
if (exitBtn) {
    exitBtn.addEventListener('click', () => {
        window.location.href = 'main.html';
    });
}

if (modalMapBtn) {
    modalMapBtn.addEventListener('click', () => {
        const proceedToMap = () => {
            window.location.href = 'main.html';
        };
        
        // بررسی تبلیغ قبل از خروج از مودال باخت
        if (window.AdManager) {
            window.AdManager.triggerAdIfNeeded(proceedToMap);
        } else {
            proceedToMap();
        }
    });
}


// UI Rendering
function renderMissionUI(isStrict) {
    if (currentScenario === "picture_puzzle") return;
    const targetsContainer = document.getElementById("mission-targets");

    targetsContainer.innerHTML = "";
    for (const [category, data] of Object.entries(missionProgress)) {
        const icon = categoryIcons[category] || "🎯";
        const catName = categoryNames[category] || _t("categories.unknown"); // دریافت نام فارسی دسته

        // اضافه کردن onclick و نشانگر موس (cursor: pointer) به کادر اصلی
        targetsContainer.innerHTML += `
            <div id="mission-${category}" onclick="showToast('${catName}', 2000)" style="cursor: pointer;">
                <b style="position: relative; display: inline-flex; font-weight: normal; margin-left: 4px;">
                    ${icon}
                </b>
                <span id="mission-count-${category}">${data.found}/${data.total}</span>
            </div>`;
    }
}
// --- سیستم صدای کلیک برای تمام دکمه‌های رابط کاربری ---
const uiButtonIds = [
    'exit-btn', 'reset-btn',
    'modal-map-btn', 'modal-retry-btn', 'modal-next-btn'
];

uiButtonIds.forEach(id => {
    const btn = document.getElementById(id);
    if (btn) {
        btn.addEventListener('click', () => {
            if (typeof SoundManager !== 'undefined') SoundManager.play('click', 0.6); 
        });
    }
});
// Confetti System
var ConfettiSystem = {
    canvas: null,
    ctx: null,
    particles: [],
    animationId: null,

    init() {
        this.canvas = document.getElementById('confettiCanvas');
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.resize();
        window.addEventListener('resize', () => this.resize());
    },

    resize() {
        if (!this.canvas) return;
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    },

    createParticle() {
        const colors = ['#f1c40f', '#e74c3c', '#3498db', '#2ecc71', '#9b59b6', '#ecf0f1'];
        return {
            x: Math.random() * this.canvas.width,
            y: -20 - Math.random() * 1200, 
            size: Math.random() * 8 + 6,
            color: colors[Math.floor(Math.random() * colors.length)],
            speedY: Math.random() * 1.5 + 1.2, 
            speedX: Math.random() * 2 - 1,
            angle: Math.random() * 360,
            spin: Math.random() < 0.5 ? 1 : -1
        };
    },

    start() {
        if (!this.canvas) this.init();
        if (!this.canvas) return;

        this.particles = [];
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        cancelAnimationFrame(this.animationId);

        for (let i = 0; i < 180; i++) {
            this.particles.push(this.createParticle());
        }

        const update = () => {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            this.particles = this.particles.filter(p => p.y < this.canvas.height + 20);

            this.particles.forEach(p => {
                p.y += p.speedY;
                p.x += Math.sin(p.y * 0.01) + p.speedX;
                p.angle += p.spin;

                this.ctx.save();
                this.ctx.translate(p.x, p.y);
                this.ctx.rotate(p.angle * Math.PI / 180);
                this.ctx.fillStyle = p.color;
                this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.2);
                this.ctx.restore();
            });

            if (this.particles.length > 0) {
                this.animationId = requestAnimationFrame(update);
            } else {
                this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            }
        };

        update();
    },
    stop() {
        cancelAnimationFrame(this.animationId);
        if (this.ctx) this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.particles = [];
    }
};
window.ConfettiSystem = ConfettiSystem;

function isShopModalOpen() {
    const shopModal = document.getElementById('shop-modal');
    if (!shopModal) return false;
    if (shopModal.classList.contains('show') || shopModal.classList.contains('active') || shopModal.classList.contains('open')) {
        return true;
    }
    const style = window.getComputedStyle(shopModal);
    return style.display !== 'none' && style.visibility !== 'hidden' && parseFloat(style.opacity) > 0;
}

function closeShopModalIfOpen() {
    if (!isShopModalOpen()) return false;
    const closeShopBtn = document.getElementById('close-shop-modal');
    if (closeShopBtn) {
        closeShopBtn.click();
    } else if (typeof window.closeShopModal === 'function') {
        window.closeShopModal();
    } else {
        const shopModal = document.getElementById('shop-modal');
        if (shopModal) {
            shopModal.classList.remove('show', 'active', 'open');
            shopModal.style.display = 'none';
        }
    }
    return true;
}

function setupBackButtonHandler() {
    const eitaaApp = window.parent?.Eitaa?.WebApp || window.Eitaa?.WebApp || null;
    const ensureShowBack = () => {
        if (eitaaApp && eitaaApp.BackButton) eitaaApp.BackButton.show();
    };
    ensureShowBack();
    window.addEventListener('pageshow', ensureShowBack);
    window.onEitaaBackButton = function() {
        if (eitaaApp && eitaaApp.BackButton) eitaaApp.BackButton.hide();
            window.navigateTo('main.html');
    };

    const redirectToMap = () => {
        if (isGameWon && typeof clearRecordSession === 'function') {
            clearRecordSession(gridSize);
        }
        window.location.href = 'main.html';
    };

    if (typeof Capacitor !== 'undefined' && Capacitor.Plugins && Capacitor.Plugins.App) {
        Capacitor.Plugins.App.addListener('backButton', () => {
            if (closeShopModalIfOpen()) return;
            redirectToMap();
        });
    }

    window.addEventListener('popstate', (event) => {
        if (closeShopModalIfOpen()) {
            history.pushState(null, '', window.location.href);
            return;
        }
        redirectToMap();
    });

    if (typeof Capacitor === 'undefined' || !Capacitor.isNativePlatform?.()) {
        history.pushState(null, '', window.location.href);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    setupBackButtonHandler();
});

// تابع پرتاب سکه‌ها از موقعیت دکمه به سمت هدر انیمیشنی
function triggerWinCoins(rewardAmount, sourceButton) {
    const coinHeader = document.getElementById('win-coin-header');
    const coinDisplay = document.getElementById('win-coin-display');
    const modalNextBtn = document.getElementById('modal-next-btn'); 
    
    // ۱. ذخیره فوری سکه‌ها در LocalStorage در همان بدو کلیک (جلوگیری از باگ ری‌لود سریع)
    const newTotalCoins = (typeof updateCoins === 'function') ? updateCoins(rewardAmount) : 0;
    
    // محاسبه موجودی قبلی فقط جهت نمایش در انیمیشن
    const startCoins = newTotalCoins - rewardAmount;
    coinDisplay.innerText = startCoins;
    
    // تعیین display برای جلوگیری از مخفی شدن هدر در زمان پاک کردن کلاس انیمیشن
    coinHeader.style.display = 'flex';
    
    // فعال‌سازی انیمیشن ورود نرم هدر چوبی سکه‌ها
    coinHeader.classList.remove('win-header-animate');
    void coinHeader.offsetWidth; // ریست انیمیشن
    coinHeader.classList.add('win-header-animate');
    
    // محاسبه موقعیت دقیق هدف (هدر سکه)
    const targetRect = coinHeader.getBoundingClientRect();
    const targetX = targetRect.left + (targetRect.width / 2) - 15;
    const targetY = targetRect.top + (targetRect.height / 2) - 15;
    
    // محاسبه موقعیت دکمه کلیک شده برای نقطه فوران سکه‌ها 
    const buttonRect = sourceButton.getBoundingClientRect();
    const startX = buttonRect.left + (buttonRect.width / 2) - 15;
    const startY = buttonRect.top + (buttonRect.height / 2) - 15;
    
    // غیرفعال و مخفی کردن فوری دکمه دریافت
    sourceButton.style.display = 'none';
    if (modalNextBtn) {
        modalNextBtn.style.display = 'flex';
    }
    
    const numCoins = 10; 
    
    for (let i = 0; i < numCoins; i++) {
        const coinElement = document.createElement('img');
        coinElement.src = 'assets/icons/coin.webp';
        coinElement.className = 'win-flying-coin';
        
        coinElement.style.width = '30px';
        coinElement.style.height = '30px';
        coinElement.style.objectFit = 'contain';
        
        coinElement.style.left = `${startX}px`;
        coinElement.style.top = `${startY}px`;
        coinElement.style.transform = 'scale(0.1)';
        coinElement.style.opacity = '1';
        
        document.body.appendChild(coinElement);
        coinElement.getBoundingClientRect();
        
        // فاز اول: فوران
        const scatterX = startX + (Math.random() - 0.5) * 180;
        const scatterY = startY - (Math.random() * 90 + 40); 
        
        coinElement.style.transition = 'all 0.45s cubic-bezier(0.175, 0.885, 0.32, 1.1)';
        coinElement.style.left = `${scatterX}px`;
        coinElement.style.top = `${scatterY}px`;
        coinElement.style.transform = `scale(1.3) rotate(${Math.random() * 360}deg)`;
        
        // فاز دوم: پرواز
        setTimeout(() => {
            coinElement.style.transition = 'all 0.75s cubic-bezier(0.5, 0, 0.7, 0.1)';
            coinElement.style.left = `${targetX}px`;
            coinElement.style.top = `${targetY}px`;
            coinElement.style.transform = 'scale(0.7) rotate(720deg)';
            coinElement.style.opacity = '0.6';
        }, 450 + (Math.random() * 150));
        
        // فاز سوم: برخورد و ایجاد لرزش پالس
        setTimeout(() => {
            coinElement.remove();
            
            if (i === 0) {
                coinHeader.classList.remove('win-header-animate'); 
                coinHeader.classList.add('coin-target-pulse');
                setTimeout(() => coinHeader.classList.remove('coin-target-pulse'), 300);
            }
            
            if (i === numCoins - 1) {
                // فقط اجرای انیمیشن تایپ/شمارش عدد روی صفحه (سکه قبلاً در دیتابیس ذخیره شده)
                animateValue(coinDisplay, newTotalCoins, 900);
            }
        }, 1200);
    }
}
// تعریف ردیف رویداد (Event Listener) دکمه دریافت سکه
const modalClaimBtn = document.getElementById('modal-claim-btn');
if (modalClaimBtn) {
    modalClaimBtn.addEventListener('click', function() {
        if (modalClaimBtn.dataset.claimed === 'true') return;
        modalClaimBtn.dataset.claimed = 'true';
        modalClaimBtn.style.pointerEvents = 'none';

        if (typeof clearRecordSession === 'function') clearRecordSession(gridSize);
        if (typeof SoundManager !== 'undefined') SoundManager.play('claim', 1);
        
        // محاسبه جایزه داینامیک بر اساس سایز جدول برای انیمیشن و ذخیره
        const rewardAmount = (gridSize - 2) * 20;
        
        triggerWinCoins(rewardAmount, modalClaimBtn);
    });
}

// ==========================================
// --- سیستم یکپارچه مدیریت سکه‌ها (UI و دیتابیس) ---
// ==========================================

let currentCoinAnimation = null; // متغیر سراسری برای جلوگیری از تداخل انیمیشن‌ها

// 1. تابع مقداردهی اولیه در زمان لود مرحله
function initCoinDisplay() {
    const coinDisplay = document.getElementById('coin-display');
    if (coinDisplay && typeof getPlayerData === 'function') {
        const playerData = getPlayerData();
        coinDisplay.innerText = playerData.coins; // ست کردن عدد از دیتابیس
    }
}

// 2. تابع انیمیشن هوشمند و ضد تداخل
function animateValue(obj, end, duration) {
    // اگر انیمیشن قبلی هنوز در حال اجراست، فوراً متوقفش کن
    if (currentCoinAnimation) {
        cancelAnimationFrame(currentCoinAnimation);
    }
    
    // عدد را از همان جایی که روی صفحه متوقف شده شروع کن
    let start = parseInt(obj.innerText) || 0;
    let startTimestamp = null;
    
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        
        obj.innerText = Math.floor(progress * (end - start) + start);
        
        if (progress < 1) {
            currentCoinAnimation = window.requestAnimationFrame(step);
        } else {
            obj.innerText = end; // اطمینان از قرارگیری دقیق عدد نهایی
            currentCoinAnimation = null;
        }
    };
    currentCoinAnimation = window.requestAnimationFrame(step);
}

// 3. تابع کسر سکه (برای کلیک روی آیتم کمکی)
// 3. تابع کسر سکه (برای کلیک روی آیتم کمکی)
function tryPurchaseHelper(btnElement, price) {
    if (price <= 0) {
        if (typeof SoundManager !== 'undefined') SoundManager.play('click', 0.6);
        return true;
    }

    let playerData = typeof getPlayerData === 'function' ? getPlayerData() : { coins: 0 }; 
    
    if (playerData.coins >= price) {
        // ... (این بخش موفقیت آمیز دست نخورده باقی بماند) ...
        if (typeof SoundManager !== 'undefined') SoundManager.play('coin_drop', 0.6);
        if (typeof updateCoins === 'function') updateCoins(-price); 
        let newData = typeof getPlayerData === 'function' ? getPlayerData() : { coins: playerData.coins - price };
        const coinDisplay = document.getElementById('coin-display');
        if (coinDisplay) animateValue(coinDisplay, newData.coins, 400); 
        const rect = btnElement.getBoundingClientRect();
        createRefundCoinParticles(rect.left + rect.width / 2 - 10, rect.top);
        return true; 
    } else {
        // --- تغییرات جدید برای زمان کمبود سکه ---
        if (typeof SoundManager !== 'undefined') SoundManager.play('error', 0.8); // پخش صدای ارور
        
        // نمایش پیام با Toast اختصاصی
        if (typeof window.showShopToast === 'function') {
            window.showShopToast(_t('game.notEnoughCoins'), 2500);
        } else {
            showToast(_t('game.notEnoughCoins'), 2500); // فال‌بک به توست قدیمی
        }
        
        // لرزش دکمه
        btnElement.classList.add('insufficient-coins');
        setTimeout(() => btnElement.classList.remove('insufficient-coins'), 400);
        
        // باز کردن هوشمند مودال فروشگاه بعد از 500 میلی‌ثانیه
        setTimeout(() => {
            if (typeof window.openShopModal === 'function') {
                window.openShopModal();
            }
        }, 500);
        
        return false; 
    }
}

// 4. تابع بازپس‌گیری پول / Refund (برای حالت Cancel و Switch)
function refundHelper(btnElement, price) {
    if (price <= 0) return;
    // بازگرداندن پول به دیتابیس
    if (typeof updateCoins === 'function') updateCoins(price); 
    
    // خواندن موجودی واقعی جدید از دیتابیس
    let newData = typeof getPlayerData === 'function' ? getPlayerData() : { coins: price };
    const coinDisplay = document.getElementById('coin-display');
    
    if (coinDisplay) {
        animateValue(coinDisplay, newData.coins, 400);
    }
    
    if (typeof SoundManager !== 'undefined') SoundManager.play('coin_back', 0.5);

    // اجرای انیمیشن معکوس سکه‌ها از دکمه به سمت هوا
    const rect = btnElement.getBoundingClientRect();
    createCoinParticles(rect.left + rect.width / 2 - 10, rect.top);
}