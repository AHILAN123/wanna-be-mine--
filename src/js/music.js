// "Our song": Be My Baby, streamed from the official YouTube upload (nothing copied into the repo).
// - the YouTube player is loaded quietly while she looks at the gift box
// - tapping the gift box starts it (that tap is what lets phones play sound)
// - it plays the clip from song.start to song.end (0:32 → 0:49), then fades out; leaving Home fades it out early
// - the player stays visible in an "our song" card on Home (YouTube requires a visible player ≥ 200×200)
// - a little vinyl button lets her play / pause any time; if a phone blocks autoplay it pulses "tap to play"

const VINYL = `<svg viewBox="0 0 64 64" aria-hidden="true">
  <circle cx="32" cy="32" r="30" fill="#2A1A0C"/>
  <circle cx="32" cy="32" r="25" fill="none" stroke="#4A3320" stroke-width="1"/>
  <circle cx="32" cy="32" r="20" fill="none" stroke="#4A3320" stroke-width="1"/>
  <circle cx="32" cy="32" r="15" fill="none" stroke="#4A3320" stroke-width="1"/>
  <path d="M14 22 A 21 21 0 0 1 26 12" stroke="#fff" stroke-opacity=".25" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <circle cx="32" cy="32" r="10" fill="#FFD21F"/>
  <circle cx="32" cy="32" r="10" fill="none" stroke="#C4860A" stroke-width="1"/>
  <circle cx="32" cy="32" r="2.2" fill="#2A1A0C"/>
</svg>`;

let apiPromise = null;
function loadYouTubeAPI() {
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve, reject) => {
    if (window.YT?.Player) return resolve(window.YT);
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve(window.YT);
    };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.async = true;
    s.onerror = reject;
    document.head.append(s);
  });
  return apiPromise;
}

export function initSong(content) {
  const S = content.song;
  const host = document.getElementById('our-song');
  if (!S?.youtubeId || !host) return null;

  const ids = [S.youtubeId, ...(S.fallbackIds || [])];
  let idIndex = 0;
  // the clip: from `start` to `end` seconds into the song (e.g. 0:32 → 0:49)
  const startAt = Number(S.start) || 0;
  const endAt = Number(S.end) || startAt + (Number(S.playSeconds) || 35);
  const FADE_OUT = 1.6; // seconds — begins this long before `end`, so the music is silent right at `end`

  // ── the card on Home
  host.querySelector('.song-kicker').textContent = S.kicker || 'our song';
  host.querySelector('.song-title').textContent = S.title || '';
  host.querySelector('.song-artist').textContent = S.artist ? `— ${S.artist}` : '';
  host.querySelector('.song-note').textContent = S.note || '';

  // ── floating vinyl button
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'song-fab';
  btn.innerHTML = `<span class="song-fab-disc">${VINYL}</span><span class="song-fab-label hand"></span>`;
  btn.setAttribute('aria-label', `Play our song: ${S.title}`);
  document.body.append(btn);
  const label = btn.querySelector('.song-fab-label');

  let player = null;
  let ready = false;
  let wantAuto = false; // started by the gift tap
  let auto = false;
  let onHome = true;
  let fading = false;
  let fadeTimer = 0;
  let blockedCheck = 0;

  const isPlaying = () => ready && player.getPlayerState?.() === window.YT.PlayerState.PLAYING;
  const setUI = () => {
    const playing = isPlaying();
    btn.classList.toggle('is-playing', playing);
    btn.setAttribute('aria-label', `${playing ? 'Pause' : 'Play'} our song: ${S.title}`);
    if (playing) { btn.classList.remove('is-blocked'); label.textContent = '♪'; }
    else if (!btn.classList.contains('is-blocked')) label.textContent = '';
  };

  const fadeTo = (target, ms, done) => {
    clearInterval(fadeTimer);
    if (!ready) return done?.();
    let v = player.getVolume?.() ?? 0;
    const steps = Math.max(1, Math.round(ms / 50));
    const delta = (target - v) / steps;
    let i = 0;
    fadeTimer = setInterval(() => {
      i++;
      v += delta;
      player.setVolume(Math.max(0, Math.min(100, Math.round(v))));
      if (i >= steps) { clearInterval(fadeTimer); done?.(); }
    }, 50);
  };

  const play = (isAuto) => {
    auto = isAuto;
    if (!ready) { wantAuto = isAuto; return; }
    clearInterval(fadeTimer);
    fading = false;
    player.setVolume(0);
    player.unMute();
    player.seekTo(startAt, true); // every play starts the clip from the top
    player.playVideo(); // inside the tap → allowed on most phones
    fadeTo(85, 1200);
    clearTimeout(blockedCheck);
    // some phones (mostly iPhone Safari) still refuse: then invite one more tap
    blockedCheck = setTimeout(() => {
      if (!isPlaying()) {
        btn.classList.add('is-blocked');
        label.textContent = S.tapToPlay || 'tap to play ♪';
      }
    }, 2200);
  };

  const stop = (ms = 1600) => {
    auto = false;
    wantAuto = false;
    if (!ready) return;
    fading = true;
    fadeTo(0, ms, () => {
      player.pauseVideo();
      fading = false;
    });
  };

  // stop at `end`: start fading a moment before so the music is silent exactly at `end`
  setInterval(() => {
    if (!fading && isPlaying() && player.getCurrentTime() >= endAt - FADE_OUT) stop(FADE_OUT * 1000);
    setUI();
  }, 200);

  btn.addEventListener('click', () => {
    if (isPlaying()) stop(800);
    else { btn.classList.remove('is-blocked'); play(false); }
  });

  const build = async () => {
    const YT = await loadYouTubeAPI();
    const mount = host.querySelector('.song-player');
    player = new YT.Player(mount, {
      host: 'https://www.youtube-nocookie.com',
      videoId: ids[idIndex],
      width: '100%',
      height: '100%',
      playerVars: { start: startAt, playsinline: 1, rel: 0, modestbranding: 1, fs: 0, iv_load_policy: 3, disablekb: 1, origin: location.origin },
      events: {
        onReady: () => {
          ready = true;
          if (new URLSearchParams(location.search).has('debugsong')) window.__songPlayer = player; // for testing only
          player.setVolume(0);
          if (wantAuto) play(true);
        },
        onStateChange: setUI,
        onError: (e) => {
          // 101/150: this upload can't be embedded here → try the next official upload
          if ((e.data === 101 || e.data === 150 || e.data === 100) && idIndex < ids.length - 1) {
            idIndex++;
            player.loadVideoById({ videoId: ids[idIndex], startSeconds: startAt });
            if (!wantAuto && !auto) player.pauseVideo();
          }
        },
      },
    });
  };

  return {
    /** load the YouTube player quietly in the background */
    preload: () => build().catch(() => btn.remove()),
    /** call from the gift-box tap */
    startFromGift: () => play(true),
    /** tell the song which page is showing */
    setRoute: (route) => {
      onHome = route === 'home';
      btn.classList.toggle('is-away', !onHome);
      if (!onHome && (auto || isPlaying())) stop(1200); // the song belongs to Home
    },
  };
}
