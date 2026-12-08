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
    },
    bindBack: function(handler) {
        const app = this.getApp();
        if (!app || !app.BackButton) return;
        const host = window.parent || window;
        if (host.__eitaaBackHandler && typeof app.BackButton.offClick === 'function') {
            app.BackButton.offClick(host.__eitaaBackHandler);
        }
        host.__eitaaBackHandler = handler;
        app.BackButton.onClick(handler);
    }
};

// map.js - Final Version with 3 Animation Scenarios & Real Game Data
if (typeof SoundManager !== 'undefined') {
    SoundManager.init();
}
document.addEventListener("DOMContentLoaded", () => {
    const mapContainer = document.getElementById("map-container");
    const coinDisplay = document.getElementById("coin-display");

    if (!mapContainer) return;
    mapContainer.innerHTML = ''; 

    // دریافت اطلاعات بازیکن
    const playerData = getPlayerData();
    if (coinDisplay) {
        coinDisplay.innerText = playerData.coins || 0;
    }

const backBtn = document.getElementById('back-btn');

if (backBtn) {
    backBtn.addEventListener('click', () => {
        if (typeof SoundManager !== 'undefined') SoundManager.play('click', 0.6);
        if (window.EitaaController) window.EitaaController.hideBack();
        window.navigateTo('main.html');
    });
}


    const totalLevelsAvailable = typeof LEVELS_CONFIG !== 'undefined' ? LEVELS_CONFIG.length : 86;
    const boardsConfig = [
        { rows: 3, cols: 3 }, 
        { rows: 4, cols: 4 }, 
        { rows: 5, cols: 5 },
        { rows: 6, cols: 6 }
    ];

    let currentLevelIndex = 1;
    let globalRowIndex = 0;

    // بررسی آیا مرحله‌ای به تازگی باز شده تا انیمیشن‌ها را تنظیم کنیم
    const unlockedLevelIdStr = localStorage.getItem('just_unlocked_level');
    const justUnlockedLvlNum = unlockedLevelIdStr ? parseInt(unlockedLevelIdStr) : null;
    const wonLevelNum = justUnlockedLvlNum ? justUnlockedLvlNum - 1 : null;



    boardsConfig.forEach(boardConfig => {
        const boardDiv = document.createElement('div');
        boardDiv.className = `map-board board-${boardConfig.cols}x${boardConfig.cols}`;
        boardDiv.style.position = 'relative'; 
        
        let isBoardCompletelyLocked = true; 

        for (let r = 0; r < boardConfig.rows; r++) {
            let rowLevels = [];
            
            // +++ منطق هوشمند برای جدول ۶ در ۶ +++
            if (boardConfig.cols === 6) {
                if (r === 0) {
                    // ردیف اول: ۶ مرحله عادی
                    for (let c = 0; c < 6; c++) {
                        if (currentLevelIndex <= totalLevelsAvailable) rowLevels.push(currentLevelIndex);
                        currentLevelIndex++;
                    }
                } else if (r === 1) {
                    // ردیف دوم: فقط ۱ مرحله (باس نهایی) قرار می‌گیرد
                    if (currentLevelIndex <= totalLevelsAvailable) rowLevels.push(currentLevelIndex);
                    currentLevelIndex++;
                }
                // ردیف‌های ۲ تا ۵ خالی می‌مانند چون مرحله هفتم همه فضا را اشغال می‌کند
            } 
            // +++ منطق عادی برای جداول ۳×۳، ۴×۴ و ۵×۵ +++
            else {
                for (let c = 0; c < boardConfig.cols; c++) {
                    if (currentLevelIndex <= totalLevelsAvailable) {
                        rowLevels.push(currentLevelIndex);
                    }
                    currentLevelIndex++;
                }
            }

            let completedCount = 0;
            rowLevels.forEach(lvl => {
                const levelData = playerData.levels[lvl];
                if (levelData && levelData.completed) {
                    completedCount++;
                }
            });
            
            // اگر مرحله پیروز شده در این ردیف است، فعلاً آن را کامل فرض نمی‌کنیم تا با انیمیشن سبز شود (سناریو 2 و 3)
            let renderAsFullyCompleted = (rowLevels.length > 0 && completedCount === rowLevels.length);
            if (wonLevelNum && rowLevels.includes(wonLevelNum)) {
                renderAsFullyCompleted = false; 
            }

            rowLevels.forEach((lvl, colIndex) => {
                const node = document.createElement('a');
                node.className = 'level-node';
                // +++ اگر این مرحله، گره هفتم از بورد 6x6 است، کلاس غول‌پیکر را به آن بده +++
                if (boardConfig.cols === 6 && r === 1 && colIndex === 0) {
                    node.classList.add('boss-node');
                }
                
                // اضافه کردن اتریبیوت های کمکی برای پیدا کردن راحت ردیف و ستون در انیمیشن
                node.setAttribute('data-level', lvl);
                node.setAttribute('data-row', globalRowIndex);
                node.setAttribute('data-is-last-in-row', colIndex === rowLevels.length - 1 ? 'true' : 'false');
                
                const levelData = playerData.levels[lvl];
                const isActuallyUnlocked = lvl <= playerData.currentLevel;
                const isCompleted = levelData && levelData.completed;

                const renderAsLocked = !isActuallyUnlocked || (lvl === justUnlockedLvlNum);

                if (isActuallyUnlocked && lvl !== justUnlockedLvlNum) {
                    isBoardCompletelyLocked = false; 
                }

                let innerHTML = `<span>${lvl}</span>`;
                
                if (renderAsLocked) {
                    node.classList.add('locked');
                    innerHTML = `<img src="assets/icons/lock.webp" alt="locked" class="node-lock">`;
                } else {
                    if (isCompleted) {
                        if (renderAsFullyCompleted) {
                            node.style.backgroundImage = "url('assets/tile-correct-bg.webp')";
                            node.style.color = '#103306';
                            node.style.textShadow = "-1px -1px 2px rgba(0, 0, 0, 0.5), 1px 1px 1px rgba(255, 255, 255, 0.4)";
                        } else {
                            if (globalRowIndex % 3 === 0) {
                                node.style.backgroundImage = "url('assets/red-tile-bg.webp')";
                                node.style.color = '#4f0c00'; 
                            } else if (globalRowIndex % 3 === 1) {
                                node.style.backgroundImage = "url('assets/purple-tile-bg.webp')";
                                node.style.color = '#32005dff'; 
                            } else if (globalRowIndex % 3 === 2) {
                                node.style.backgroundImage = "url('assets/blue-tile-bg.webp')";
                                node.style.color = '#000640'; 
                            }
                        }
                    } else {
                        node.style.backgroundImage = "url('assets/tile-bg.webp')";
                        node.style.color = '#3e2723';
                    }
                }

                // ✅ صحیح: رویداد کلیک به همه گره‌ها اختصاص داده می‌شود (بعد از بسته شدن if و else)
                node.addEventListener('click', (e) => {
                    e.preventDefault(); // جلوگیری از رفتارهای پیش‌فرض
                    
                    if(node.classList.contains('locked')) {
                        if (typeof SoundManager !== 'undefined') SoundManager.play('error', 0.8); 
                        return;
                    }
                    
                    // <--- پخش صدای کلیک فقط برای مرحله‌های باز شده --->
                    if (typeof SoundManager !== 'undefined') SoundManager.play('click', 0.6);
                    
                    // ذخیره اطلاعات در LocalStorage
                    localStorage.setItem('activeGameMode', 'campaign');
                    localStorage.setItem('currentLevelId', lvl); 
                    
                    // انتقال با جاوا اسکریپت
                    window.navigateTo('game.html');
                });

                node.innerHTML = innerHTML;
                boardDiv.appendChild(node);
            });
            globalRowIndex++;
        }

        // کاور قفل: اگر بورد قفل باشد یا مرحله تازه باز شده اولین مرحله این بورد باشد، کاور اضافه می‌شود (برای سناریو 3)
        if (isBoardCompletelyLocked && (boardConfig.cols === 4 || boardConfig.cols === 5 || boardConfig.cols === 6)) {
            const cover = document.createElement('div');
            cover.className = 'board-locked-cover';
            cover.innerHTML = `
                <img src="assets/icons/lock.webp" alt="locked" class="big-lock">
                <div class="lock-text">${boardConfig.cols}x${boardConfig.cols}</div>
            `;
            cover.addEventListener('click', () => {
                if (typeof SoundManager !== 'undefined') SoundManager.play('error', 0.8, 0.7);
            });
            boardDiv.appendChild(cover);
        }

if (boardDiv.children.length > 0) {
            mapContainer.appendChild(boardDiv);
        }
    });

    // =========================================================
    // اسکرول فوری به مکان مناسب در همان لحظه اول لود (بدون پرش)
    // =========================================================
    const targetScrollLevel = wonLevelNum ? wonLevelNum : playerData.currentLevel;
    setTimeout(() => {
        const targetNode = document.querySelector(`.level-node[data-level="${targetScrollLevel}"]`);
        if (targetNode) {
            // behavior: 'auto' باعث اسکرول درجا و بدون انیمیشن می‌شود
            targetNode.scrollIntoView({ behavior: 'auto', block: 'center' });
        }
    }, 0);
    // =========================================================

    // =========================================================================
    // اجرای سناریوهای انیمیشن (خارج از حلقه ساخت، پس از رندر کامل صفحه)
    // =========================================================================
    setTimeout(() => {
        if (justUnlockedLvlNum) {
            const wonNode = document.querySelector(`.level-node[data-level="${wonLevelNum}"]`);
            const nextNode = document.querySelector(`.level-node[data-level="${justUnlockedLvlNum}"]`);
            
            if (wonNode && nextNode) {
                // (اسکرول نرم حذف شد تا با اسکرول فوری تداخل نداشته باشد)
                
                const rowId = wonNode.getAttribute('data-row');
                const nodesInRow = Array.from(document.querySelectorAll(`.level-node[data-row="${rowId}"]`));
                const isLastInRow = wonNode.getAttribute('data-is-last-in-row') === 'true';
                
                const nextBoard = nextNode.closest('.map-board');
                const boardCover = nextBoard ? nextBoard.querySelector('.board-locked-cover') : null;

                // تابع کمکی برای اجرای انیمیشن زیبای آنلاک روی خود مرحله بعدی
                const unlockNextNode = () => {
                    if (typeof SoundManager !== 'undefined') SoundManager.play('level_unlock', 0.9);
                    nextNode.classList.remove('locked');
                    nextNode.classList.add('unlocking');
                    nextNode.style.position = 'relative';
                    nextNode.style.zIndex = '10000';
                    nextNode.innerHTML = `<span>${justUnlockedLvlNum}</span>`;
                    nextNode.style.backgroundImage = "url('assets/tile-bg.webp')";
                    nextNode.style.color = '#3e2723';
                    
                    // غیرفعال کردن کلیک حین انیمیشن
                    nextNode.style.pointerEvents = 'none'; 
                    setTimeout(() => { nextNode.style.pointerEvents = 'auto'; }, 1200);
                };
if (isLastInRow) {
    // --- تنظیمات پاداش اقتصاد بازی بر اساس ابعاد جدول ---
    let coinReward = 0;
    const rowSize = nodesInRow.length; 

    switch (rowSize) {
        case 3: coinReward = 100; break;
        case 4: coinReward = 150; break;
        case 5: coinReward = 200; break;
        case 6: coinReward = 250; break;
        default: coinReward = 50; 
    }

// ... کدهای مربوط به پاداش و ابعاد جدول ...

    const startCoins = parseInt(coinDisplay.innerText) || 0;
    const coinContainer = coinDisplay.parentElement;

    // ==========================================
    // پخش کاملاً همزمان صداها (خارج از حلقه‌ها)
    // ==========================================
    if (typeof SoundManager !== 'undefined') {
        SoundManager.play('correct', 1);
        SoundManager.play('claim', 0.4); // بدون هیچ تاخیری دقیقاً زیر صدای اول
    }
    // ==========================================

    // سناریو 2 و 3: مرحله پیروز شده، آخرین گره ردیف است.
    nodesInRow.forEach((node, index) => {
        // استایل سبز شدن
        node.style.backgroundImage = "url('assets/tile-correct-bg.webp')";
// ... ادامه کدهای شما ...
        node.style.color = '#103306';
        node.style.textShadow = "-1px -1px 2px rgba(0, 0, 0, 0.5), 1px 1px 1px rgba(255, 255, 255, 0.4)";
        node.classList.add('row-completed-pulse');

        setTimeout(() => {
            node.style.position = 'relative';
            node.style.zIndex = '10000';

            const targetRect = coinDisplay.parentElement.getBoundingClientRect();
            const nodeRect = node.getBoundingClientRect();
            const numCoins = 5; 

            for (let i = 0; i < numCoins; i++) {
                const coinElement = document.createElement('img');
                coinElement.src = 'assets/icons/coin.webp';
                coinElement.className = 'flying-coin';

                const startX = nodeRect.left + (nodeRect.width / 2) - 15;
                const startY = nodeRect.top + (nodeRect.height / 2) - 15;
                
                coinElement.style.left = `${startX}px`;
                coinElement.style.top = `${startY}px`;
                coinElement.style.transform = 'scale(0.1)';
                coinElement.style.opacity = '1';
                coinElement.style.zIndex = '9000';

                document.body.appendChild(coinElement);
                coinElement.getBoundingClientRect(); 

                // مرحله اول: پرش به بیرون
                const scatterX = startX + (Math.random() - 0.5) * 130; 
                const scatterY = startY - (Math.random() * 60 + 50);   
                
                coinElement.style.transition = 'all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)';
                coinElement.style.left = `${scatterX}px`;
                coinElement.style.top = `${scatterY}px`;
                coinElement.style.transform = `scale(1.2) rotate(${Math.random() * 360}deg)`;

                // مرحله دوم: پرواز به بالا
                setTimeout(() => {
                    coinElement.style.zIndex = '9000';

                    const targetX = targetRect.left + (targetRect.width / 2) - 15;
                    const targetY = targetRect.top + (targetRect.height / 2) - 15;
                    
                    coinElement.style.transition = 'all 0.6s cubic-bezier(0.5, 0, 0.8, 0.2)';
                    coinElement.style.left = `${targetX}px`;
                    coinElement.style.top = `${targetY}px`;
                    coinElement.style.transform = 'scale(0.6) rotate(720deg)';
                    coinElement.style.opacity = '0.5';
                }, 400 + (Math.random() * 150));

                // مرحله سوم: پاک شدن و اضافه شدن به موجودی
                setTimeout(() => {
                    coinElement.remove(); 
                    
                    if (index === 0 && i === 0) {
                        coinContainer.classList.add('coin-target-pulse');
                        // زمان به 300 تغییر یافت تا انیمیشن به طور کامل و نرم به پایان برسد
                        setTimeout(() => coinContainer.classList.remove('coin-target-pulse'), 300);
                    }

                    if (index === nodesInRow.length - 1 && i === numCoins - 1) {
                        animateValue(coinDisplay, startCoins, startCoins + coinReward, 1000);
                        updateCoins(coinReward);
                    }
                }, 1150);
            }

            setTimeout(() => { node.style.zIndex = ''; }, 1300);

        }, 50); 
    });

// ... ادامه کدهای قفل‌گشایی مرحله بعد ...

    // ادامه کدهای قبلی برای باز کردن قفل مرحله بعدی و حذف پالس
    setTimeout(() => {
        nodesInRow.forEach(n => n.classList.remove('row-completed-pulse'));

        if (boardCover && boardCover.style.display !== 'none') {
            boardCover.classList.add('unlocking');
            if (typeof SoundManager !== 'undefined') SoundManager.play('board_unlock', 0.8);
            setTimeout(() => {
                boardCover.style.display = 'none';
                unlockNextNode(); 
            }, 1000); 
        } else {
            unlockNextNode();
        }
    }, 800 + (nodesInRow.length * 200)); // صبر می‌کنیم تا پرواز سکه‌ها تمام شود
} else {
                    // سناریو 1: مرحله پیروز شده، در وسط ردیف است
                    setTimeout(() => {
                        unlockNextNode();
                    }, 400); // تاخیر کوتاه جهت زیبایی بصری
                }

// --- بررسی برای باز شدن مرحله جدید در بازی آزاد ---
                const milestones = {
                    9: { size: 3, name: '3×3' },
                    25: { size: 4, name: '4×4' },
                    50: { size: 5, name: '5×5' },
                    81: { size: 6, name: '6×6' }
                };

                // --- بررسی برای نمایش مودال امتیازدهی (مراحل 13، 17، 21) ---
                const ratingMilestones = [3, 6, 13, 17, 21];

                if (milestones[wonLevelNum]) {
                    const unlockedData = milestones[wonLevelNum];
                    setTimeout(() => {
                        showUnlockModal(unlockedData);
                    }, 3200); 
                } else if (ratingMilestones.includes(justUnlockedLvlNum)) {
                    setTimeout(() => {
                        if (window.openRatingModal) window.openRatingModal();
                    }, 1500);
                }
                // ----------------------------------------------------
                // تمیز کردن لاگ تا در رفرش‌های بعدی انیمیشن تکرار نشود
                localStorage.removeItem('just_unlocked_level');
            }
        }
    }, 400); // تاخیر اولیه برای اطمینان از رندر کامل DOM و اتمام اسکرول نرم
});




// تابع کمکی برای شمارش انیمیشنی اعداد سکه
function animateValue(obj, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        // محاسبه نرم مقدار
        obj.innerHTML = Math.floor(progress * (end - start) + start);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}


function setupBackButtonHandler() {
    let isForceExiting = false;

    const ensureShowBack = () => {
        if (window.EitaaController) window.EitaaController.showBack();
    };
    ensureShowBack();
    window.addEventListener('pageshow', ensureShowBack);

    const redirectToMain = () => {
        if (window.EitaaController) window.EitaaController.hideBack();
        window.navigateTo('main.html');
    };

    const handleMapBack = () => {
        const activeModals = [
            document.getElementById("install-modal"),
            document.getElementById("free-game-unlock-modal")
        ].filter(modal => modal && (modal.classList.contains("show") || modal.style.display === 'flex'));

        if (activeModals.length > 0) {
            activeModals.forEach(modal => {
                modal.classList.remove("show");
                setTimeout(() => { modal.style.display = "none"; }, 300);
            });
            if (typeof SoundManager !== 'undefined') SoundManager.play('paper_whoosh', 0.6);
            return;
        }

        if (!isForceExiting) {
            isForceExiting = true;
            redirectToMain();
        }
    };

    window.onEitaaBackButton = handleMapBack;

    window.history.replaceState({ trap: false }, '');
    window.history.pushState({ trap: true }, '');

    window.addEventListener('popstate', (event) => {
        if (isForceExiting) return;
        if (!event.state || !event.state.trap) {
            window.history.forward();
            handleMapBack();
        }
    });

    if (typeof Capacitor !== 'undefined' && Capacitor.Plugins && Capacitor.Plugins.App) {
        Capacitor.Plugins.App.addListener('backButton', () => {
            handleMapBack();
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    setupBackButtonHandler();
});

// تابع نمایش مودال آنلاک شدن بازی آزاد
function showUnlockModal(data) {
    const modal = document.getElementById('free-game-unlock-modal');
    const sizeSpan = document.getElementById('unlocked-grid-size');
    const btnGo = document.getElementById('btn-go-free-game');
    const btnClose = document.getElementById('close-unlock-modal');

    if (!modal) return;

    sizeSpan.innerText = data.name;

    if (typeof SoundManager !== 'undefined') {
        SoundManager.play('win', 1.0);
    }

    modal.style.display = 'flex';
    setTimeout(() => modal.classList.add('show'), 50);

    const closeModal = () => {
        if (typeof SoundManager !== 'undefined') SoundManager.play('click', 0.6);
        modal.classList.remove('show');
        setTimeout(() => { modal.style.display = 'none'; }, 300);
    };

    if (btnClose) btnClose.onclick = closeModal;

    if (btnGo) {
        btnGo.onclick = () => {
            if (typeof SoundManager !== 'undefined') SoundManager.play('click', 0.6);
            if (window.EitaaController) window.EitaaController.hideBack();
            window.navigateTo('main.html');
        };
    }

    modal.onclick = (e) => {
        if (e.target === modal) closeModal();
    };
}

function showInstallModal(onCloseCallback) {
    const modal = document.getElementById("install-modal");
    const closeBtn = document.getElementById("close-install-modal");
    if (typeof SoundManager !== 'undefined') SoundManager.play('error', 0.5);

    if (modal) {
        modal.style.display = "flex";
        setTimeout(() => modal.classList.add("show"), 10);

        const handleClose = () => {
            if (typeof SoundManager !== 'undefined') SoundManager.play('click', 0.6);
            modal.classList.remove("show");
            setTimeout(() => {
                modal.style.display = "none";
                if (onCloseCallback) onCloseCallback();
            }, 300);
        };

        if (closeBtn) closeBtn.onclick = handleClose;
        modal.onclick = (e) => {
            if (e.target === modal) handleClose();
        };

        const storeLinks = modal.querySelectorAll('.store-link');
        storeLinks.forEach(link => {
            if (link.dataset.bound === 'true') return;
            link.dataset.bound = 'true';
            link.addEventListener('click', (e) => {
                e.preventDefault();
                if (typeof SoundManager !== 'undefined') SoundManager.play('click', 0.6);
                const url = link.getAttribute('href');
                const eitaaApp = window.parent?.Eitaa?.WebApp || window.Eitaa?.WebApp || null;
                if (eitaaApp && eitaaApp.openLink) {
                    eitaaApp.openLink(url, { try_browser: true });
                } else if (typeof Capacitor !== 'undefined' && Capacitor.Plugins && Capacitor.Plugins.Browser) {
                    Capacitor.Plugins.Browser.open({ url: url });
                } else {
                    window.open(url, '_blank');
                }
            });
        });
    }
}
