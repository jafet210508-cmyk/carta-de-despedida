/* ==========================================================
    1) Aparición suave al hacer scroll
   ========================================================== */
const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
    if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
    }
    });
}, { threshold: 0.15 });

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

/* ==========================================================
    2) Música
    ----------------------------------------------------------
    Pon tu canción en la misma carpeta con el nombre: musica.mp3
    (o cambia el nombre en el atributo src del <audio> en index.html)
   ========================================================== */
const audio     = document.getElementById("audio");
const playBtn   = document.getElementById("playBtn");
const iconPlay  = document.getElementById("iconPlay");
const iconPause = document.getElementById("iconPause");
const volume    = document.getElementById("volume");
const toast     = document.getElementById("toast");

const START_DELAY_MS = 1500; // espera antes de empezar
const FADE_MS = 3000;        // duración del fade-in
let fadeTimer = null;

audio.volume = 0;

function setIcons() {
    const playing = !audio.paused;
    iconPlay.hidden = playing;
    iconPause.hidden = !playing;
    playBtn.setAttribute("aria-label", playing ? "Pausar música" : "Reproducir música");
}

function fadeIn() {
    clearInterval(fadeTimer);
    const steps = 40;
    let i = 0;
    fadeTimer = setInterval(() => {
    i++;
    audio.volume = Math.min(1, parseFloat(volume.value) * (i / steps));
    if (i >= steps) clearInterval(fadeTimer);
    }, FADE_MS / steps);
}

async function startMusic() {
    try {
    await audio.play();
    fadeIn();
    toast.hidden = true;
    } catch (err) {
    // Autoplay bloqueado: se inicia con el primer toque o clic
    toast.hidden = false;
    const unlock = () => {
        audio.play().then(() => {
        fadeIn();
        toast.hidden = true;
        }).catch(() => {});
    };
    document.addEventListener("pointerdown", unlock, { once: true });
    document.addEventListener("keydown", unlock, { once: true });
    }
    setIcons();
}

// Inicio automático 1.5 segundos después de cargar la página
window.addEventListener("load", () => setTimeout(startMusic, START_DELAY_MS));

// Play / Pausa
playBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (audio.paused) {
    audio.play().then(() => { fadeIn(); setIcons(); }).catch(() => {});
    } else {
    clearInterval(fadeTimer);
    audio.pause();
    setIcons();
    }
    toast.hidden = true;
});

// Volumen en tiempo real
volume.addEventListener("input", () => {
    clearInterval(fadeTimer);
    audio.volume = parseFloat(volume.value);
});

audio.addEventListener("play", setIcons);
audio.addEventListener("pause", setIcons);
audio.addEventListener("error", () => {
    toast.textContent = "No encuentro musica.mp3. Colócalo junto a index.html.";
    toast.hidden = false;
});