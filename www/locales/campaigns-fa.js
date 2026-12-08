// ==========================================
// Persian (fa) Campaign Database (Original 57 Levels)
// ==========================================

(function () {
// campaigns.js


// ==============================
//          جدول 3×3
// ==============================

const LEVELS_CONFIG = [
    {
        id: 1,
        title: "",
        scenario: "specific_words",
        targets: {

            animals: ['اسب', "گاو", "بز"]

        },
        gridSize: 3,

    },

    {
        id: 2,
        title: "",
        scenario: "specific_words",
        targets: {

            animals: ['شتر', "اهو", "فک"]

        },
        gridSize: 3,
    },

    {
        id: 3,
        title: "",
        scenario: "specific_words",
        targets: {

            insects: ["کنه"],
            animals: ['شیر', "خر"],

        },
        gridSize: 3,
    },

    {
        id: 4,
        title: "",
        scenario: "specific_words",
        targets: {

            insects: ["پشه", "مگس"],
            animals: ['سگ']

        },
        gridSize: 3,
        strictColoring: true,

    },

    {
        id: 5,
        title: "",
        scenario: "specific_words",
        targets: {

            insects: ['شپش', "کرم", "کک"]

        },
        gridSize: 3,
        strictColoring: true,
    },

    {
        id: 6,
        title: "",
        scenario: "specific_words",
        targets: {

            colors: ['ابی', "زرد"],
            animals: ['قو']


        },
        gridSize: 3,
        strictColoring: true,
    },

    {
        id: 7,
        title: "",
        scenario: "specific_words",
        targets: {


            colors: ['سرخ', "سبز"],
            fruits: ['به']



        },
        gridSize: 3,
    },

    {
        id: 8,
        title: "",
        scenario: "specific_words",
        targets: {

            fruits: ['موز', 'الو'],
            animals: ['سگ'],



        },
        gridSize: 3,
    },

    {
        id: 9,
        title: "",
        scenario: "specific_words",
        targets: {

            fruits: ['هلو'],
            animals: ['خرس'],
            colors: ['بژ'],

        },
        gridSize: 3,
    },


    // ==============================
    //          جدول 4×4
    // ==============================

    {
        id: 10,
        title: "",
        scenario: "specific_words",
        targets: {

            animals: ['نهنگ', 'ماهی', 'هدهد', 'اهو'],

        },
        gridSize: 4,

    },

    {
        id: 11,
        title: "",
        scenario: "specific_words",
        targets: {

            animals: ['کلاغ', 'گربه', 'پلنگ', 'قوچ'],

        },
        gridSize: 4,

    },

    {
        id: 12,
        title: "",
        scenario: "specific_words",
        targets: {

            animals: ['عقاب', 'گراز', 'خفاش'],
            insects: ['پشه'],


        },
        gridSize: 4,

    },
    
    {
        id: 13,
        title: "",
        scenario: "specific_words",
        targets: {

            insects: ['سوسک', 'زالو'],
            animals: ['اردک', 'خوک'],

        },
        gridSize: 4,

    },

    {
        id: 14,
        title: "",
        scenario: "specific_words",
        targets: {

            colors: ['بنفش', 'سفید', 'قرمز'],
            fruits: ["توت"],

        },
        gridSize: 4,
        strictColoring: true,

    },

    {
        id: 15,
        title: "",
        scenario: "specific_words",
        targets: {

            fruits: ['تمشک', 'شلیل', 'خرما'],
            colors: ["زرد"],
        },
        gridSize: 4,
        strictColoring: true,

    },


    {
        id: 16,
        title: "",
        scenario: "specific_words",
        targets: {

            animals: ['کرکس', "گوزن"],
            colors: ['سیاه'],
            fruits: ['سیب'],

        },
        gridSize: 4,
        strictColoring: true,

    },

    {
        id: 17,
        title: "",
        scenario: "specific_words",
        targets: {

            fruits: ['انار', 'لیمو'],
            animals: ['میگو', "وزغ"],

        },
        gridSize: 4,
        strictColoring: true,


    },

    {
        id: 18,
        title: "",
        scenario: "specific_words",
        targets: {


            fruits: ['کیوی'],
            colors: ['یاسی'],
            animals: ['شغال', "فیل"],

        },
        gridSize: 4,


    },

    {
        id: 19,
        title: "",
        scenario: "specific_words",
        targets: {

            fruits: ['خیار'],
            animals: ['بلبل', "لکلک", "کبک"],

        },
        gridSize: 4,



    },

    {
        id: 20,
        title: "",
        scenario: "specific_words",
        targets: {

            insects: ["عقرب"],
            animals: ['راسو', 'سمور'],
            colors: ['سبز'],

        },
        gridSize: 4,


    },

    {
        id: 21,
        title: "",
        scenario: "specific_words",
        targets: {

            fruits: ['انبه'],
            colors: ['طوسی'],
            animals: ['طوطی', "بره"],

        },
        gridSize: 4,


    },

    {
        id: 22,
        title: "",
        scenario: "specific_words",
        targets: {

            colors: ['نیلی'],
            animals: ['کوسه', 'الاغ', 'غاز'],


        },
        gridSize: 4,
        strictColoring: true,



    },

    {
        id: 23,
        title: "",
        scenario: "specific_words",
        targets: {

            animals: ['افعی', 'خروس', 'تنبل'],
            insects: ['ملخ'],



        },
        gridSize: 4,
        strictColoring: true,



    },

    {
        id: 24,
        title: "",
        scenario: "specific_words",
        targets: {

            animals: ['جوجه', 'قمری'],
            insects: ['رتیل', 'شته'],

        },
        gridSize: 4,
        strictColoring: true,



    },

    {
        id: 25,
        title: "",
        scenario: "specific_words",
        targets: {

            fruits:["تمشک"],
            insects:['زالو'],
            colors:['مشکی'],
            animals:['فنچ'],



        },
        gridSize: 4,
        strictColoring: true,



    },

    // ==============================
    // جدول 5×5
    // ==============================
// ==============================
    //          جدول 5×5
    // ==============================

    {
        // سناریو: ورود نرم (حیوانات و اعضای بدن)
        id: 26,
        title: "",
        scenario: "specific_words",
        targets: {
            animals: ['تمساح', 'خرگوش', 'دلفین', 'زرافه'],
            body: ['صورت']
        },
        gridSize: 5,
    },

    {
        // سناریو: ورود نرم (تمرکز روی اعضای بدن)
        id: 27,
        title: "",
        scenario: "specific_words",
        targets: {
            body: ['دندان', 'انگشت', 'پاشنه', 'شقیقه', 'ابرو']
        },
        gridSize: 5,
    },

    {
        // سناریو: ورود نرم (استان‌ها)
        id: 28,
        title: "",
        scenario: "specific_words",
        targets: {
            provinces: ['تهران', 'گیلان', 'کرمان', 'بوشهر', 'فارس']
        },
        gridSize: 5,
    },

    {
        // سناریو: تقابل دوتایی (میوه و رنگ)
        id: 29,
        title: "",
        scenario: "specific_words",
        targets: {
            fruits: ['خربزه', 'انگور', 'انار'],
            colors: ['صورتی', 'زرشکی']
        },
        gridSize: 5,
    },

    {
        // سناریو: تقابل دوتایی (بدن و حشرات)
        id: 30,
        title: "",
        scenario: "specific_words",
        targets: {
            body: ['جمجمه', 'اسکلت', 'سینه'],
            insects: ['زنبور', 'مورچه']
        },
        gridSize: 5,
    },

    {
        // سناریو: تقابل دوتایی (حیوانات و استان‌ها)
        id: 31,
        title: "",
        scenario: "specific_words",
        targets: {
            animals: ['سنجاب', 'روباه', 'گراز'],
            provinces: ['البرز', 'سمنان']
        },
        gridSize: 5,
        strictColoring: true,
    },

    {
        // سناریو: آشوب
        id: 32,
        title: "",
        scenario: "specific_words",
        targets: {
            animals: ['شاهین'],
            colors: ['طلایی'],
            fruits: ['انجیر'],
            body: ['حنجره', 'گردن']
        },
        gridSize: 5,
        strictColoring: true,
    },

    {
        // سناریو: ورود نرم (تمرکز روی حیوانات)
        id: 33,
        title: "",
        scenario: "specific_words",
        targets: {
            animals: ['کبوتر', 'کرگدن', 'کفتار', 'گاندو'],
            body: ['بینی']
        },
        gridSize: 5,
        strictColoring: true,
    },

    {
        // سناریو: تقابل (بدن و رنگ)
        id: 34,
        title: "",
        scenario: "specific_words",
        targets: {
            body: ['مردمک', 'قرنیه'],
            colors: ['خردلی', 'زمردی', 'یشمی']
        },
        gridSize: 5,
        strictColoring: true,
    },

    {
        // سناریو: آشوب
        id: 35,
        title: "",
        scenario: "specific_words",
        targets: {
            fruits: ['گیلاس', 'طالبی'],
            insects: ['حلزون', 'زالو'],
            provinces: ['قزوین']
        },
        gridSize: 5,
        strictColoring: true,
    },

    {
        // سناریو: تقابل (بدن و استان‌ها)
        id: 36,
        title: "",
        scenario: "specific_words",
        targets: {
            body: ['عنبیه', 'مویرگ', 'شانه'],
            provinces: ['زنجان', 'ایلام']
        },
        gridSize: 5,
    },

    {
        // سناریو: ورود نرم (حیوانات)
        id: 37,
        title: "",
        scenario: "specific_words",
        targets: {
            animals: ['گنجشک', 'گورخر', 'گورکن', 'گوریل'],
            body: ['بازو']
        },
        gridSize: 5,
    },

    {
        // سناریو: تقابل (رنگ و بدن)
        id: 38,
        title: "",
        scenario: "specific_words",
        targets: {
            colors: ['عنابی', 'هلویی'],
            body: ['غضروف', 'سینوس', 'ناخن']
        },
        gridSize: 5,
    },

    {
        // سناریو: تقابل (میوه و استان‌ها)
        id: 39,
        title: "",
        scenario: "specific_words",
        targets: {
            fruits: ['نارنج', 'گلابی'],
            provinces: ['مرکزی', 'همدان'],
            animals: ['درنا']
        },
        gridSize: 5,
    },

    {
        // سناریو: آشوب
        id: 40,
        title: "",
        scenario: "specific_words",
        targets: {
            animals: ['ماموت'],
            colors: ['گلبهی'],
            fruits: ['ازگیل'],
            insects: ['خرمگس', 'عقرب']
        },
        gridSize: 5,
    },

    {
        // سناریو: ورود نرم (حیوانات)
        id: 41,
        title: "",
        scenario: "specific_words",
        targets: {
            animals: ['میمون', 'همستر', 'هشتپا', 'بزمجه'],
            body: ['معده']
        },
        gridSize: 5,
        strictColoring: true,
    },

    {
        // سناریو: ورود نرم (حیوانات)
        id: 42,
        title: "",
        scenario: "specific_words",
        targets: {
            animals: ['پاندا', 'پرستو', 'چکاوک', 'خرچنگ', 'لاما']
        },
        gridSize: 5,
        strictColoring: true,
    },

    {
        // سناریو: شروع چرخه دوم (آشوب فاصله‌دار با کلمات ابتدایی)
        id: 43,
        title: "",
        scenario: "specific_words",
        targets: {
            provinces: ['تهران', 'گیلان'],
            body: ['مثانه', 'دندان', 'روده']
        },
        gridSize: 5,
        strictColoring: true,
    },

    {
        // سناریو: ورود نرم (حیوانات و رنگ‌ها)
        id: 44,
        title: "",
        scenario: "specific_words",
        targets: {
            animals: ['راکون', 'سمندر', 'سگابی'],
            colors: ['نخودی', 'خاکی']
        },
        gridSize: 5,
        strictColoring: true,
    },

    {
        // سناریو: چرخه دوم (میوه و بدن)
        id: 45,
        title: "",
        scenario: "specific_words",
        targets: {
            fruits: ['خربزه', 'انگور'],
            body: ['انگشت', 'پاشنه', 'کلیه']
        },
        gridSize: 5,
        strictColoring: true,
    },

    {
        // سناریو: چرخه دوم (رنگ و حشرات)
        id: 46,
        title: "",
        scenario: "specific_words",
        targets: {
            colors: ['صورتی', 'زرشکی'],
            insects: ['زنبور', 'مورچه', 'سوسک']
        },
        gridSize: 5,
    },

    {
        // سناریو: تقابل دوتایی (استان و حیوانات)
        id: 47,
        title: "",
        scenario: "specific_words",
        targets: {
            provinces: ['کرمان', 'بوشهر'],
            animals: ['طاووس', 'قناری'],
            body: ['زبان']
        },
        gridSize: 5,
    },

    {
        // سناریو: چرخه دوم (آشوب کامل)
        id: 48,
        title: "",
        scenario: "specific_words",
        targets: {
            body: ['جمجمه', 'دهان'],
            colors: ['طلایی'],
            fruits: ['انجیر'],
            provinces: ['البرز']
        },
        gridSize: 5,
    },

    {
        // سناریو: چرخه دوم (میوه و بدن)
        id: 49,
        title: "",
        scenario: "specific_words",
        targets: {
            fruits: ['گیلاس', 'طالبی'],
            body: ['شقیقه', 'اسکلت', 'طحال']
        },
        gridSize: 5,
    },

    {
        // سناریو: چرخه دوم (پایان ۵ در ۵)
        id: 50,
        title: "",
        scenario: "specific_words",
        targets: {
            animals: ['زرافه'],
            provinces: ['سمنان'],
            colors: ['زمردی'],
            body: ['حنجره', 'مفصل']
        },
        gridSize: 5,
    },
// ==============================
    //          جدول 6×6
    // ==============================

    {
        // سناریو: افتتاحیه ۶×۶ (آشنایی با ابعاد جدید با حیوانات محبوب)
        id: 51,
        title: "",
        scenario: "specific_words",
        targets: {
            animals: ['بزغاله', 'پلیکان', 'دارکوب', 'سوسمار', 'لاکپشت', 'تمساح'] // تمساح ۵ حرفی
        },
        gridSize: 6,
        strictColoring: true,
    },

    {
        // سناریو: تقابل میوه‌ها و حشرات
        id: 52,
        title: "",
        scenario: "specific_words",
        targets: {
            fruits: ['اناناس', 'پرتقال', 'طالبی'], // طالبی ۵ حرفی
            insects: ['پروانه', 'سنجاقک', 'عنکبوت']
        },
        gridSize: 6,
    },

    {
        // سناریو: تقابل رنگ‌های خاص و استان‌ها
        id: 53,
        title: "",
        scenario: "specific_words",
        targets: {
            colors: ['نارنجی', 'زیتونی'],
            provinces: ['اصفهان', 'گلستان', 'لرستان', 'سمنان'] // سمنان ۵ حرفی
        },
        gridSize: 6,
        strictColoring: true,
    },

    {
        // سناریو: آشوب (تنوع حداکثری برای درگیری ذهن در جدول ۳۶ خانه‌ای)
        id: 54,
        title: "",
        scenario: "specific_words",
        targets: {
            animals: ['شترمرغ'],
            fruits: ['خرمالو'],
            insects: ['هزارپا'],
            colors: ['لیمویی'],
            body: ['پیشانی', 'دندان'] // دندان ۵ حرفی
        },
        gridSize: 6,
    },

    {
        // سناریو: حیوانات اهلی و اعضای بدن
        id: 55,
        title: "",
        scenario: "specific_words",
        targets: {
            animals: ['گاومیش', 'گوساله', 'گوسفند', 'بوفالو'],
            body: ['ماهیچه', 'انگشت'] // انگشت ۵ حرفی
        },
        gridSize: 6,
        strictColoring: true,
    },

    {
        // سناریو: آشوب دوم (پرندگان، استان‌ها و رنگ‌ها)
        id: 56,
        title: "",
        scenario: "specific_words",
        targets: {
            animals: ['مرغعشق', 'مرغابی', 'بوزینه'],
            provinces: ['اردبیل', 'البرز'], // البرز ۵ حرفی
            colors: ['گیلاسی']
        },
        gridSize: 6,
    },
    {
        id: 57,
        title: "پازل طبیعت",
        scenario: "picture_puzzle",         // شناسایی این مرحله به عنوان پازل تصویری
        imageTarget: "assets/logo-2.webp",     // مسیر تصویر (پیشنهاد می‌شود WebP باشد)
        gridSize: 4,                        // اندازه دلخواه جدول (موتور خودش ۱۵ قطعه مجازی می‌سازد)
    },
// {
//         id: 57,
//         title: "پازل لوگو",
//         scenario: "image_puzzle",
//         imageSrc: "assets/logoo.webp", // مسیر عکس لوگوی شما (حتماً مربع باشد)
//         gridSize: 4,
//     }



    // {
    //     id: 5,
    //     title: "",
    //     scenario: "specific_words",
    //     targets: {


    //     },
    //     gridSize: 3,
    //     strictColoring: true,
    //     moveLimit: 200,
    //     timeLimit: 200,
    // },

];



// animals:[]
// insects:[]
// colors:[]
// fruits:[]
// countries:[]
// names:[]
    if (typeof I18n !== 'undefined') {
        I18n.registerCampaigns('fa', LEVELS_CONFIG);
    }
})();
