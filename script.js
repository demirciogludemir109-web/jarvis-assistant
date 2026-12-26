
const messages = document.getElementById("messages");
const input = document.getElementById("userInput");
const core = document.getElementById("jarvisCore");

function setCore(state) {
    core.classList.remove("speaking", "listening");
    if (state) core.classList.add(state);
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
        .replace(/\s+/g, "");

    if (!/^[0-9.+*/-]+$/.test(expression)) {
        return null;
    }

    if (!/[+*/-]/.test(expression.slice(1))) {
        return null;
    }

    const parts = expression.match(
        /(?:\d+(?:\.\d*)?|\.\d+)|[+\-*/]/g
    );

    if (!parts || parts.join("") !== expression) {
        return null;
    }

    let index = 0;

    function number() {
        const value = Number(parts[index++]);
        if (!Number.isFinite(value)) {
            throw new Error("Geçersiz sayı");
        }
        return value;
    }

    function factor() {
        if (parts[index] === "-") {
            index++;
            return -factor();
        }
        if (parts[index] === "+") {
            index++;
            return factor();
        }
        return number();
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

            if (operator === "+") {
                value += next;
            } else {
                value -= next;
            }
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

function sendMessage() {
    const original = input.value.trim();
    const command = original.toLocaleLowerCase("tr-TR");

    if (!original) return;

    addMessage("Sen", original);
    input.value = "";

    if (command.includes("merhaba")) {
        reply("Merhaba efendim. Sistemlerim hazır.");
    }
    else if (command.includes("nasılsın")) {
        reply("Gayet iyiyim efendim. Size hizmete hazırım.");
    }
    else if (command.includes("saat")) {
        reply("Saat şu anda " +
            new Date().toLocaleTimeString("tr-TR"));
    }
    else if (command.includes("tarih")) {
        reply("Bugünün tarihi " +
            new Date().toLocaleDateString("tr-TR"));
    }
    else if (command.includes("chatgpt")) {
        reply("ChatGPT açılıyor efendim.");
        window.open("https://chatgpt.com", "_blank");
    }
    else if (command.includes("youtube")) {
        reply("YouTube açılıyor efendim.");
        window.open("https://www.youtube.com", "_blank");
    }
    else if (command.includes("internette ara")) {
        const arama = original
            .replace(/internette ara/i, "")
            .trim();

        if (arama) {
            reply("İnternette arama yapılıyor efendim.");
            window.open(
                "https://www.google.com/search?q=" +
                encodeURIComponent(arama),
                "_blank"
            );
        } else {
            reply("Ne aramamı istersiniz efendim?");
        }
    }
    else if (command.includes("hava durumu")) {
        reply("Ankara hava durumu açılıyor efendim.");
        window.open(
            "https://www.google.com/search?q=Ankara+hava+durumu",
            "_blank"
        );
    }
    else if (
        /çarp|çarpı|kere|bölü|artı|eksi|kaç|hesapla/.test(command)
    ) {
        const result = calculate(original);

        if (typeof result === "number") {
            reply("İşlemin sonucu " +
                result.toLocaleString("tr-TR") +
                " efendim.");
        } else if (typeof result === "string") {
            reply(result);
        } else {
            reply("İşlemi anlayamadım efendim. Tekrar söyler misiniz?");
        }
    }
    else if (command.includes("adın")) {
        reply("Ben JARVIS. Kişisel dijital asistanınızım.");
    }
    else {
        reply("Bu komutu henüz öğrenmedim efendim.");
    }
}

function startVoice() {
    const Recognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!Recognition) {
        addMessage("JARVIS",
            "Tarayıcınız ses tanımayı desteklemiyor.");
        return;
    }

    const recognition = new Recognition();

    recognition.lang = "tr-TR";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setCore("listening");

    recognition.onstart = function() {
        addMessage("JARVIS", "Sizi dinliyorum efendim.");
    };

    recognition.onresult = function(event) {
        input.value = event.results[0][0].transcript;
        setCore("");
        sendMessage();
    };

    recognition.onerror = function(event) {
        setCore("");
        addMessage("JARVIS",
            "Ses tanıma hatası: " + event.error);
    };

    recognition.onend = function() {
        setCore("");
    };

    try {
        recognition.start();
    } catch (error) {
        setCore("");
        addMessage("JARVIS",
            "Mikrofon başlatılamadı: " + error.message);
    }
}

console.log("JARVIS gelişmiş sürüm başlatıldı.");
