// game.js
const boardElement = document.getElementById('board');
const messageElement = document.getElementById('message');
const titleElement = document.getElementById('level-title');
const movesCountElement = document.getElementById('moves-count');
const resetBtn = document.getElementById('reset-btn');
const nextLevelBtn = document.getElementById('next-level-btn');

const exitBtn = document.getElementById('exit-btn');
const modalMapBtn = document.getElementById('modal-map-btn');
const winModal = document.getElementById('win-modal');
const loseModal = document.getElementById('lose-modal');
const modalWinMoves = document.getElementById('modal-win-moves');
const modalWinTime = document.getElementById('modal-win-time');
const modalNextBtn = document.getElementById('modal-next-btn');
const modalRetryBtn = document.getElementById('modal-retry-btn');
const loseReasonText = document.getElementById('lose-reason-text');

const categoryIcons = new Proxy({}, {
    get(_, prop) {
        if (typeof I18n !== 'undefined') return I18n.getCategoryIcon(String(prop));
        return `<img src="assets/icons/${String(prop)}.webp" style="width:24px; height:24px; object-fit:contain; vertical-align:middle;" alt="${String(prop)}">`;
    }
});
let missionProgress = {};


const limitsContainer = document.getElementById('limits-container');
const timerDisplay = document.getElementById('timer-display');
const timeRemainingElement = document.getElementById('time-remaining');
const moveLimitDisplay = document.getElementById('move-limit-display');
const movesRemainingElement = document.getElementById('moves-remaining');

// دکمه‌ها و المان‌های مربوط به آیتم‌های کمکی
const extractBtn = document.getElementById('extract-btn');
const holdingAreaContainer = document.getElementById('holding-area-container');
const holdingArea = document.getElementById('holding-area');
const swapBtn = document.getElementById("swap-btn");
const revealBtn = document.getElementById("reveal-btn");
let currentRevealPrice = 40;
let lastRevealedHintWord = null;
// --- سیستم یکپارچه مدیریت ورودی (لمس و موس) ---
const interactionState = {
    isActive: false,
    isDragging: false,
    startX: 0,
    startY: 0,
    startTime: 0,
    startIndex: -1,
    threshold: 10, // حداقل پیکسل جابجایی برای تشخیص کشیدن
};

// خواندن شماره مرحله از پارامتر URL
const levelParam = localStorage.getItem('currentLevelId');


// اگر پارامتر وجود داشت، ایندکس آن را تنظیم کن (شماره مرحله منهای یک) در غیر اینصورت مرحله اول
let currentLevelIndex = levelParam ? parseInt(levelParam) - 1 : 0;

// اطمینان از معتبر بودن شماره مرحله
if (currentLevelIndex < 0 || currentLevelIndex >= LEVELS_CONFIG.length) {
    currentLevelIndex = 0; 
}

const currentLevelNumber = currentLevelIndex + 1; // شماره مرحله برای ذخیره در دیتابیس
let boardState = [];
let targetWords = [];
let correctRows = [];
let moves = 0;
let previousCorrectRows = [];
SoundManager.init(); // راه اندازی مدیر صدا

let timeElapsed = 0;
let elapsedTimerInterval = null;
const timeElapsedElement = document.getElementById('time-elapsed');


let isGameWon = false;
let isSessionDirty = false;
let gridSize = 3;
let isAnimating = false;
let bufferedMoveIndex = null;
let strictColoring = false;

// متغیرهای جدید بازی
let currentScenario = "specific_words";
let timeLimit = null;
let moveLimit = null;
let timeRemaining = 0;
let timerInterval = null;

// متغیرهای حالت برای آیتم‌های کمکی
let swapMode = false;
let firstSwapIndex = null;
let extractMode = false;
let placingMode = false;
let extractedTileLetter = null;
// DATABASE (loaded dynamically from active I18n locale)
const WORD_DB = (typeof I18n !== 'undefined') ? I18n.getWordDb() : {};
const _t = (key, params) => (typeof I18n !== 'undefined' ? I18n.t(key, params) : key);

// HELPER STATE
let currentSwapPrice = 50;
let currentExtractPrice = 100;
let isFreeSwapActive = false;
let lastSwapPaidPrice = 50;
let foundBonusWords = [];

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


function triggerStateSave() {
    // اگر بازی برده شده یا کاربر هنوز دست به مهره‌ها نزده، چیزی ذخیره نشود
    if (isGameWon || !isSessionDirty) return; 
    
    if (typeof saveActiveSession === 'function') {
        saveActiveSession(
            currentLevelIndex,
            boardState,
            moves,
            timeElapsed,
            extractedTileLetter,
            foundBonusWords,
            currentSwapPrice,
            currentExtractPrice
        );
    }
}

function initGame() {
    if (typeof resetExtractionState === 'function') {
        resetExtractionState(true);
    }
    extractedTileLetter = null; 
    isGameWon = false;
    lastRevealedHintWord = null;
    initCoinDisplay();
    currentSwapPrice = 50;
    currentExtractPrice = 100;
    isFreeSwapActive = false;
    lastSwapPaidPrice = 50;
    foundBonusWords = [];

    const level = LEVELS_CONFIG[currentLevelIndex];
    if (!level) {
        titleElement.textContent = _t("game.gameOverExcl");
        showToast(_t("game.allLevelsCompleted"));
        boardElement.innerHTML = '';
        resetBtn.style.display = 'none';
        nextLevelBtn.style.display = 'none';
        stopTimer();
        return;
    }

currentScenario = level.scenario || "specific_words";
    strictColoring = level.strictColoring || false;
    const boardElement = document.getElementById('board');

    if (strictColoring) {
        boardElement.classList.add('strict-mode-active');
    } else {
        boardElement.classList.remove('strict-mode-active');
    }

    gridSize = level.gridSize || 3;
    timeLimit = level.timeLimit || null;
    moveLimit = level.moveLimit || null;
    targetWords = [];
    missionProgress = {};

    const missionContainer = document.getElementById('mission-container');

    // --- منطق جدید برای مدیریت حالت‌های بازی ---
    if (currentScenario === "picture_puzzle") {
        boardElement.classList.add('picture-mode');
        if (missionContainer) missionContainer.style.display = 'none'; // مخفی کردن تابلوی ماموریت

        // تولید حروف مجازی انگلیسی به صورت خودکار (A, B, C, ...) برای منطق هسته
        let charCode = 65; // شروع از حرف A
        let expectedLength = gridSize * gridSize - 1;
        let currentRow = "";

        for (let i = 0; i < expectedLength; i++) {
            currentRow += String.fromCharCode(charCode++);
            if (currentRow.length === gridSize || i === expectedLength - 1) {
                targetWords.push(currentRow);
                currentRow = "";
            }
        }
        // ساخت یک ماموریت مجازی برای جلوگیری از خطای توابع دیگر
        missionProgress = { dummy: { total: 1, found: 0, words: targetWords } };
        
    } else {
        boardElement.classList.remove('picture-mode');
        if (missionContainer) missionContainer.style.display = 'flex'; // نمایش تابلوی ماموریت

        if (level.targets) {
            for (const [category, words] of Object.entries(level.targets)) {
                const cleanWords = words.map(w => w.replace(/[\s\u200C\u200B\u200D]/g, ''));
                targetWords = targetWords.concat(cleanWords);
                missionProgress[category] = { total: cleanWords.length, found: 0, words: cleanWords };
            }
        }
    }
    renderMissionUI(strictColoring);

    // --- منطق بازیابی نشست فعال یا شروع تازه ---
// --- منطق بازیابی نشست فعال یا شروع تازه ---
    const activeSession = typeof getActiveSession === 'function' ? getActiveSession(currentLevelIndex) : null;

    const isSessionMatchingLevel = (() => {
        if (!activeSession || activeSession.levelIndex !== currentLevelIndex || !Array.isArray(activeSession.boardState)) return false;
        const expectedSorted = targetWords.join('').split('').sort().join('');
        const sessionLetters = activeSession.boardState.filter(c => c !== '').concat(activeSession.extractedTileLetter ? [activeSession.extractedTileLetter] : []).sort().join('');
        return expectedSorted === sessionLetters;
    })();
    if (isSessionMatchingLevel) {
        // لود کردن دیتای ذخیره شده قبلی
        boardState = activeSession.boardState;
        moves = activeSession.moves;
        timeElapsed = activeSession.timeElapsed || 0;
        extractedTileLetter = activeSession.extractedTileLetter || null;
        foundBonusWords = activeSession.foundBonusWords || [];
        currentSwapPrice = activeSession.currentSwapPrice ?? 50;       
        currentExtractPrice = activeSession.currentExtractPrice ?? 100; 
        
        // کاربر به مرحله ذخیره شده خودش برگشته است، پس ذخیره‌سازی را فعال می‌کنیم 
        // تا تایمر در پس‌زمینه آپدیت شود و نتواند با خروج و ورود تقلب کند
        isSessionDirty = true; 
    } else {
        // شروع کاملاً جدید مرحله‌ای که ذخیره نداشته
        // نکته مهم: اینجا clearActiveSession را عمداً حذف کردیم تا اگر دستش اشتباهی خورده بود، مرحله‌ی قبلی‌اش پاک نشود!
        
// --- شروع تغییر برای چینش ثابت مرحله آموزشی ---
// --- شروع تغییر برای چینش ثابت مرحله آموزشی ---
        const tutCfg = (typeof I18n !== 'undefined') ? I18n.getTutorialConfig(currentLevelIndex) : null;
        if (tutCfg && Array.isArray(tutCfg.boardState) && !activeSession) {
            boardState = tutCfg.boardState.slice();
        } else {
            // برای بقیه مراحل، تولید تصادفی و هوشمند
            boardState = generateSolvableBoard(targetWords, gridSize);
        }
        // --- پایان تغییر ---
        // --- پایان تغییر ---
        
        moves = 0;
        timeElapsed = 0;
        extractedTileLetter = null;
        foundBonusWords = [];
        currentSwapPrice = 50;      
        currentExtractPrice = 100;  
        
        // چون مرحله تازه باز شده و هنوز دست به مهره‌ای نزده، سشن دست‌نخورده است
        isSessionDirty = false; 
    }
    // --- آپدیت ظاهر دکمه‌ها بر اساس مقادیر نهایی (تخفیف خورده یا عادی) ---
    const swapPriceTag = swapBtn.nextElementSibling;
    if (swapPriceTag) {
        swapPriceTag.innerHTML = `${currentSwapPrice} <img src="assets/icons/coin.webp" class="ui-icon-inline" alt="سکه">`;
    }
    const extractPriceTag = extractBtn.nextElementSibling;
    if (extractPriceTag) {
        extractPriceTag.innerHTML = `${currentExtractPrice} <img src="assets/icons/coin.webp" class="ui-icon-inline" alt="سکه">`;
    }

// بازسازی بخش هولدینگ در صورت وجود مهره استخراج شده
    if (extractedTileLetter !== null) {
        holdingAreaContainer.style.visibility = "visible";
        holdingAreaContainer.style.opacity = "1";
        holdingArea.style.border = "none";
        
        // --- اعمال استایل عکس در زمان لود بازی ذخیره شده ---
        let holdingTileStyle = "margin: 0; position: relative; width: 100%; height: 100%;"; // اینجا opacity روی 1 است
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
    }

    // ریست کردن و شروع تایمر زمان سپری شده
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
        triggerStateSave(); // بروزرسانی خودکار زمان هر ثانیه در استوریج
    }, 1000);

    if (!timeLimit && !moveLimit) {
        limitsContainer.style.display = 'none';
        boardElement.classList.add('no-limits');
    } else {
        limitsContainer.style.display = 'flex';
        boardElement.classList.remove('no-limits');
    }
    if (timeLimit) {
        // محاسبه زمان باقیمانده بر اساس زمانی که تا الان در این نشست سپری شده
        timeRemaining = Math.max(0, timeLimit - timeElapsed); 
        
        timerDisplay.style.display = 'inline';
        timeRemainingElement.textContent = timeRemaining;
        
        // اگر زمانش در نشست قبلی کاملاً تمام شده بود، مستقیماً به صفحه باخت برود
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
        movesRemainingElement.textContent = moveLimit - moves; // اعمال تعداد حرکات باقی‌مانده واقعی
    } else {
        moveLimitDisplay.style.display = 'none';
    }

    let totalChars = targetWords.join('').length;
    const expectedCells = gridSize * gridSize - 1;

    if (totalChars !== expectedCells) {
        console.error(`خطا: تعداد حروف (${totalChars}) با اندازه جدول (${gridSize}×${gridSize}) مطابقت ندارد!`);
    }
    correctRows = new Array(gridSize).fill(false);
    updateMoves();
    resetBtn.style.display = 'inline-block';
    resetBtn.style.pointerEvents = 'auto';
    resetBtn.parentElement.style.visibility = 'visible';
    resetBtn.style.opacity = '1';
    nextLevelBtn.style.display = 'none';
    setupBoard();
renderBoard(true);
    
    // +++ فراخوانی موتور آموزش +++
    // حالا بررسی می‌کند آیا برای این مرحله، آموزشی در TUTORIAL_STEPS تعریف شده است یا خیر
    if (TUTORIAL_STEPS[currentLevelIndex] && moves === 0 && !activeSession) {
        // تاخیر کوچک برای اطمینان از رندر کامل UI
        setTimeout(() => {
            startTutorial(currentLevelIndex);
        }, 400);
    }}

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

function setupBoard() {
    boardElement.style.gridTemplateColumns = `repeat(${gridSize}, 1fr)`;
    boardElement.style.gridTemplateRows = `repeat(${gridSize}, 1fr)`;   
}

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

// تابع تولید بورد قابل حل و هوشمند (سخت‌گیرانه برای هر دو حالت)
// تابع تولید بورد قابل حل و هوشمند (تضمین عدم وجود مهره رنگی در حالت سخت‌گیرانه)
function generateSolvableBoard(words, size) {

    const flatTarget = words.join('');
    const solvedBoard = flatTarget.split('');
    solvedBoard.push(""); // اضافه کردن کاشی خالی
    
    let bestBoard = [];
    let bestScore = Infinity;

    let attempt = 0;
    let validAttemptsFound = 0;

    // تا زمانی که حداقل 5 بورد کاملاً مناسب پیدا نکرده‌ایم حلقه را ادامه می‌دهیم (حداکثر 500 بار)
    while (validAttemptsFound < 5 && attempt < 500) {
        attempt++;
        let candidate = [...solvedBoard];
        let emptyIndex = candidate.length - 1;
        
        // بههم‌ریختگی اولیه (Random Walks)
        const shuffleMoves = size * size * 10;
        for (let i = 0; i < shuffleMoves; i++) {
            const validMoves = getValidMoves(emptyIndex, size);
            const move = validMoves[Math.floor(Math.random() * validMoves.length)];
            
            // جابجایی
            [candidate[emptyIndex], candidate[move]] = [candidate[move], candidate[emptyIndex]];
            emptyIndex = move;
        }

        // --- بخش اصلی و تضمینی: بررسی رنگی نبودن هیچ مهره‌ای ---
        let hasAnyColoredTile = false;
        if (strictColoring) {
            for (let i = 0; i < flatTarget.length; i++) {
                if (candidate[i] === flatTarget[i]) {
                    hasAnyColoredTile = true; // یک مهره در جای درست (رنگی) پیدا شد
                    break;
                }
            }
            // اگر حتی یک مهره هم رنگی بود، این بورد را کلا نادیده بگیر و دوباره بُر بزن
            if (hasAnyColoredTile) continue; 
        }

        // ارزیابی سختی کاندید فعلی
        let score = evaluateBoardDifficulty(candidate, words, size, strictColoring);
        
        // اگر این بورد از قبلی‌ها سخت‌تر بود (امتیاز کمتری داشت)، آن را نگه دار
        if (score < bestScore) {
            bestScore = score;
            bestBoard = [...candidate];
        }
        
        validAttemptsFound++;
        
        // در حالت عادی (غیر سخت‌گیرانه) بعد از 20 تلاش معتبر خارج شو
        if (!strictColoring && validAttemptsFound >= 20) break;
    }

    return bestBoard.length > 0 ? bestBoard : solvedBoard;
}

// تابع ارزیابی میزان بههم‌ریختگی (پشتیبانی از هر دو حالت)
function evaluateBoardDifficulty(boardArray, targetWords, size, isStrict) {
    let penaltyScore = 0;

    for (let i = 0; i < size; i++) {
        const rowStart = i * size;
        const rowLetters = boardArray.slice(rowStart, rowStart + size);
        const rowWord = rowLetters.join('');

        // 1. جریمه سنگین
        if (isStrict) {
            if (rowWord === targetWords[i]) penaltyScore += 1000;
        } else {
            if (targetWords.includes(rowWord)) penaltyScore += 1000;
        }

        // 2. جریمه متوسط (بررسی قطعات ۳ حرفی)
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
        
        // 3. جریمه خفیف: جلوگیری از قرارگیری حروف در جای درستشان
        for (let j = 0; j < size; j++) {
            const currentTile = boardArray[rowStart + j];
            if (currentTile === "") continue;

            if (isStrict) {
                // در حالت سخت‌گیرانه، حرف نباید دقیقا در جای کلمه متناظرش باشد
                if (currentTile === targetWords[i][j]) penaltyScore += 15;
            } else {
                // در حالت آزاد، حرف نباید در ستون متناظر هیچ‌کدام از کلمات هدف باشد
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
            
            // --- استایل‌دهی هوشمند برای پازل تصویری ---
            if (currentScenario === "picture_puzzle") {
                const currentLevel = LEVELS_CONFIG[currentLevelIndex];
                const flatTarget = targetWords.join('');
                const correctIndex = flatTarget.indexOf(tile);

                if (correctIndex !== -1) {
                    const correctRow = Math.floor(correctIndex / gridSize);
                    const correctCol = correctIndex % gridSize;

                    // اعمال تصویر به عنوان بک‌گراند
                    div.style.backgroundImage = `url('${currentLevel.imageTarget}')`;
                    div.style.backgroundSize = `${gridSize * 100}% ${gridSize * 100}%`;

                    // محاسبه دقیق مختصات برش عکس با در نظر گرفتن ساختار RTL صفحه
                    const posX = document.documentElement.dir === 'rtl' ? 
                                 100 - ((correctCol / (gridSize - 1)) * 100) : 
                                 ((correctCol / (gridSize - 1)) * 100);
                    
                    const posY = (correctRow / (gridSize - 1)) * 100;
                    
                    div.style.backgroundPosition = `${posX}% ${posY}%`;
                    div.style.color = "transparent"; // مخفی‌سازی اضافی متن
                }
            }
            // --- پایان استایل تصویری ---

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
    






    // ===============================================
    // پاک کردن تب‌های قبلی برای جلوگیری از اضافه شدن تکراری
    // پاک کردن تب‌های قبلی
    document.querySelectorAll('.row-tab').forEach(tab => tab.remove());

    if (strictColoring) {
        // ایجاد فضای خالی در بیرونِ سمت راست برد برای جلوگیری از بیرون زدن در موبایل
        boardElement.style.marginRight = "24px"; 
        boardElement.style.paddingRight = ""; // حذف پدینگی که در کد قبل دادیم
        
        const gap = 10; 
        const padding = 10; 
        const tabWidth = 24; // عرض تب (میتوانید تغییر دهید)
        
        for (let r = 0; r < gridSize; r++) {
            const tab = document.createElement("div");
            tab.classList.add("row-tab");
            
            // تعیین رنگ‌های پایه و تیره برای حالت سه بعدی
            let colorPattern = r % 3;
            let baseColor, darkColor;
            
            if (colorPattern === 0) {
                baseColor = "#ef4444"; // قرمز روشن
                darkColor = "#b91c1c"; // قرمز تیره
            } else if (colorPattern === 1) {
                baseColor = "#a855f7"; // بنفش روشن
                darkColor = "#7e22ce"; // بنفش تیره
            } else if (colorPattern === 2) {
                baseColor = "#3b82f6"; // آبی روشن
                darkColor = "#1d4ed8"; // آبی تیره
            }
            
            // استایل‌های رنگ و حالت سه‌بعدی
            tab.style.background = `linear-gradient(145deg, ${baseColor}, ${darkColor})`;
            tab.style.boxShadow = "3px 3px 6px rgba(0,0,0,0.3), inset 1px 1px 2px rgba(255,255,255,0.5)"; // سایه بیرونی و بازتاب نور داخلی
            tab.style.border = "1px solid rgba(0,0,0,0.2)"; // یک حاشیه بسیار محو
            tab.style.borderLeft = "none"; // ضلع چسبیده به برد بدون حاشیه باشد تا یکپارچه به نظر برسد
            
            // موقعیت‌دهی
            tab.style.position = "absolute";
            tab.style.right = `-${tabWidth-1.5}px`; // هل دادن تب به بیرون از ضلع راست برد
            tab.style.width = `${tabWidth}px`;
            
            // گرد کردن گوشه‌های سمت راست تب
            tab.style.borderTopRightRadius = "12px";
            tab.style.borderBottomRightRadius = "12px";
            tab.style.borderTopLeftRadius = "0"; // سمت چپ چون به برد چسبیده صاف است
            tab.style.borderBottomLeftRadius = "0";
            
            tab.style.zIndex = "5";
            
            // محاسبات ارتفاع و فاصله از بالا بر اساس ردیف‌ها
            tab.style.height = `calc((100% - ${padding * 2}px - ${(gridSize - 1) * gap}px) / ${gridSize})`;
            tab.style.top = `calc(${padding}px + (${r} * ((100% - ${padding * 2}px - ${(gridSize - 1) * gap}px) / ${gridSize})) + (${r} * ${gap}px))`;
            
            boardElement.appendChild(tab);
        }
    } else {
        // بازگردانی مارجین به حالت عادی در صورتی که این ویژگی خاموش باشد
        boardElement.style.marginRight = ""; 
    }


}

async function handleTileClick(index) {
    if (isGameWon) return;
 if (typeof isTutorialActive !== 'undefined' && isTutorialActive) {
        const currentStepData = TUTORIAL_STEPS[currentLevelIndex]?.[currentTutorialStep];
        if (!currentStepData || !currentStepData.requireAction) {
            return;
        }
        if (currentStepData.handAnim && currentStepData.handAnim.fromIndex !== index) {
            return; 
        }
    }   
    if (isAnimating) {
        bufferedMoveIndex = index;
        return;
    }

    // حالت جایگذاری مهره استخراج شده
    if (placingMode && boardState[index] === "") {
        await handleTileClickForPlacing(index);
        return;
    }

    // حالت استخراج مهره
    if (extractMode && boardState[index] !== "") {
        await handleTileClickForExtraction(index);
        return;
    }

    // حالت جابجایی دو مهره
    if (swapMode) {
        await handleTileClickForSwap(index);
        return;
    }

    // +++ این سه خط را اضافه کنید تا جلوی حرکت خانه خالی گرفته شود +++
    if (boardState[index] === "") {
        return;
    }

    // حالت حرکت عادی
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

// --- توابع یکپارچه مدیریت ورودی (لمس و موس) ---
function handleInteractionStart(e, index) {
    if (interactionState.isActive || isAnimating || isGameWon || boardState[index] === "") return;
if (typeof isTutorialActive !== 'undefined' && isTutorialActive) {
        const currentStepData = TUTORIAL_STEPS[currentLevelIndex]?.[currentTutorialStep];
        // اگر در مرحله توضیحات هستیم، حرکت کاملاً قفل می‌شود
        if (!currentStepData || !currentStepData.requireAction) {
            return;
        }
        // اگر در مرحله عملی هستیم، کاربر فقط حق دارد مهره‌ای را لمس کند که در آموزش مشخص شده!
        if (currentStepData.handAnim && currentStepData.handAnim.fromIndex !== index) {
            return; 
        }
    }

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
    if (fromRow === emptyRow) { // Horizontal
        const step = (emptyCol > fromCol) ? 1 : -1;
        for (let c = fromCol; c !== emptyCol + step; c += step) path.push(fromRow * gridSize + c);
    } else if (fromCol === emptyCol) { // Vertical
        const step = (emptyRow > fromRow) ? 1 : -1;
        for (let r = fromRow; r !== emptyRow + step; r += step) path.push(r * gridSize + fromCol);
    }
    return path;
}

function animateMove(path) {
    if (path.length < 2 || isAnimating) return;
    isSessionDirty = true;
    SoundManager.play('move', 0.8);
    isAnimating = true;
    const tiles = Array.from(boardElement.querySelectorAll('.tile'));
    const clones = [];

    // مرحله ۱: برای تمام مهره‌های متحرک، یک کپی (کلون) بساز
    for (let i = 0; i < path.length - 1; i++) {
        const currentIndex = path[i];
        const nextIndex = path[i + 1];
        const currentTile = tiles[currentIndex];
        const nextTile = tiles[nextIndex];

        // --- رفع باگ فریز: پاک کردن کلاس‌های رنگی پیش از کلون گرفتن ---
        currentTile.classList.remove('correct', 'newly-correct');

// مهره اصلی را مخفی می‌کنیم تا کلون روی آن حرکت کند
        currentTile.style.visibility = 'hidden';

        const clone = currentTile.cloneNode(true);
        
        // 🔴 رفع باگ پرش مهره در زمان آموزش:
        // جلوگیری از ارث‌بری استایل‌های !important مربوط به هایلایت آموزش
        clone.classList.remove('tutorial-highlight'); 

        clone.style.visibility = 'visible';
        clone.style.position = 'absolute';
        clone.style.left = `${currentTile.offsetLeft}px`;
        clone.style.top = `${currentTile.offsetTop}px`;
        clone.style.width = `${currentTile.offsetWidth}px`;
        clone.style.height = `${currentTile.offsetHeight}px`;
        clone.style.transition = 'transform 0.07s ease-out';
        
        // غیرفعال کردن انیمیشن CSS روی کلون برای جلوگیری از تداخل
clone.style.animation = 'none'; 
        
        // اگر در حال آموزش هستیم، مهره در حال حرکت باید بالاتر از پرده تاریک (9999) باشد
        if (typeof isTutorialActive !== 'undefined' && isTutorialActive) {
            clone.style.zIndex = '10005';
        } else {
            clone.style.zIndex = '100';
        }

        boardElement.appendChild(clone);

        const dx = nextTile.offsetLeft - currentTile.offsetLeft;
        const dy = nextTile.offsetTop - currentTile.offsetTop;

        clones.push({ clone, dx, dy });
    }

    // مرحله ۲: خانه شروع حرکت را فوراً به یک خانه خالی تبدیل کن
    const sourceTile = tiles[path[0]];
    sourceTile.textContent = '';
    
    sourceTile.style.backgroundImage = '';
    sourceTile.style.color = '';
    
    // اطمینان از حذف کامل کلاس‌های صحیح و اضافه شدن کلاس خالی
    sourceTile.classList.remove('correct', 'newly-correct'); 
    sourceTile.classList.add('empty');      
    
    sourceTile.style.visibility = 'visible';

    // مرحله ۳: انیمیشن همه کلون‌ها را همزمان اجرا کن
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
        triggerStateSave();
        // +++ اجرای کلیک ذخیره شده در صورت وجود +++
        if (bufferedMoveIndex !== null) {
            let nextIndex = bufferedMoveIndex;
            bufferedMoveIndex = null;
            handleTileClick(nextIndex);
        }
        // +++++++++++++++++++++++++++++++++++++++

    }, 70);
}



// BOARD VALIDATION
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

function checkWinCondition() {
    if (correctRows.every(isCorrect => isCorrect === true) && extractedTileLetter === null) {
        if (isGameWon) return;
        isGameWon = true;
        if (elapsedTimerInterval) clearInterval(elapsedTimerInterval);
        stopTimer();
        if (typeof clearActiveSession === 'function') clearActiveSession(currentLevelIndex);

        setTimeout(() => {
            // ۱. پخش صدای پیروزی
            SoundManager.play('win');
            
            // ۲. ذخیره وضعیت قبلی مرحله بعدی (قبل از به‌روزرسانی)
            const nextLevelNum = currentLevelNumber + 1;
            const playerData = getPlayerData();
            const wasNextLevelAlreadyUnlocked = nextLevelNum <= playerData.currentLevel;
            
            sessionStorage.setItem('was_next_level_unlocked', wasNextLevelAlreadyUnlocked.toString());
            
            // ۳. محاسبه ستاره و ذخیره در دیتابیس
            let earnedStars = 3; 

            let totalSeconds = 0;
            if (timeElapsedElement && timeElapsedElement.textContent) {
                const timeParts = timeElapsedElement.textContent.split(':');
                if (timeParts.length === 2) {
                    totalSeconds = parseInt(timeParts[0]) * 60 + parseInt(timeParts[1]);
                }
            }

            let currentSize = typeof gridSize !== 'undefined' ? gridSize : 
                             (typeof currentGridSize !== 'undefined' ? currentGridSize : 3);

            if (typeof completeLevel === 'function') {
                completeLevel(currentLevelNumber, earnedStars, totalSeconds, moves, currentSize); 
            }
            if (typeof clearActiveSession === 'function') clearActiveSession(currentLevelIndex);

            // فعال کردن افکت کاغذ رنگی برای هر دو حالت
            if (window.ConfettiSystem) window.ConfettiSystem.start();

            // --- بررسی هوشمند مرحله آخر ---
            const isLastLevel = (currentLevelNumber === LEVELS_CONFIG.length);

            if (isLastLevel) {
                // اگر مرحله آخر است، کل کادر دکمه ریست نامرئی شود تا فقط دایره خالی نماند
                if (resetBtn) {
                    resetBtn.style.opacity = '0.5'; // کمرنگ شدن دکمه
                    resetBtn.style.pointerEvents = 'none'; // غیرفعال شدن کلیک
                }                
                setTimeout(() => {
                    if (window.ConfettiSystem) window.ConfettiSystem.stop();
                    window.navigateTo('main.html');
                }, 4000); 
            } else {
                // اگر مرحله آخر نیست
                modalWinMoves.textContent = moves;
                modalWinTime.textContent = timeElapsedElement.textContent;
                if (winModal) winModal.classList.add('active');
    if (window.showAdlyInSlot) window.showAdlyInSlot('adly-win-slot');
                if (nextLevelBtn) nextLevelBtn.style.display = 'none';
                if (resetBtn) resetBtn.parentElement.style.visibility = 'hidden';
            }

        }, 350);
    }
}


 


function updateMoves() {
    movesCountElement.textContent = moves;
    if (moveLimit) {
        const remaining = moveLimit - moves;
        movesRemainingElement.textContent = remaining;
        if (remaining <= 0 && !isGameWon) gameOver(_t("game.outOfMoves"));
    }
}

function startTimer() {
    stopTimer();
    timerInterval = setInterval(() => {
        timeRemaining--;
        timeRemainingElement.textContent = timeRemaining;
        if (timeRemaining <= 0) {
            stopTimer();
            gameOver(_t("game.timeUp"));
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
    if (typeof clearActiveSession === 'function') clearActiveSession(currentLevelIndex);
    if (typeof SoundManager !== 'undefined') SoundManager.play('lose', 0.9);
    loseReasonText.textContent = message;
    loseModal.classList.add('active');
    if (window.showAdlyInSlot) window.showAdlyInSlot('adly-lose-slot');
}


// تابع ایجاد افکت پرتاب سکه‌ها به هوا (با آیکون FontAwesome)
function createCoinParticles(x, y) {
    for (let i = 0; i < 4; i++) {
        const coin = document.createElement('div');
        // استفاده از FontAwesome بجای ایموجی
        coin.innerHTML = '<img src="assets/icons/coin.webp" style="width:22px; height:22px; object-fit:contain; vertical-align:middle;" alt="سکه">';
        coin.className = 'flying-coin';
        coin.style.color = '#ffd54f'; // طلایی کردن آیکون
        
        const offsetX = (Math.random() - 0.5) * 50;
        coin.style.left = (x + offsetX) + 'px';
        coin.style.top = y + 'px';
        coin.style.animationDelay = (Math.random() * 0.1) + 's';
        
        document.body.appendChild(coin);
        setTimeout(() => coin.remove(), 1000);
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

    isSessionDirty = true;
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
    triggerStateSave();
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
    isSessionDirty = true;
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
            triggerStateSave();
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
    isSessionDirty = true;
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
        // محاسبه دقیق جابجایی از مرکز به مرکز
        const dx = (targetRect.left + targetRect.width / 2) - (startRect.left + startRect.width / 2);
        const dy = (targetRect.top + targetRect.height / 2) - (startRect.top + startRect.height / 2);
        
        // اضافه کردن ضریب مقیاس (Scale) برای تغییر سایز نرم مهره حین حرکت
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
            triggerStateSave();
        }, { once: true });
    });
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
// --- تابع اصلی راهنمای چرخشی ---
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
    isSessionDirty = true;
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
// --- اتصال Event Listeners ---
resetBtn.addEventListener('click', () => {
    if (isAnimating) return; 
    isAnimating = true;
    boardElement.style.pointerEvents = 'none';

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

    if (typeof clearActiveSession === 'function') clearActiveSession(currentLevelIndex);
    initGame();

    const newTiles = Array.from(boardElement.children);
    const usedOldIndices = new Set();
    const tilesToAnimate = [];
    const newEmptyTiles = [];

    newTiles.forEach(newTile => {
        if (newTile.classList.contains('empty')) {
            newTile.style.boxShadow = 'none';
            
            // تغییر اول: سرعت انیمیشن ظاهر شدن به 0.25 ثانیه کاهش یافت (سریع‌تر شد)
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

    void boardElement.offsetWidth;

    if (typeof SoundManager !== 'undefined') SoundManager.play('swap-move', 1);

    tilesToAnimate.forEach(newTile => {
        newTile.style.transition = 'transform 0.6s cubic-bezier(0.25, 0.8, 0.25, 1)';
        newTile.style.transform = 'translate3d(0, 0, 0)';

        newTile.addEventListener('transitionend', () => {
            newTile.style.zIndex = '';
            newTile.style.transition = '';
            newTile.style.transform = '';
        }, { once: true });
    });

    // تغییر دوم: زمان شروع ظاهر شدن سایه از 450 به 300 میلی‌ثانیه کاهش یافت (زودتر شروع می‌شود)
    setTimeout(() => {
        newEmptyTiles.forEach(tile => {
            tile.style.boxShadow = ''; 
        });
    }, 300); 

    // تغییر سوم: زمان پایان کل عملیات و آزادسازی قفل صفحه متناسب با تغییرات بالا تنظیم شد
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
}nextLevelBtn.addEventListener('click', () => {
    if (currentLevelNumber < LEVELS_CONFIG.length) {
        localStorage.setItem('currentLevelId', currentLevelNumber + 1);
        window.navigateTo('game.html');
    } else {
        // اگر تمام مراحل تمام شده بود، برگردد به نقشه
        alert(_t("game.allLevelsAlert"));
        window.navigateTo('map.html');
    }
});

if (swapBtn) swapBtn.addEventListener("click", () => {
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
let toastTimeout = null; // برای مدیریت زمان نمایش
let hideTimeout = null;  // برای مدیریت زمان انیمیشن بسته شدن

function showToast(msg, duration = 1500) {
    // ۱. لغو کردن تمامی تایمرهای قبلی
    if (toastTimeout) clearTimeout(toastTimeout);
    if (hideTimeout) clearTimeout(hideTimeout);

    // ۲. بررسی می‌کنیم آیا توست در حال نمایش است یا خیر
    if (messageElement.classList.contains('show')) {
        // بستن اضطراری توست قبلی
        messageElement.classList.remove('show');
        
        // ۳. صبر می‌کنیم تا انیمیشنِ بسته شدنِ توست قبلی تمام شود (مثلاً ۳۰۰ میلی‌ثانیه)
        // این کار از تغییر ناگهانی متن جلوگیری می‌کند
        hideTimeout = setTimeout(() => {
            messageElement.innerHTML = msg;
            messageElement.classList.add('show');
            
            // تنظیم تایمر برای توست جدید
            toastTimeout = setTimeout(() => {
                messageElement.classList.remove('show');
            }, duration);
            
        }, 300); // این عدد باید برابر با زمان `transition` در CSS شما باشد
        
    } else {
        // ۴. اگر توستی در حال نمایش نبود، روال عادی را طی کن
        messageElement.innerHTML = msg;
        messageElement.classList.add('show');
        
        toastTimeout = setTimeout(() => {
            messageElement.classList.remove('show');
        }, duration);
    }
}

modalNextBtn.addEventListener('click', () => {
    const nextLevelNum = currentLevelNumber + 1;
    const wasAlreadyUnlocked = sessionStorage.getItem('was_next_level_unlocked') === 'true';
    // ۱. منطق رفتن به مرحله بعد را در یک تابع می‌ریزیم
    const proceedToNext = () => {
        if (wasAlreadyUnlocked) {
            localStorage.setItem('currentLevelId', nextLevelNum);
            window.navigateTo('game.html');
        } else {
            localStorage.setItem('just_unlocked_level', nextLevelNum);
            window.navigateTo('map.html');
        }
        sessionStorage.removeItem('was_next_level_unlocked');
    };

    // ۲. قبل از انتقال، چک می‌کنیم آیا نوبت نمایش تبلیغ آفلاین رسیده است یا خیر
    if (window.AdManager) {
        window.AdManager.triggerAdIfNeeded(proceedToNext);
    } else {
        proceedToNext();
    }
});

// عملکرد دکمه "تلاش مجدد" در مودال شکست
modalRetryBtn.addEventListener('click', () => {
    const proceedToRetry = () => {
        loseModal.classList.remove('active');
        resetBtn.click(); 
    };
    
    // بررسی تبلیغ قبل از شروع مجدد
    if (window.AdManager) {
        window.AdManager.triggerAdIfNeeded(proceedToRetry);
    } else {
        proceedToRetry();
    }
});

// رفتن به نقشه از طریق دکمه خروج بالای صفحه (خروج اختیاری وسط بازی تبلیغ ندارد تا کاربر کلافه نشود)
if (exitBtn) {
    exitBtn.addEventListener('click', () => {
        window.navigateTo('map.html');
    });
}

// رفتن به نقشه از طریق مودال باخت
if (modalMapBtn) {
    modalMapBtn.addEventListener('click', () => {
        const proceedToMap = () => {
            window.navigateTo('map.html');
        };
        
        // بررسی تبلیغ قبل از بازگشت به نقشه
        if (window.AdManager) {
            window.AdManager.triggerAdIfNeeded(proceedToMap);
        } else {
            proceedToMap();
        }
    });
}
// ایجاد دیکشنری نام‌های فارسی برای دسته‌بندی‌ها
const categoryNames = new Proxy({}, {
        get(_, prop) {
            return typeof I18n !== 'undefined' ? I18n.getCategoryName(String(prop)) : String(prop);
        }
    });

function renderMissionUI(isStrict) {
    if (currentScenario === "picture_puzzle") return;
    const targetsContainer = document.getElementById("mission-targets");
    
    targetsContainer.innerHTML = "";
    for (const [category, data] of Object.entries(missionProgress)) {
        const icon = categoryIcons[category] || "🎯";
        const catName = categoryNames[category] || _t("categories.unknown"); // گرفتن نام فارسی
        
        // انتقال onclick به دیو (div) اصلی تا روی کل کادر اعمال شود
        targetsContainer.innerHTML += `
            <div id="mission-${category}" onclick="showToast('${catName}', 2000)" style="cursor: pointer;">
                <!-- یک نگهدارنده خنثی برای جلوگیری از تداخل CSS های قبلی -->
                <b style="position: relative; display: inline-flex; font-weight: normal; margin-left: 4px;">
                    ${icon}
                    <!-- استایل دایره علامت سؤال با تم طلایی-چوبی -->
                    <!-- <i style="position: absolute;top: -9px;right: -13px;background: #ffffff;color: #755637;border-radius: 30%;font-size: 11px;width: 15px;height: 15px;display: flex;align-items: center;justify-content: center;font-weight: 900;box-shadow: 0 1px 2px rgba(0,0,0,0.8);font-family: Arial, sans-serif;z-index: 2;font-style: normal;">?</i> -->

                </b>
                <span id="mission-count-${category}">${data.found}/${data.total}</span>
            </div>`;
    }
}
function updateMissionProgress(foundWord) {
    if (currentScenario === "picture_puzzle") return; 
    for (const [category, data] of Object.entries(missionProgress)) {
        if (data.words.includes(foundWord)) {
            data.found += 1; 
            const countEl = document.getElementById(`mission-count-${category}`);
            if (countEl){
                countEl.innerText = `${data.found}/${data.total}`;
                countEl.classList.remove("anim-update");
                void countEl.offsetWidth; // ری‌استارت کردن انیمیشن
                countEl.classList.add("anim-update");


            }

            if(data.found === data.total) {
                const missionEl = document.getElementById(`mission-${category}`);
                if (missionEl) {
                    missionEl.style.opacity = "0.6";
                }
            }
            break;
        }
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
            if (typeof SoundManager !== 'undefined') SoundManager.play('click', 0.6); // ولوم 0.6 تا خیلی گوش‌خراش نشه
        });
    }
});



// --- سیستم کاغذ رنگی (Confetti Engine) ---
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
        window.navigateTo('map.html');
    };

    // تابع کمکی برای ریدایرکت
    const redirectToMap = () => {
        window.navigateTo('map.html');
    };

    // ۱. بررسی و مدیریت دکمه فیزیکی در حالت موبایل (Capacitor)
    if (typeof Capacitor !== 'undefined' && Capacitor.Plugins && Capacitor.Plugins.App) {
        Capacitor.Plugins.App.addListener('backButton', () => {
            if (closeShopModalIfOpen()) return;
            redirectToMap();
        });
    }

    // ۲. مدیریت دکمه بازگشت مرورگر در حالت وب
    // برای اینکه در وب هم با زدن دکمه بک مرورگر به map.html هدایت شود
    window.addEventListener('popstate', (event) => {
        if (closeShopModalIfOpen()) {
            history.pushState(null, '', window.location.href);
            return;
        }
        redirectToMap();
    });

    // نکته مهم برای وب: برای اینکه رویداد popstate به درستی فایر شود،
    // باید وضعیت فعلی را به تاریخچه مرورگر اضافه کنیم.
    if (typeof Capacitor === 'undefined' || !Capacitor.isNativePlatform?.()) {
        history.pushState(null, '', window.location.href);
    }
}

// فراخوانی تابع در زمان لود شدن صفحه
document.addEventListener('DOMContentLoaded', () => {
    setupBackButtonHandler();
});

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
        // انیمیشن را مستقیماً به سمت موجودی واقعی دیتابیس هدایت کن
        animateValue(coinDisplay, newData.coins, 400);
    }
    
    if (typeof SoundManager !== 'undefined') SoundManager.play('coin_back', 0.5);

    // اجرای انیمیشن معکوس سکه‌ها از دکمه به سمت هوا
    const rect = btnElement.getBoundingClientRect();
    createCoinParticles(rect.left + rect.width / 2 - 10, rect.top);
}

// ==========================================
// --- موتور آموزش تعاملی (Tutorial Engine) ---
// ==========================================

const tutorialOverlay = document.getElementById('tutorial-overlay');
const tutorialDialog = document.getElementById('tutorial-dialog');
const tutorialTitle = document.getElementById('tutorial-title');
const tutorialMessage = document.getElementById('tutorial-message');
const tutorialNextBtn = document.getElementById('tutorial-next-btn');
const tutorialHand = document.getElementById('tutorial-hand');
const tutorialIcon = document.getElementById('tutorial-icon');

let currentTutorialStep = 0;
let isTutorialActive = false;

// گام‌های آموزش بر اساس زبان فعال
const TUTORIAL_STEPS = new Proxy({}, {
    get(_, prop) {
        const idx = Number(prop);
        if (Number.isNaN(idx) || typeof I18n === 'undefined') return undefined;
        const cfg = I18n.getTutorialConfig(idx);
        return cfg && Array.isArray(cfg.steps) ? cfg.steps : undefined;
    }
});

function startTutorial(levelIndex) {
    if (!TUTORIAL_STEPS[levelIndex]) return; // اگر آموزشی نداشت خارج شو
    
    // اگر کاربر قبلا حرکت کرده یعنی آموزش رو دیده، پس لغو کن
    if (moves > 0 || timeElapsed > 5) return; 

    isTutorialActive = true;
    currentTutorialStep = 0;
    tutorialOverlay.classList.remove('hidden-element');
    
    // تایمر رو متوقف کن تا کاربر استرس نگیره
    stopTimer(); 
    if (elapsedTimerInterval) clearInterval(elapsedTimerInterval);

    setTimeout(() => {
        tutorialOverlay.classList.add('active');
        playTutorialStep(levelIndex, currentTutorialStep);
    }, 100);
}

function playTutorialStep(levelIndex, stepIndex) {
    // 🔴 حل مشکل اصلی: آپدیت کردن متغیر سراسری مرحله فعلی
    currentTutorialStep = stepIndex; 

    clearTutorialHighlights();
    tutorialHand.classList.add('hidden-element');
    tutorialHand.style.animation = 'none';

    const stepData = TUTORIAL_STEPS[levelIndex][stepIndex];
    
    // اگر مرحله‌ای وجود نداشت، یعنی آموزش تمام شده است
    if (!stepData) {
        endTutorial();
        return;
    }

    // تنظیم متون
    tutorialTitle.textContent = stepData.title;
    tutorialMessage.textContent = stepData.msg;
    tutorialIcon.src = stepData.icon;

    // تنظیم مکان هوشمند جعبه دیالوگ و هایلایت‌ها
// ۱. روشن کردن تارگت (در صورت وجود)
    if (stepData.target) {
        let el = document.querySelector(stepData.target);
        if (el) {
            el.classList.add('tutorial-highlight');
        }
    }

    // ۲. تنظیم مکان عمودی دیالوگ (هوشمند)
    if (stepData.dialogPos === "bottom") {
        tutorialDialog.style.top = "68%"; // انتقال دیالوگ به پایین صفحه برای جلوگیری از تداخل
    } else if (stepData.dialogPos === "top") {
        tutorialDialog.style.top = "15%"; // انتقال دیالوگ به بالا
    } else if (stepData.target) {
        let el = document.querySelector(stepData.target);
        if (el) {
            const rect = el.getBoundingClientRect();
            tutorialDialog.style.top = (rect.bottom + 20) + "px";
        }
    } else if (stepData.requireAction) {
        tutorialDialog.style.top = "15%"; 
    } else {
        tutorialDialog.style.top = "30%";
    }

    // بررسی اینکه آیا این مرحله نیاز به حرکت کاربر دارد یا خیر
    if (stepData.requireAction) {
        tutorialNextBtn.style.display = 'none'; // مخفی کردن دکمه "فهمیدم"
        
        // نمایش انیمیشن دست
        if (stepData.handAnim) {
            setupHandAnimation(stepData.handAnim.fromIndex, stepData.handAnim.toIndex);
        }
    } else {
        tutorialNextBtn.style.display = 'block';
        tutorialNextBtn.onclick = () => {
            if(typeof SoundManager !== 'undefined') SoundManager.play('click', 0.5);
            // رفتن به مرحله بعدی
            playTutorialStep(levelIndex, currentTutorialStep + 1);
        };
    }
}

function setupHandAnimation(fromIndex, toIndex) {
    const fromEl = boardElement.children[fromIndex];
    const toEl = boardElement.children[toIndex];
    
    if(!fromEl || !toEl) return;

// ۱. روشن کردن مهره‌ی مبدأ و خانه مقصد
    fromEl.classList.add('tutorial-highlight');
    fromEl.style.zIndex = "10005"; 

    // بیرون آوردن خانه مقصد (جای خالی) از زیر تاریکی
    toEl.classList.add('tutorial-highlight');
    toEl.style.zIndex = "10005";

    tutorialHand.classList.remove('hidden-element');
    
    // ۲. محاسبه‌ی دقیق مختصات مهره‌های مبدأ و مقصد
    const startRect = fromEl.getBoundingClientRect();
    const endRect = toEl.getBoundingClientRect();

    // ۳. ایجاد استایل‌های داینامیک برای انیمیشن دست
    const styleId = 'tutorial-hand-style';
    let oldStyle = document.getElementById(styleId);
    if(oldStyle) oldStyle.remove();

    const style = document.createElement('style');
    style.id = styleId;
    
    // تعریف انیمیشن که مستقیماً بر اساس مختصاتِ محاسبه‌شده حرکت می‌کند
    // در این روش، مختصاتِ انیمیشن دقیقاً روی مرکزِ مهره‌ها تنظیم می‌شود
    style.innerHTML = `
        @keyframes slideHand {
            0% { 
                transform: translate(${startRect.left + startRect.width / 2}px, ${startRect.top + startRect.height / 2}px) scale(1.2); 
                opacity: 0; 
                transform-origin: center center;
            }
            20% { 
                transform: translate(${startRect.left + startRect.width / 2}px, ${startRect.top + startRect.height / 2}px) scale(1); 
                opacity: 1; 
                transform-origin: center center;
            }
            80% { 
                transform: translate(${endRect.left + endRect.width / 2}px, ${endRect.top + endRect.height / 2}px) scale(1); 
                opacity: 1; 
                transform-origin: center center;
            }
            100% { 
                transform: translate(${endRect.left + endRect.width / 2}px, ${endRect.top + endRect.height / 2}px) scale(1.2); 
                opacity: 0; 
                transform-origin: center center;
            }
        }
    `;
    document.head.appendChild(style);

    // ۴. اعمال انیمیشن به اِلمان دست و تنظیمِ دیگر ویژگی‌های CSS برای هماهنگی بهتر
    tutorialHand.style.animation = 'slideHand 2.5s infinite ease-in-out';
    tutorialHand.style.position = 'fixed';
    tutorialHand.style.top = '0';
    tutorialHand.style.left = '0';
    // تنظیمِ transform-origin برای اینکه انیمیشن دقیقاً از مرکز مهره شروع شود
    tutorialHand.style.transformOrigin = 'center center'; 
}

function clearTutorialHighlights() {
    document.querySelectorAll('.tutorial-highlight').forEach(el => {
        el.classList.remove('tutorial-highlight');
        el.style.zIndex = "";
    });
}

function endTutorial() {
    isTutorialActive = false;
    tutorialOverlay.classList.remove('active');
        tutorialHand.classList.add('hidden-element');

    setTimeout(() => {
        tutorialOverlay.classList.add('hidden-element');
        clearTutorialHighlights();
        
        // از سرگیری تایمرها
        if (timeLimit) startTimer();
        elapsedTimerInterval = setInterval(() => {
            timeElapsed++;
            let minutes = Math.floor(timeElapsed / 60);
            let seconds = timeElapsed % 60;
            if(timeElapsedElement) timeElapsedElement.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
            triggerStateSave();
        }, 1000);

    }, 400);
}

// گوش دادن به حرکت مهره برای اتمام گام عملی آموزش
// گوش دادن به حرکت مهره برای اتمام گام عملی آموزش
const originalAnimateMove = animateMove;
animateMove = function(path) {
    originalAnimateMove(path);
    
    // اگر آموزش فعال بود و کاربر حرکتی انجام داد
    if (isTutorialActive) {
        const steps = TUTORIAL_STEPS[currentLevelIndex];
        const currentStepData = steps[currentTutorialStep];

        // بررسی می‌کنیم که آیا گام فعلی از کاربر حرکت می‌خواسته است؟
        if (currentStepData && currentStepData.requireAction) {
            
            // اگر هنوز گام‌های دیگری در آموزش باقی مانده است
            if (currentTutorialStep < steps.length - 1) {
                // مخفی کردن موقت دست راهنما برای ترانزیشن نرم‌تر
                tutorialHand.classList.add('hidden-element');
                
                // رفتن به گام بعدی آموزش (پشتیبانی از آموزش چند حرکتی)
                setTimeout(() => {
                    playTutorialStep(currentLevelIndex, currentTutorialStep + 1);
                }, 250); // کمی تاخیر تا انیمیشن حرکت مهره روی صفحه تمام شود
                
            } else {
                // اگر آخرین گام بود، آموزش را کامل ببند
                endTutorial(); 
                
                if (currentLevelIndex === 0) {
                    // تشویق فاز 1
                    setTimeout(() => showToast(_t("game.tutorialSuccess1"), 3000), 1000);
                } else if (currentLevelIndex === 3) {
                    // تشویق فاز 2
                    setTimeout(() => showToast(_t("game.tutorialSuccess2"), 3000), 1000);
                }
            }
        }
    }
};

initGame();