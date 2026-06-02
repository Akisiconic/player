// Public-domain hip-hop instrumentals by Thomas Park (CC0)
// https://archive.org/details/1000HipHopSongsInADay
const BASE = "https://archive.org/download/1000HipHopSongsInADay/";
const FILE = "Track20210515103131639777.";

const tracks = [
  { title: "Street Cypher",     artist: "Thomas Park", file: FILE + "0.mp3",  albumColor: ["#0d0d1a", "#1a1040", "#4040a0"] },
  { title: "Trap House",        artist: "Thomas Park", file: FILE + "1.mp3",  albumColor: ["#1a0808", "#401010", "#a04040"] },
  { title: "Night Drive",       artist: "Thomas Park", file: FILE + "2.mp3",  albumColor: ["#080d1a", "#102040", "#2060a0"] },
  { title: "Hustler's Anthem",  artist: "Thomas Park", file: FILE + "3.mp3",  albumColor: ["#0d1a08", "#204010", "#40a020"] },
  { title: "Cold World",        artist: "Thomas Park", file: FILE + "4.mp3",  albumColor: ["#1a1000", "#3d2800", "#8b6010"] },
  { title: "Grind Season",      artist: "Thomas Park", file: FILE + "5.mp3",  albumColor: ["#1a0010", "#400030", "#a000a0"] },
  { title: "Bounce Back",       artist: "Thomas Park", file: FILE + "6.mp3",  albumColor: ["#001a10", "#003d22", "#007a50"] },
  { title: "Afro Swing",        artist: "Thomas Park", file: FILE + "7.mp3",  albumColor: ["#1a0a00", "#3d1e00", "#a04400"] },
  { title: "Lagos Nights",      artist: "Thomas Park", file: FILE + "8.mp3",  albumColor: ["#0a1a00", "#1e3d00", "#44a000"] },
  { title: "Real Ones",         artist: "Thomas Park", file: FILE + "9.mp3",  albumColor: ["#0d0808", "#301010", "#803030"] },
];

let currentIndex = 0;
let isPlaying    = false;

const audio = new Audio();
audio.crossOrigin = "anonymous";

// DOM refs
const playBtn       = document.getElementById("play-btn");
const iconPlay      = playBtn.querySelector(".icon-play");
const iconPause     = playBtn.querySelector(".icon-pause");
const prevBtn       = document.getElementById("prev-btn");
const nextBtn       = document.getElementById("next-btn");
const songTitle     = document.getElementById("song-title");
const artistName    = document.getElementById("artist-name");
const albumImg      = document.getElementById("album-img");
const albumArt      = document.querySelector(".album-art");
const progressBar   = document.getElementById("progress-bar");
const progressFill  = document.getElementById("progress-fill");
const progressThumb = document.getElementById("progress-thumb");
const currentTimeEl = document.getElementById("current-time");
const totalTimeEl   = document.getElementById("total-time");

function generateAlbumSVG(colors, title) {
  const [c1, c2, c3] = colors;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220" viewBox="0 0 220 220">
    <defs>
      <radialGradient id="bg" cx="40%" cy="35%">
        <stop offset="0%" stop-color="${c2}"/>
        <stop offset="100%" stop-color="${c1}"/>
      </radialGradient>
    </defs>
    <rect width="220" height="220" fill="url(#bg)"/>
    <circle cx="110" cy="80"  r="45" fill="${c3}" opacity="0.2"/>
    <circle cx="60"  cy="160" r="30" fill="${c3}" opacity="0.14"/>
    <circle cx="170" cy="140" r="38" fill="${c3}" opacity="0.12"/>
    <text x="110" y="118" text-anchor="middle" font-family="sans-serif"
          font-size="48" fill="rgba(255,255,255,0.15)">${title.charAt(0)}</text>
  </svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

function formatTime(secs) {
  if (!isFinite(secs) || isNaN(secs)) return "0:00";
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function loadTrack(index, autoplay) {
  const track = tracks[index];
  songTitle.textContent  = track.title;
  artistName.textContent = track.artist;
  albumImg.src = generateAlbumSVG(track.albumColor, track.title);
  totalTimeEl.textContent = "0:00";
  currentTimeEl.textContent = "0:00";
  progressFill.style.width = "0%";
  progressThumb.style.left = "0%";

  audio.src = BASE + encodeURIComponent(track.file);
  audio.load();

  if (autoplay) {
    audio.play().catch(() => {});
  }
}

function updateUI(playing) {
  isPlaying = playing;
  if (playing) {
    iconPlay.classList.add("hidden");
    iconPause.classList.remove("hidden");
    albumArt.classList.add("spinning");
  } else {
    iconPause.classList.add("hidden");
    iconPlay.classList.remove("hidden");
    albumArt.classList.remove("spinning");
  }
}

// Audio events
audio.addEventListener("timeupdate", () => {
  const cur = audio.currentTime;
  const dur = audio.duration || 0;
  const pct = dur > 0 ? (cur / dur) * 100 : 0;
  progressFill.style.width = pct + "%";
  progressThumb.style.left = pct + "%";
  currentTimeEl.textContent = formatTime(cur);
  if (dur > 0) totalTimeEl.textContent = formatTime(dur);
});

audio.addEventListener("play",  () => updateUI(true));
audio.addEventListener("pause", () => updateUI(false));
audio.addEventListener("ended", () => {
  currentIndex = (currentIndex + 1) % tracks.length;
  loadTrack(currentIndex, true);
});

audio.addEventListener("error", () => {
  songTitle.textContent = tracks[currentIndex].title + " (loading…)";
});

// Controls
playBtn.addEventListener("click", () => {
  if (audio.paused) {
    audio.play().catch(() => {});
  } else {
    audio.pause();
  }
});

nextBtn.addEventListener("click", () => {
  currentIndex = (currentIndex + 1) % tracks.length;
  loadTrack(currentIndex, isPlaying);
});

prevBtn.addEventListener("click", () => {
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
  } else {
    currentIndex = (currentIndex - 1 + tracks.length) % tracks.length;
    loadTrack(currentIndex, isPlaying);
  }
});

// Progress bar seek
function seekTo(e) {
  const rect = progressBar.getBoundingClientRect();
  const pct  = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  if (isFinite(audio.duration)) {
    audio.currentTime = pct * audio.duration;
  }
}

progressBar.addEventListener("click", seekTo);

let isDragging = false;
progressBar.addEventListener("mousedown", (e) => {
  isDragging = true;
  seekTo(e);
});
document.addEventListener("mousemove", (e) => {
  if (isDragging) seekTo(e);
});
document.addEventListener("mouseup", () => { isDragging = false; });

loadTrack(currentIndex, false);
