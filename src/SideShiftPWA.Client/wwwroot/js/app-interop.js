// Interoperabilidade e utilitários para ShiftPWA (Design Clean Luxury)

window.ShiftPWA = {
    // PWA Install Prompt
    deferredPrompt: null,
    
    initPwa: function (dotNetHelper) {
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            window.ShiftPWA.deferredPrompt = e;
            if (dotNetHelper) {
                dotNetHelper.invokeMethodAsync('OnPwaInstallable');
            }
        });

        window.addEventListener('appinstalled', () => {
            window.ShiftPWA.deferredPrompt = null;
            if (dotNetHelper) {
                dotNetHelper.invokeMethodAsync('OnPwaInstalled');
            }
        });
    },

    promptInstall: async function () {
        if (!window.ShiftPWA.deferredPrompt) {
            return false;
        }
        window.ShiftPWA.deferredPrompt.prompt();
        const choice = await window.ShiftPWA.deferredPrompt.userChoice;
        window.ShiftPWA.deferredPrompt = null;
        return choice.outcome === 'accepted';
    },

    isStandalone: function () {
        return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    },

    // Gerador de QR Code via API de alta velocidade com fallback SVG
    renderQrCode: function (containerId, text) {
        const container = document.getElementById(containerId);
        if (!container) return;

        // Renderiza um QR code nítido estilizado
        const encoded = encodeURIComponent(text);
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encoded}&color=0F0F0F&bgcolor=FFFFFF&qzone=2&margin=0`;

        container.innerHTML = `
            <div style="display:flex; justify-content:center; align-items:center; background:#FFFFFF; padding:16px; border-radius:20px; box-shadow:0 4px 20px rgba(0,0,0,0.06); border:1px solid #E9E1D3;">
                <img src="${qrUrl}" alt="QR Code" width="200" height="200" style="display:block; border-radius:8px;" onerror="this.parentElement.innerHTML='<div style=\'padding:20px; color:#2A2A2A;\'>Endereço pronto para cópia</div>'" />
            </div>
        `;
    },

    // Notificação / Toast simples e elegante
    showToast: function (message, type = 'info') {
        let toastContainer = document.getElementById('pwa-toast-container');
        if (!toastContainer) {
            toastContainer = document.createElement('div');
            toastContainer.id = 'pwa-toast-container';
            toastContainer.style.position = 'fixed';
            toastContainer.style.top = '24px';
            toastContainer.style.left = '50%';
            toastContainer.style.transform = 'translateX(-50%)';
            toastContainer.style.zIndex = '9999';
            toastContainer.style.display = 'flex';
            toastContainer.style.flexDirection = 'column';
            toastContainer.style.gap = '8px';
            toastContainer.style.pointerEvents = 'none';
            document.body.appendChild(toastContainer);
        }

        const toast = document.createElement('div');
        toast.style.background = '#0F0F0F';
        toast.style.color = '#FAF7F2';
        toast.style.padding = '12px 20px';
        toast.style.borderRadius = '9999px';
        toast.style.fontSize = '14px';
        toast.style.fontWeight = '500';
        toast.style.fontFamily = "'Plus Jakarta Sans', sans-serif";
        toast.style.boxShadow = '0 10px 25px -3px rgba(0,0,0,0.2)';
        toast.style.border = '1px solid #C2A878';
        toast.style.transition = 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)';
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(-10px) scale(0.95)';
        toast.textContent = message;

        toastContainer.appendChild(toast);

        requestAnimationFrame(() => {
            toast.style.opacity = '1';
            toast.style.transform = 'translateY(0) scale(1)';
        });

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(-10px) scale(0.95)';
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, 2800);
    }
};

