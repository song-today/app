// DOTS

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


/* SHARE FORM */

const addBtn = document.querySelector('#addBtn');
const shareForm = document.querySelector('#shareForm');

// Clicking + opens the form; clicking it again (now an ×) closes it
function toggleForm() {
    const isOpen = shareForm.classList.toggle('open');
    addBtn.classList.toggle('open', isOpen);
    addBtn.setAttribute('aria-expanded', isOpen);
}

addBtn.addEventListener('click', toggleForm);


/* LAST SONG */

// Test data for now; later this can be the URL of the database/API
const SONGS_URL = 'songs.json';

const lastPage = document.querySelector('.last');

let lastSong = null;
let player = null;
let playerReady = false;
let onLastPage = true;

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
                startSong();
            },
            onError: (event) => {
                // 101/150: the owner doesn't allow embedding. 100: video removed
                console.warn('YouTube player error', event.data, lastSong);
            },
        },
    });
}

function isPlaying() {
    return player.getPlayerState() === YT.PlayerState.PLAYING;
}

// Runs once both the player and the song data are ready
function startSong() {
    if (!playerReady || !lastSong) return;
    player.loadVideoById(lastSong.youtubeId); // loads and tries to autoplay

    // Browsers block sound until the visitor interacts with the page,
    // so if autoplay was blocked, start on the first tap/click/key instead
    setTimeout(() => {
        if (!isPlaying()) waitForFirstInteraction();
    }, 1500);
}

function waitForFirstInteraction() {
    const events = ['pointerdown', 'pointerup', 'touchend', 'keydown'];
    const play = () => {
        events.forEach((e) => document.removeEventListener(e, play));
        if (onLastPage) player.playVideo();
    };
    events.forEach((e) => document.addEventListener(e, play));
}

// Pause when swiping to another page, resume when coming back
let pausedBySwipe = false;

pages.addEventListener('scroll', () => {
    const nowOnLast = Math.round(pages.scrollLeft / pages.clientWidth) === 0;
    if (nowOnLast === onLastPage || !playerReady) {
        onLastPage = nowOnLast;
        return;
    }
    onLastPage = nowOnLast;

    if (!onLastPage && isPlaying()) {
        player.pauseVideo();
        pausedBySwipe = true;
    } else if (onLastPage && pausedBySwipe) {
        player.playVideo();
        pausedBySwipe = false;
    }
}, { passive: true });


/* START */

loadSongs()
    .then((songs) => {
        lastSong = songs[0];
        if (!lastSong) return;
        showLastSong(lastSong);
        startSong();
    })
    .catch((error) => console.error(error));
