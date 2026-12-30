
const messages = document.getElementById("messages");
const input = document.getElementById("userInput");
const core = document.getElementById("jarvisCore");

let currentMode = "Normal";
let recognition = null;

// KALICI GÖREV HAFIZASI

function loadTasks() {
    try {
        const saved = JSON.parse(
            localStorage.getItem("jarvisTasks") || "[]"
        );

        return Array.isArray(saved)
            ? saved.filter(task =>
                task &&
                typeof task.name === "string" &&
                typeof task.completed === "boolean"
            )
            : [];
    } catch (error) {
        return [];
    }
}

let tasks = loadTasks();

function saveTasks() {
    try {
        localStorage.setItem(
            "jarvisTasks",
            JSON.stringify(tasks)
        );
    } catch (error) {
        console.error("Görevler kaydedilemedi:", error);
        addMessage("JARVIS", "Görevler kaydedilemedi efendim.");
    }
}

// ARAYÜZ VE DURUM

function setCore(state) {
    core.classList.remove("speaking", "listening");

    if (state) core.classList.add(state);

    const status = document.getElementById("statusText");
    const voiceStatus = document.getElementById("voiceStatus");

    if (status) {
        status.textContent =
            state === "speaking" ? "KONUŞUYOR" :
            state === "listening" ? "SİZİ DİNLİYORUM" :
            "SİSTEMLER HAZIR";
    }

    if (voiceStatus) {
        voiceStatus.textContent =
            state === "speaking" ? "Konuşuyor" :
            state === "listening" ? "Dinliyor" :
            "Beklemede";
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
    if (currentMode === "Sessiz") return;
    if (!("speechSynthesis" in window)) return;

    speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = "tr-TR";
    speech.rate = 0.92;
    speech.pitch = 0.88;
    speech.volume = 1;

    const voices = speechSynthesis.getVoices();
    const voice = voices.find(v =>
        v.lang.toLowerCase().startsWith("tr")
    );

    if (voice) speech.voice = voice;

    setCore("speaking");

    speech.onend = () => setCore("");
    speech.onerror = () => setCore("");

    speechSynthesis.speak(speech);
}

function reply(text) {
    addMessage("JARVIS", text);
    speak(text);
}

// SAAT VE TARİH

function updateClock() {
    const now = new Date();

    document.getElementById("clock").textContent =
        now.toLocaleTimeString("tr-TR");

    document.getElementById("date").textContent =
        now.toLocaleDateString("tr-TR");
}

// İNTERNET DURUMU

function checkConnection() {
    const connection = document.getElementById("connection");
    const status = document.getElementById("systemStatus");

    if (navigator.onLine) {
        connection.textContent = "Bağlı";
        status.textContent = "● SYSTEM ONLINE";
    } else {
        connection.textContent = "Çevrimdışı";
        status.textContent = "● OFFLINE MODE";
    }
}

function openWebsite(url) {
    window.open(url, "_blank", "noopener");
}

// MODLAR

function setMode(mode) {
    currentMode = mode;

    document.getElementById("currentMode").textContent = mode;

    document.body.style.filter =
        mode === "Gece" ? "brightness(0.7)" : "none";

    if (mode === "Sessiz") {
        speechSynthesis.cancel();
        setCore("");
    }

    reply(
        mode === "Sessiz" ? "Sessiz mod etkin." :
        mode === "Odak" ? "Odak modu etkin." :
        mode === "Gece" ? "Gece modu etkin." :
        "Normal moda dönüldü."
    );
}

// GÖREV SİSTEMİ

function renderTasks() {
    const taskList = document.getElementById("taskList");

    saveTasks();
    taskList.replaceChildren();

    if (tasks.length === 0) {
        taskList.textContent = "Henüz görev bulunmuyor.";
        return;
    }

    tasks.forEach((task, index) => {
        const item = document.createElement("div");

        const text = document.createElement("span");

        text.textContent =
            `${index + 1}. ${task.name} ${
                task.completed ? "✅ Tamamlandı" : "⏳ Devam ediyor"
            } `;

        const completeButton = document.createElement("button");
        completeButton.textContent = "Tamamla";

        completeButton.onclick = () => {
            tasks[index].completed = true;
            renderTasks();
        };

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Sil";

        deleteButton.onclick = () => {
            tasks.splice(index, 1);
            renderTasks();
        };

        item.append(text, completeButton, deleteButton);
        taskList.appendChild(item);
    });
}

// GÖREV NUMARASI ANLAMA

function getTaskNumber(command) {
    const digit = command.match(/\d+/);

    if (digit) {
        return parseInt(digit[0], 10);
    }

    const words = {
        "birinci": 1,
        "ilk": 1,
        "bir": 1,
        "ikinci": 2,
        "üçüncü": 3,
        "dördüncü": 4,
        "beşinci": 5,
        "altıncı": 6,
        "yedinci": 7,
        "sekizinci": 8,
        "dokuzuncu": 9,
        "onuncu": 10
    };

    for (const word in words) {
        if (command.includes(word)) {
            return words[word];
        }
    }

    return null;
}

// HESAP MAKİNESİ

function calculate(original) {
    let expression = original.toLocaleLowerCase("tr-TR");

    expression = expression
        .replace(/jarvis/g, "")
        .replace(/kaç eder/g, "")
        .replace(/kaç/g, "")
        .replace(/hesapla/g, "")
        .replace(/nedir/g, "")
        .replace(/sonuç/g, "")
        .replace(/hesap makinesi/g, "")
        .replace(/çarpı/g, "*")
        .replace(/çarp/g, "*")
        .replace(/kere/g, "*")
        .replace(/bölü/g, "/")
        .replace(/artı/g, "+")
        .replace(/eksi/g, "-")
        .replace(/virgül/g, ".")
        .replace(/,/g, ".")
        .replace(/[?!]/g, "")
        .replace(/\s+/g, "");

    if (!/^[0-9.+*/-]+$/.test(expression)) return null;

    const parts = expression.match(
        /(?:\d+(?:\.\d*)?|\.\d+)|[+\-*/]/g
    );

    if (!parts || parts.join("") !== expression) return null;

    let index = 0;

    function factor() {
        if (parts[index] === "-") {
            index++;
            return -factor();
        }

        if (parts[index] === "+") {
            index++;
            return factor();
        }

        const value = Number(parts[index++]);

        if (!Number.isFinite(value)) {
            throw new Error("Geçersiz sayı");
        }

        return value;
    }

    function term() {
        let value = factor();

        while (parts[index] === "*" || parts[index] === "/") {
            const operator = parts[index++];
            const next = factor();

            if (operator === "*") {
                value *= next;
            } else {
                if (next === 0) {
                    throw new Error("Sıfıra bölünemez");
                }

                value /= next;
            }
        }

        return value;
    }

    function expressionValue() {
        let value = term();

        while (parts[index] === "+" || parts[index] === "-") {
            const operator = parts[index++];
            const next = term();

            value = operator === "+"
                ? value + next
                : value - next;
        }

        return value;
    }

    try {
        const result = expressionValue();

        if (index !== parts.length || !Number.isFinite(result)) {
            return null;
        }

        return result;
    } catch (error) {
        return error.message === "Sıfıra bölünemez"
            ? "Sıfıra bölme işlemi yapılamaz efendim."
            : null;
    }
}

// KOMUT MERKEZİ

function sendMessage() {
    const original = input.value.trim();

    const command = original
        .toLocaleLowerCase("tr-TR")
        .replace(/[?!]/g, "")
        .trim();

    if (!original) return;

    addMessage("Sen", original);
    input.value = "";

    // TEMEL KOMUTLAR

    if (command.includes("merhaba")) {
        reply("Merhaba efendim. Bütün sistemler hazır.");
    }

    else if (command.includes("nasılsın")) {
        reply("Sistemlerim normal çalışıyor efendim.");
    }

    else if (command.includes("saat")) {
        reply("Saat şu anda " +
            new Date().toLocaleTimeString("tr-TR"));
    }

    else if (command.includes("tarih")) {
        reply("Bugünün tarihi " +
            new Date().toLocaleDateString("tr-TR"));
    }

    else if (command.includes("adın")) {
        reply("Ben JARVIS. Kişisel dijital asistanınızım.");
    }

    // UYGULAMALAR

    else if (command.includes("chatgpt")) {
        reply("ChatGPT açılıyor efendim.");
        openWebsite("https://chatgpt.com");
    }

    else if (command.includes("youtube")) {
        reply("YouTube açılıyor efendim.");
        openWebsite("https://youtube.com");
    }

    else if (command.includes("internette ara")) {
        const search = original.replace(/internette ara/i, "").trim();

        if (search) {
            reply("İnternette arama yapılıyor efendim.");

            openWebsite(
                "https://www.google.com/search?q=" +
                encodeURIComponent(search)
            );
        } else {
            reply("Ne aramamı istersiniz efendim?");
        }
    }

    else if (command.includes("hava durumu")) {
        reply("Ankara hava durumu açılıyor efendim.");

        openWebsite(
            "https://www.google.com/search?q=Ankara+hava+durumu"
        );
    }

    // GÖREV EKLE

    else if (command.startsWith("görev ekle")) {
        const taskName = original.replace(/görev ekle/i, "").trim();

        if (taskName) {
            tasks.push({
                name: taskName,
                completed: false
            });

            renderTasks();
            reply("Görev listenize eklendi efendim.");
        } else {
            reply("Eklemek istediğiniz görevi belirtin efendim.");
        }
    }

    // GÖREVLERİ GÖSTER

    else if (
        command.includes("görevlerim") ||
        command.includes("görevleri göster")
    ) {
        const pending = tasks.filter(task => !task.completed).length;
        const completed = tasks.filter(task => task.completed).length;

        reply(
            `Toplam ${tasks.length} göreviniz var. ` +
            `${pending} görev devam ediyor, ${completed} görev tamamlandı.`
        );
    }

    // GÖREV TAMAMLA

    else if (command.includes("görevi tamamla")) {
        const number = getTaskNumber(command);

        if (number === null) {
            reply("Hangi görevi tamamlamamı istersiniz efendim?");
        } else if (tasks[number - 1]) {
            tasks[number - 1].completed = true;
            renderTasks();
            reply(`${number}. görev tamamlandı efendim.`);
        } else {
            reply("Bu numarada bir görev bulunamadı efendim.");
        }
    }

    // GÖREV SİL

    else if (command.includes("görevi sil")) {
        const number = getTaskNumber(command);

        if (number === null) {
            reply("Hangi görevi silmemi istersiniz efendim?");
        } else if (tasks[number - 1]) {
            tasks.splice(number - 1, 1);
            renderTasks();
            reply(`${number}. görev silindi efendim.`);
        } else {
            reply("Bu numarada bir görev bulunamadı efendim.");
        }
    }

    // GÖREVLERİ TEMİZLE

    else if (command.includes("görevleri temizle")) {
        tasks = [];
        renderTasks();
        reply("Görev listeniz temizlendi efendim.");
    }

    // HESAPLAMA

    else if (
        /çarp|çarpı|kere|bölü|artı|eksi|kaç|hesapla/.test(command)
    ) {
        const result = calculate(original);

        if (typeof result === "number") {
            reply(
                "İşlemin sonucu " +
                result.toLocaleString("tr-TR") +
                " efendim."
            );
        } else if (typeof result === "string") {
            reply(result);
        } else {
            reply("İşlemi anlayamadım efendim.");
        }
    }

    else {
        reply("Bu komutu henüz öğrenmedim efendim.");
    }
}

// SESLİ KOMUT

function startVoice() {
    const Recognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!Recognition) {
        reply("Tarayıcınız ses tanımayı desteklemiyor.");
        return;
    }

    recognition = new Recognition();

    recognition.lang = "tr-TR";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setCore("listening");

    recognition.onstart = () => {
        addMessage("JARVIS", "Sizi dinliyorum efendim.");
    };

    recognition.onresult = event => {
        input.value = event.results[0][0].transcript;
        setCore("");
        sendMessage();
    };

    recognition.onerror = event => {
        setCore("");
        addMessage("JARVIS", "Ses tanıma hatası: " + event.error);
    };

    recognition.onend = () => setCore("");

    try {
        recognition.start();
    } catch (error) {
        setCore("");
        addMessage("JARVIS", "Mikrofon başlatılamadı.");
    }
}

// BAŞLANGIÇ

updateClock();
checkConnection();
renderTasks();

setInterval(updateClock, 1000);

window.addEventListener("online", checkConnection);
window.addEventListener("offline", checkConnection);

console.log("JARVIS kontrol merkezi başlatıldı.");
// JARVIS update
