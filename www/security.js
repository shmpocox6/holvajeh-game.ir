// ==========================================
// 🛡️ SECURITY: Hashed Keys + AES Values + Anti-Tamper
// 🎮 PROJECT: Holvajeh
// ==========================================
const BASE_SECRET_KEY = "H0lv4j3_G4m3_M4st3r_K3y_2026"; 

const originalSetItem = localStorage.setItem;
const originalGetItem = localStorage.getItem;
const originalRemoveItem = localStorage.removeItem;
const originalClear = localStorage.clear;

let deviceID = originalGetItem.call(localStorage, '_holvajeh_dev_id');
if (!deviceID) {
    deviceID = Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
    originalSetItem.call(localStorage, '_holvajeh_dev_id', deviceID);
}

const DYNAMIC_KEY = BASE_SECRET_KEY + deviceID;

const protectedKeys = [
    'word_puzzle_data', 
    'word_puzzle_active_session_main', 
    'word_puzzle_active_session_replay',
    'word_puzzle_record_session_3',
    'word_puzzle_record_session_4',
    'word_puzzle_record_session_5',
    'word_puzzle_record_session_6',
    'activeGameMode',
    'lastStrictColoring',
    'currentLevelId'
];

function getHashedKey(key) {
    if (key === '_holvajeh_dev_id' || key === '_holvajeh_auth_sig') return key;
    return CryptoJS.MD5("holvajeh_key_salt_" + key).toString();
}

function updateStateSignature() {
    let combinedData = "";
    protectedKeys.forEach(k => {
        let rawVal = originalGetItem.call(localStorage, getHashedKey(k)) || "0";
        combinedData += rawVal;
    });
    const hash = CryptoJS.SHA256(combinedData + DYNAMIC_KEY).toString();
    originalSetItem.call(localStorage, '_holvajeh_auth_sig', hash);
}

function isStateTampered() {
    let combinedData = "";
    protectedKeys.forEach(k => {
        let rawVal = originalGetItem.call(localStorage, getHashedKey(k)) || "0";
        combinedData += rawVal;
    });
    
    const currentHash = CryptoJS.SHA256(combinedData + DYNAMIC_KEY).toString();
    const savedHash = originalGetItem.call(localStorage, '_holvajeh_auth_sig');

    if (savedHash && savedHash !== currentHash) return true;
    return false;
}

localStorage.setItem = function(key, value) {
    if (value === null || value === undefined) {
        originalSetItem.call(localStorage, getHashedKey(key), value);
        return;
    }
    
    const encryptedValue = CryptoJS.AES.encrypt(String(value), DYNAMIC_KEY).toString();
    originalSetItem.call(localStorage, getHashedKey(key), encryptedValue);

    if (protectedKeys.includes(key)) {
        updateStateSignature();
    }
};

localStorage.getItem = function(key) {
    const hashedKey = getHashedKey(key);

    // 🚨 تله امنیتی و مجازات متقلب در سکوت مطلق
    if (protectedKeys.includes(key)) {
        if (isStateTampered()) {
            console.error("⛔ Security Alert: Data Tampering Detected!");
            
            // ۱. ذخیره آیدی دستگاه
            const savedDevId = originalGetItem.call(localStorage, '_holvajeh_dev_id');
            // ۲. پاکسازی کامل دیتابیس (صفر شدن همه چیز)
            originalClear.call(localStorage);
            // ۳. برگرداندن آیدی دستگاه
            if (savedDevId) originalSetItem.call(localStorage, '_holvajeh_dev_id', savedDevId);
            
            // ۴. پرتاب کاربر به منوی اصلی بدون هیچ پیغامی (اگر در منوی اصلی نیست)
            if (!window.location.href.includes('main.html')) {
                window.location.href = 'main.html';
            }
            return null; 
        }
    }

    const rawValue = originalGetItem.call(localStorage, hashedKey); 
    if (!rawValue) return null;
    
    try {
        const bytes = CryptoJS.AES.decrypt(rawValue, DYNAMIC_KEY);
        const decryptedStr = bytes.toString(CryptoJS.enc.Utf8);
        if (!decryptedStr) return rawValue; 
        return decryptedStr;
    } catch (e) {
        return rawValue; 
    }
};

localStorage.removeItem = function(key) {
    originalRemoveItem.call(localStorage, getHashedKey(key));
    if (protectedKeys.includes(key)) updateStateSignature();
};

localStorage.clear = function() {
    const savedDevId = originalGetItem.call(localStorage, '_holvajeh_dev_id');
    originalClear.call(localStorage);
    if (savedDevId) originalSetItem.call(localStorage, '_holvajeh_dev_id', savedDevId);
};