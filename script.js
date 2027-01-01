
const messages = document.getElementById("messages");
const input = document.getElementById("userInput");
const core = document.getElementById("jarvisCore");

let currentMode = "Normal";
let recognition = null;
let tasks = loadTasks();

function loadTasks() {
    try {
        const data = JSON.parse(
            localStorage.getItem("jarvisTasks") || "[]"
        );

        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

function saveTasks() {
    try {
        localStorage.setItem("jarvisTasks", JSON.stringify(tasks));
    } catch {
        addMessage("JARVIS", "Görevler kaydedilemedi efendim.");
    }
}

function addMessage(sender, text) {
    const p = document.createElement("p");
    const b = document.createElement("b");

    b.textContent = sender + ": ";
    p.appendChild(b);
    p.appendChild(document.createTextNode(text));

    messages.appendChild(p);
    messages.scrollTop = messages.scrollHeight;
}

function speak(text) {
    if (!("speechSynthesis" in window)) return;
    if (currentMode === "Sessiz") return;

    speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = "tr-TR";
    speech.rate = 0.92;
    speech.pitch = 0.88;
    speech.volume = 1;

    const voices = speechSynthesis.getVoices();
    const turkishVoice = voices.find(v => v.lang === "tr-TR");

    if (turkishVoice) speech.voice = turkishVoice;

    speech.onstart = () => setCore("speaking");
    speech.onend = () => setCore("");

    speechSynthesis.speak(speech);
}

function setCore(state) {
    if (!core) return;

    core.classList.remove("speaking", "listening");

    if (state) core.classList.add(state);
}

function reply(text) {
    addMessage("JARVIS", text);
    speak(text);
}

function updateClock() {
    const now = new Date();

    const clock = document.getElementById("clock");
    const date = document.getElementById("date");

    if (clock) {
        clock.textContent = now.toLocaleTimeString("tr-TR");
    }

    if (date) {
        date.textContent = now.toLocaleDateString("tr-TR");
    }
}

function updateConnection() {
    const connection = document.getElementById("connection");

    if (connection) {
        connection.textContent = navigator.onLine
            ? "Bağlı"
            : "Çevrimdışı";
    }
}

function setMode(mode) {
    currentMode = mode;

    const element = document.getElementById("currentMode");

    if (element) element.textContent = mode;

    reply(mode + " modu etkinleştirildi efendim.");
}

function openWebsite(url) {
    window.open(url, "_blank", "noopener,noreferrer");
}

function renderTasks() {
    const list = document.getElementById("taskList");
    if (!list) return;

    list.replaceChildren();

    if (tasks.length === 0) {
        list.textContent = "Henüz görev bulunmuyor.";
        return;
    }

    tasks.forEach((task, index) => {
        const item = document.createElement("div");
        item.style.padding = "7px 0";

        const check = document.createElement("input");
        check.type = "checkbox";
        check.checked = Boolean(task.completed);

        check.addEventListener("change", () => {
            tasks[index].completed = check.checked;
            saveTasks();
            renderTasks();
        });

        const label = document.createElement("span");
        label.textContent = " " + (index + 1) + ". " + task.name;
        label.style.textDecoration = task.completed
            ? "line-through"
            : "none";

        item.append(check, label);
        list.appendChild(item);
    });
}

function getTaskNumber(command) {
    const match = command.match(/\b\d+\b/);

    if (match) return Number(match[0]);

    const words = {
        "birinci": 1,
        "ilk": 1,
        "ikinci": 2,
        "üçüncü": 3,
        "dördüncü": 4,
        "beşinci": 5,
        "altıncı": 6,
        "yedinci": 7,
        "sekizinci": 8,
        "dokuzuncu": 9,
        "onuncu": 10,
        "bir": 1,
        "iki": 2,
        "üç": 3,
        "dört": 4,
        "beş": 5
    };

    for (const word in words) {
        if (command.includes(word)) return words[word];
    }

    return null;
}

function calculate(expression) {
    const cleaned = expression.replace(/,/g, ".");

    if (!/^[0-9+\-*/().%\s]+$/.test(cleaned)) {
        return null;
    }

    try {
        const result = Function('"use strict"; return (' + cleaned + ')')();

        if (!Number.isFinite(result)) return null;

        return result;
    } catch {
        return null;
    }
}

function sendMessage() {
    const raw = input.value.trim();

    if (!raw) return;

    addMessage("SEN", raw);
    input.value = "";

    const command = raw.toLocaleLowerCase("tr-TR").trim();

    if (
        command.includes("merhaba") ||
        command.includes("selam")
    ) {
        reply("Merhaba efendim. Size nasıl yardımcı olabilirim?");
    }

    else if (command.includes("nasılsın")) {
        reply("Teşekkür ederim efendim. Bütün sistemler çalışır durumda.");
    }

    else if (command.includes("adın")) {
        reply("Ben JARVIS. Kişisel yapay zekâ asistanınızım.");
    }

    else if (command.includes("saat")) {
        reply("Saat şu anda " +
            new Date().toLocaleTimeString("tr-TR") + " efendim.");
    }

    else if (command.includes("tarih")) {
        reply("Bugünün tarihi " +
            new Date().toLocaleDateString("tr-TR") + " efendim.");
    }

    else if (command.startsWith("görev ekle")) {
        const name = raw.substring("görev ekle".length).trim();

        if (!name) {
            reply("Eklemek istediğiniz görevin adını söyler misiniz efendim?");
            return;
        }

        tasks.push({ name, completed: false });
        saveTasks();
        renderTasks();

        reply("Görev listenize eklendi efendim.");
    }

    else if (
        command.includes("görevleri göster") ||
        command.includes("görevlerimi göster") ||
        command === "görevler"
    ) {
        if (tasks.length === 0) {
            reply("Görev listeniz şu anda boş efendim.");
        } else {
            const list = tasks.map((t, i) =>
                (i + 1) + ". " + t.name +
                (t.completed ? " tamamlandı" : " bekliyor")
            ).join(". ");

            reply("Görev listeniz: " + list);
        }
    }

    else if (
        command.includes("görevi sil") ||
        command.includes("görev sil")
    ) {
        const number = getTaskNumber(command);

        if (!number) {
            reply("Silmek istediğiniz görevin numarasını söyler misiniz efendim?");
            return;
        }

        if (!tasks[number - 1]) {
            reply("Bu numarada bir görev bulunamadı efendim.");
            return;
        }

        const deleted = tasks.splice(number - 1, 1)[0];

        saveTasks();
        renderTasks();

        reply(deleted.name + " görevi silindi efendim.");
    }

    else if (
        command.includes("görevi tamamla") ||
        command.includes("görev tamamla")
    ) {
        const number = getTaskNumber(command);

        if (!number || !tasks[number - 1]) {
            reply("Tamamlanacak görevin numarasını belirtir misiniz efendim?");
            return;
        }

        tasks[number - 1].completed = true;
        saveTasks();
        renderTasks();

        reply("Görev tamamlandı efendim.");
    }

    else if (
        command.startsWith("hesapla") ||
        command.startsWith("hesapla ")
    ) {
        const expression = raw.replace(/^hesapla\s*/i, "");
        const result = calculate(expression);

        reply(result === null
            ? "Bu işlemi hesaplayamadım efendim."
            : "Sonuç: " + result);
    }

    else if (command.includes("chatgpt aç")) {
        openWebsite("https://chatgpt.com");
        reply("ChatGPT açılıyor efendim.");
    }

    else if (command.includes("youtube aç")) {
        openWebsite("https://youtube.com");
        reply("YouTube açılıyor efendim.");
    }

    else if (command.startsWith("internette ara")) {
        const query = raw.substring("internette ara".length).trim();

        if (query) {
            openWebsite(
                "https://www.google.com/search?q=" +
                encodeURIComponent(query)
            );

            reply("İnternet araması başlatıldı efendim.");
        } else {
            reply("Ne aramamı istersiniz efendim?");
        }
    }

    else if (command.includes("hava durumu")) {
        openWebsite("https://www.google.com/search?q=Ankara+hava+durumu");
        reply("Ankara hava durumu açılıyor efendim.");
    }

    else {
        reply("Bu komutu henüz öğrenmedim efendim. Yapay zekâ bağlantısı bekleniyor.");
    }
}

function startVoice() {
    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        reply("Tarayıcınız sesli komut özelliğini desteklemiyor efendim.");
        return;
    }

    recognition = new SpeechRecognition();
    recognition.lang = "tr-TR";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
        setCore("listening");

        const status = document.getElementById("voiceStatus");
        if (status) status.textContent = "DİNLİYOR";
    };

    recognition.onresult = event => {
        input.value = event.results[0][0].transcript;
        sendMessage();
    };

    recognition.onerror = () => {
        setCore("");

        const status = document.getElementById("voiceStatus");
        if (status) status.textContent = "BEKLEMEDE";
    };

    recognition.onend = () => {
        setCore("");

        const status = document.getElementById("voiceStatus");
        if (status) status.textContent = "BEKLEMEDE";
    };

    try {
        recognition.start();
    } catch {
        reply("Ses sistemi şu anda başlatılamadı efendim.");
    }
}

// HTML onclick ve onkeydown bağlantıları
window.sendMessage = sendMessage;
window.startVoice = startVoice;
window.setMode = setMode;
window.openWebsite = openWebsite;

// Başlangıç
updateClock();
setInterval(updateClock, 1000);

updateConnection();
window.addEventListener("online", updateConnection);
window.addEventListener("offline", updateConnection);

renderTasks();

