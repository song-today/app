const pages = document.querySelector('.pages');
const dots = document.querySelectorAll('.dots button');

// Highlight the dot of the page currently in view
pages.addEventListener('scroll', () => {
    const index = Math.round(pages.scrollLeft / pages.clientWidth);
    dots.forEach((dot, i) => dot.classList.toggle('active', i === index));
}, { passive: true });

// Tapping a dot jumps to its page
dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
        pages.scrollTo({ left: i * pages.clientWidth, behavior: 'smooth' });
    });
});


/* LAST SONG */

// Test data for now; later this can be the URL of the database/API
const SONGS_URL = 'songs.json';

const lastPage = document.querySelector('.last');
const playBtn = document.querySelector('#playBtn');
const playIcon = playBtn.querySelector('img');

let lastSong = null;
let player = null;
let playerReady = false;

// Load all songs, newest first
async function loadSongs() {
    const response = await fetch(SONGS_URL);
    if (!response.ok) throw new Error(`Could not load ${SONGS_URL} (${response.status})`);
    const songs = await response.json();
    return songs.sort((a, b) => new Date(b.date) - new Date(a.date));
}

// YouTube has a free thumbnail for every video
function coverUrl(youtubeId) {
    return `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;
}

// "Today", "Yesterday" or a short date like "Dec 12"
function formatDay(date) {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return 'Today';
    if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function formatTime(date) {
    return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

function showLastSong(song) {
    const date = new Date(song.date);

    lastPage.querySelector('.day').textContent = formatDay(date);
    lastPage.querySelector('.time').textContent = formatTime(date);
    lastPage.querySelector('.person').textContent = song.person;
    lastPage.querySelector('.song').textContent = `${song.title} – ${song.artist}`;
    lastPage.querySelector('#message').textContent = song.message;

    const cover = lastPage.querySelector('#cover');
    cover.src = coverUrl(song.youtubeId);
    cover.alt = `${song.title} by ${song.artist}`;
}


/* PLAYER */

// Load the YouTube IFrame API; it calls onYouTubeIframeAPIReady when ready
const ytScript = document.createElement('script');
ytScript.src = 'https://www.youtube.com/iframe_api';
document.head.appendChild(ytScript);

function onYouTubeIframeAPIReady() {
    player = new YT.Player('player', {
        playerVars: {
            playsinline: 1, // play inside the page on iPhone, not fullscreen
            controls: 0,
            fs: 0,
        },
        events: {
            onReady: () => {
                playerReady = true;
                if (lastSong) player.cueVideoById(lastSong.youtubeId);
            },
            onStateChange: (event) => {
                setPlayIcon(event.data === YT.PlayerState.PLAYING);
            },
            onError: (event) => {
                // 101/150: the owner doesn't allow embedding. 100: video removed
                console.warn('YouTube player error', event.data, lastSong);
                setPlayIcon(false);
            },
        },
    });
}

function setPlayIcon(playing) {
    playIcon.src = playing ? 'icons/pause.svg' : 'icons/play.svg';
    playBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
}

playBtn.addEventListener('click', () => {
    if (!playerReady || !lastSong) return;
    if (player.getPlayerState() === YT.PlayerState.PLAYING) {
        player.pauseVideo();
    } else {
        player.playVideo();
    }
});


/* START */

loadSongs()
    .then((songs) => {
        lastSong = songs[0];
        if (!lastSong) return;
        showLastSong(lastSong);
        if (playerReady) player.cueVideoById(lastSong.youtubeId);
    })
    .catch((error) => console.error(error));
