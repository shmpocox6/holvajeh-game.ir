// shop.js - نسخه محدودیت نصب (مرجع فایل 0)

document.addEventListener("DOMContentLoaded", () => {
    const installModal = document.getElementById("install-modal");
    const closeInstallBtn = document.getElementById("close-install-modal");

    if (closeInstallBtn) {
        closeInstallBtn.addEventListener("click", () => {
            if (typeof SoundManager !== 'undefined') SoundManager.play('click', 0.6);
            window.closeInstallModal();
        });
    }

    if (installModal) {
        installModal.addEventListener("click", (e) => {
            if (e.target === installModal) {
                window.closeInstallModal();
            }
        });
    }

    const btnShopMain = document.getElementById("btn-shop");
    if (btnShopMain) {
        btnShopMain.addEventListener("click", () => {
            if (typeof SoundManager !== 'undefined') SoundManager.play('click', 0.6);
            window.openInstallModal();
        });
    }

    const storeLinks = document.querySelectorAll('.store-link');
    storeLinks.forEach(link => {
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
});

window.openInstallModal = function() {
    if (window.EitaaController) window.EitaaController.showBack();
    const modal = document.getElementById("install-modal");
    if (modal) {
        modal.style.display = "flex";
        setTimeout(() => modal.classList.add("show"), 10);
    }
};

window.closeInstallModal = function() {
    if (window.EitaaController && (window.location.pathname.endsWith("main.html") || window.location.pathname.endsWith("/"))) {
        window.EitaaController.hideBack();
    }
    const modal = document.getElementById("install-modal");
    if (modal) {
        modal.classList.remove("show");
        setTimeout(() => {
            if (!modal.classList.contains("show")) {
                modal.style.display = "none";
            }
        }, 300);
    }
};

window.openShopModal = window.openInstallModal;
window.closeShopModal = window.closeInstallModal;
