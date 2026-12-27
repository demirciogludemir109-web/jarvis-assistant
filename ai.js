
const JarvisAI = {
    connected: false,

    getStatus() {
        return this.connected
            ? "Yapay zekâ bağlantısı aktif."
            : "Yapay zekâ bağlantısı henüz kurulmadı.";
    },

    async ask(question) {
        if (!this.connected) {
            return {
                success: false,
                message:
                    "Gerçek yapay zekâ bağlantısı henüz yapılandırılmadı efendim."
            };
        }

        return {
            success: false,
            message: "Yapay zekâ servisi henüz hazır değil."
        };
    }
};

console.log("JARVIS AI modülü yüklendi.");
