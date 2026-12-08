// // // /**
// // //  * security-source.js
// // //  * این فایل برای جلوگیری از دسترسی‌های غیرمجاز کاربر (راست‌کلیک، درگ و ابزار توسعه‌دهنده) استفاده می‌شود.
// // //  */

// (function() {
//     // ۱. جلوگیری از راست‌کلیک
//     document.addEventListener('contextmenu', function(event) {
//         event.preventDefault();
//     });

//     // ۲. جلوگیری از درگ کردن (کشیدن) عناصر تصاویر و لینک‌ها
//     document.addEventListener('dragstart', function(event) {
//         event.preventDefault();
//     });

//     // ۳. جلوگیری از کلیدهای میانبر ابزار توسعه‌دهنده (Inspect)
//     document.addEventListener('keydown', function(event) {
//         // جلوگیری از F12
//         if (event.key === 'F12') {
//             event.preventDefault();
//         }
        
//         // جلوگیری از Ctrl + Shift + I / J / C
//         if (event.ctrlKey && event.shiftKey && (event.key === 'I' || event.key === 'i' || event.key === 'J' || event.key === 'j' || event.key === 'C' || event.key === 'c')) {
//             event.preventDefault();
//         }
        
//         // جلوگیری از Ctrl + U (مشاهده سورس کد)
//         if (event.ctrlKey && (event.key === 'U' || event.key === 'u')) {
//             event.preventDefault();
//         }
//     });

// })();
