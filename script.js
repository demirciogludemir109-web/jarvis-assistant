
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

console.log("JARVIS yeni sürüm başlatıldı.");
