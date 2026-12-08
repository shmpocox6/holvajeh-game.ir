// =================================================================
// START: Game Storage System - این بخش را در ابتدای فایل اضافه کنید
// =================================================================
const GameStorage = {
    saveData: (data) => {
        localStorage.setItem('word_puzzle_data', JSON.stringify(data));
    },
    getData: () => {
        const defaultData = {
            coins: 100, // سکه اولیه
            unlockedLevels: 1, // اولین مرحله همیشه باز است
            stats: {
                gamesStarted: 0,
                wins: 0,
                bestTime: {}, // رکورد زمان برای هر مرحله: { levelIndex: time }
                bestMoves: {}, // رکورد حرکت برای هر مرحله: { levelIndex: moves }
                wordCategories: {} // تعداد کلمات پیدا شده از هر دسته
            }
        };
        const data = JSON.parse(localStorage.getItem('word_puzzle_data'));
        return data || defaultData;
    },
    // این تابع را بعداً کامل‌تر خواهیم کرد
    updateStatsOnWin: function(levelIndex, time, moves, category) {
        let data = this.getData();
        data.stats.wins++;

        // ثبت بهترین زمان
        if (!data.stats.bestTime[levelIndex] || time < data.stats.bestTime[levelIndex]) {
            data.stats.bestTime[levelIndex] = time;
        }

        // ثبت کمترین حرکت
        if (!data.stats.bestMoves[levelIndex] || moves < data.stats.bestMoves[levelIndex]) {
            data.stats.bestMoves[levelIndex] = moves;
        }
        
        // ثبت دسته بندی کلمه (اگر وجود داشته باشد)
        if (category) {
            data.stats.wordCategories[category] = (data.stats.wordCategories[category] || 0) + 1;
        }

        this.saveData(data);
    }
};
// =================================================================
// END: Game Storage System
// =================================================================

