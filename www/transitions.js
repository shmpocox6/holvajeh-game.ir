// transitions.js - سیستم ترانزیشن هوشمند (نسخه بدون چشمک)
(function () {
    // ۱. تزریق CSS با استفاده از ::after روی بدنه (بدون نیاز به ساخت تگ جدید)
    const style = document.createElement('style');
    style.textContent = `
        /* این لایه به طور ذاتی روی بدنه قرار میگیرد و فورا اجرا میشود */
        body::after {
            content: '';
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background-color: #000000;
            z-index: 999999;
            pointer-events: none;
            opacity: 1; /* صفحه در لحظه اول ۱۰۰٪ مشکی است */
            transition: opacity 0.10s ease-out;
        }
        /* کلاسی که باعث محو شدن سیاهی میشود */
        body.fade-in::after {
            opacity: 0;
        }
        /* کلاسی که برای خروج از صفحه و تاریک شدن مجدد استفاده میشود */
        body.fade-out::after {
            opacity: 1 !important;
            pointer-events: all;
        }
    `;
    document.head.appendChild(style);

    // ۲. مدیریت انیمیشن ورود (بدون ساخت تگ div)
    const initFadeIn = () => {
        if (document.body) {
            document.body.classList.remove('fade-out');
            
            // استفاده از دو requestAnimationFrame متوالی تضمین میکند که مرورگر 
            // ابتدا مشکی بودن کامل صفحه را نقاشی کرده و سپس انیمیشن محو شدن را شروع کند.
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    document.body.classList.add('fade-in');
                });
            });
        }
    };

    // اجرای تابع هم زمان با باز شدن صفحه و هم با دکمه Back مرورگر (pageshow)
    window.addEventListener('pageshow', initFadeIn);
    document.addEventListener('DOMContentLoaded', initFadeIn);

    // ۳. تابع ناوبری جهانی
    window.navigateTo = function (url) {
        if (document.body) {
            document.body.classList.remove('fade-in'); // متوقف کردن حالت محو
            document.body.classList.add('fade-out');   // مشکی کردن کامل
            
            // جابجایی بعد از اتمام زمان ترانزیشن CSS
            setTimeout(() => {
                window.location.href = url;
            }, 100);
        } else {
            // حالت پشتیبان
            window.location.href = url;
        }
    };
})();