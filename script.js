/* =========================================================
   A LITTLE ARCHIVE FOR DELLA
   Vanilla JS. Tanpa framework, tanpa autoplay audio.
   ========================================================= */
(() => {
  'use strict';

  /* ---------------------------------------------------------
     KONFIGURASI MUSIK
     spotifyTrackId : ID lagu "Night Changes - One Direction" di Spotify.
                      WAJIB dicek: buka open.spotify.com, cari lagunya, salin ID
                      dari URL (open.spotify.com/track/<ID>).
     audioSrc       : opsional. Isi dengan path file audio yang kamu punya
                      lisensinya (mis. 'assets/audio/lagu.mp3') untuk memakai
                      pemutar HTML5 sendiri (volume berfungsi penuh).
                      Kosongkan untuk memakai Spotify.
     --------------------------------------------------------- */
  const MUSIC = {
    spotifyTrackId: '5O2P9iiztwhomNh8xkR9lJ',
    audioSrc: ''
  };

  /* Pesan tersembunyi Spider-Man */
  const SPIDEY_MESSAGES = [
    'THWIP! Kamu menemukan satu. Masih ada yang lain, hehe.',
    'With great power comes great responsibility. Termasuk membalas chat teman lama.',
    'Spidey sense tingling: ada yang lagi mikirin kamu dari Padang.',
    'Semua ketemu! Your friendly neighborhood friend, signing off.'
  ];

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduceMotion ? 0 : ms));

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  /* ---------------------------------------------------------
     1. AMPLOP
     --------------------------------------------------------- */
  const cover = $('#cover');
  const openBtn = $('#openLetter');

  openBtn.addEventListener('click', async () => {
    openBtn.disabled = true;
    cover.classList.add('is-open');
    await wait(1900);
    cover.classList.add('is-leaving');
    await wait(800);
    cover.hidden = true;
    document.body.classList.remove('is-locked');
    document.documentElement.classList.add('is-opened');
    window.scrollTo({ top: 0, behavior: 'auto' });
    updateNav();
  });

  /* ---------------------------------------------------------
     2. REVEAL SAAT SCROLL
     --------------------------------------------------------- */
  const revealTargets = $$('.reveal, .birthday-letter, .letter-reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealTargets.forEach((el) => io.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  }

  /* Surat ulang tahun: paragraf muncul bergantian */
  $$('.letter-reveal').forEach((el, i) => { el.style.transitionDelay = `${Math.min(i % 4, 3) * 0.08}s`; });

  /* ---------------------------------------------------------
     3. NAVIGASI: progress, bab sebelumnya / berikutnya
     --------------------------------------------------------- */
  const sections = $$('main > section');
  const navLabel = $('#navLabel');
  const progressBar = $('#progressBar');
  const prevBtn = $('[data-nav="prev"]');
  const nextBtn = $('[data-nav="next"]');
  const toTop = $('#toTop');
  let currentIndex = 0;

  const scrollToSection = (el) => {
    const offset = 54; // tinggi top bar
    const top = el.getBoundingClientRect().top + window.scrollY - (el.id === 'interlude' ? 0 : offset) + 2;
    window.scrollTo({ top: Math.max(top, 0), behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  function updateNav() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = `${max > 0 ? Math.min(100, (y / max) * 100) : 0}%`;
    toTop.classList.toggle('is-shown', y > 700);

    const probe = y + window.innerHeight * 0.4;
    let idx = 0;
    sections.forEach((s, i) => { if (s.offsetTop <= probe) idx = i; });
    if (idx !== currentIndex || !navLabel.dataset.ready) {
      currentIndex = idx;
      navLabel.textContent = sections[idx].dataset.label || '';
      navLabel.dataset.ready = '1';
    }
    prevBtn.disabled = idx === 0;
    nextBtn.disabled = idx === sections.length - 1;
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { updateNav(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', updateNav);

  prevBtn.addEventListener('click', () => {
    // Jika sudah agak turun dari awal bab, tombol pertama kembali ke awal bab ini
    const cur = sections[currentIndex];
    const intoSection = window.scrollY - cur.offsetTop > 140;
    scrollToSection(intoSection ? cur : sections[Math.max(currentIndex - 1, 0)]);
  });
  nextBtn.addEventListener('click', () => scrollToSection(sections[Math.min(currentIndex + 1, sections.length - 1)]));
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
  $$('[data-goto]').forEach((b) => b.addEventListener('click', () => {
    const t = document.getElementById(b.dataset.goto);
    if (t) scrollToSection(t);
  }));

  document.addEventListener('keydown', (e) => {
    if (!document.documentElement.classList.contains('is-opened')) return;
    if (e.target.closest('input, textarea')) return;
    if (!$('#lightbox').hidden) return;
    if (e.key === 'ArrowRight') nextBtn.click();
    if (e.key === 'ArrowLeft') prevBtn.click();
  });

  /* ---------------------------------------------------------
     4. FOTO OPSIONAL (tegar-memory.jpg, della-selfie.jpg)
        Bila file belum ada, blok disembunyikan. Tidak ada gambar rusak.
     --------------------------------------------------------- */
  $$('[data-optional-photo]').forEach((fig) => {
    const img = $('img', fig);
    const show = () => { fig.hidden = false; };
    if (img.complete && img.naturalWidth > 0) show();
    img.addEventListener('load', show, { once: true });
    img.addEventListener('error', () => { fig.hidden = true; }, { once: true });
    // Gambar lazy pada elemen hidden tidak dimuat; paksa muat.
    img.loading = 'eager';
    const src = img.getAttribute('src');
    img.removeAttribute('src');
    img.src = src;
  });

  /* ---------------------------------------------------------
     5. LIGHTBOX
     --------------------------------------------------------- */
  const lightbox = $('#lightbox');
  const lightboxImg = $('#lightboxImg');
  let lastFocus = null;

  const closeLightbox = () => {
    lightbox.hidden = true;
    lightboxImg.removeAttribute('src');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  };
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.zoom-btn');
    if (!btn) return;
    const img = $('img', btn);
    if (!img) return;
    lastFocus = btn;
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    $('#lightboxClose').focus();
  });
  lightbox.addEventListener('click', (e) => { if (e.target !== lightboxImg) closeLightbox(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !lightbox.hidden) closeLightbox(); });

  /* ---------------------------------------------------------
     6. KARTU POS: balik depan / belakang
     --------------------------------------------------------- */
  const flip = $('#postcardFlip');
  flip.addEventListener('click', () => {
    const on = flip.getAttribute('aria-pressed') === 'true';
    flip.setAttribute('aria-pressed', String(!on));
    flip.setAttribute('aria-label', on
      ? 'Kartu pos dari New York. Ketuk untuk membalik.'
      : 'Sisi belakang kartu pos untuk Della. Ketuk untuk membalik kembali.');
  });

  /* ---------------------------------------------------------
     7. EASTER EGG SPIDER-MAN
     --------------------------------------------------------- */
  const toast = $('#toast');
  let toastTimer;
  let eggIndex = 0;
  $$('[data-spidey]').forEach((btn) => btn.addEventListener('click', () => {
    toast.textContent = SPIDEY_MESSAGES[Math.min(eggIndex, SPIDEY_MESSAGES.length - 1)];
    eggIndex = (eggIndex + 1) % SPIDEY_MESSAGES.length;
    toast.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-shown'), 3800);
  }));
  // Kejutan kecil: ketuk lencana "THWIP!"
  const thwip = $('.comic-note');
  if (thwip) {
    thwip.style.cursor = 'pointer';
    thwip.addEventListener('click', () => $$('[data-spidey]')[0]?.click());
  }

  /* ---------------------------------------------------------
     8. MUSIC PLAYER
        Mode Spotify (default) memakai Spotify iFrame API; mode file memakai <audio>.
        Tidak ada autoplay: lagu hanya berbunyi setelah tombol play ditekan.
     --------------------------------------------------------- */
  const player = $('#player');
  const playBtn = $('#playerPlay');
  const progress = $('#playerProgress');
  const curEl = $('#playerCur');
  const durEl = $('#playerDur');
  const volRow = $('#playerVolRow');
  const volInput = $('#playerVolume');
  const noteEl = $('#playerNote');
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  $('#playerMin').addEventListener('click', () => player.classList.add('is-minimized'));
  $('#playerOpen').addEventListener('click', () => player.classList.remove('is-minimized'));

  const setPlaying = (on) => {
    player.classList.toggle('is-playing', on);
    playBtn.setAttribute('aria-label', on ? 'Jeda lagu' : 'Putar lagu');
  };
  const setProgress = (pos, dur) => {
    if (!dur) return;
    progress.max = dur;
    progress.value = pos;
    curEl.textContent = fmt(pos);
    durEl.textContent = fmt(dur);
  };
  const enableControls = () => { playBtn.disabled = false; progress.disabled = false; };

  if (MUSIC.audioSrc) {
    /* ---- Mode file audio sendiri ---- */
    const audio = new Audio(MUSIC.audioSrc);
    audio.preload = 'metadata';
    audio.volume = Number(volInput.value);
    volRow.hidden = false;
    $('.player__embed').hidden = true;
    noteEl.textContent = '';
    enableControls();
    playBtn.addEventListener('click', () => (audio.paused ? audio.play() : audio.pause()));
    audio.addEventListener('play', () => setPlaying(true));
    audio.addEventListener('pause', () => setPlaying(false));
    audio.addEventListener('ended', () => setPlaying(false));
    audio.addEventListener('timeupdate', () => setProgress(audio.currentTime, audio.duration));
    audio.addEventListener('loadedmetadata', () => setProgress(0, audio.duration));
    progress.addEventListener('input', () => { audio.currentTime = Number(progress.value); });
    volInput.addEventListener('input', () => { audio.volume = Number(volInput.value); });
  } else {
    /* ---- Mode Spotify embed ---- */
    let controller = null;
    let scrubbing = false;

    window.onSpotifyIframeApiReady = (IFrameAPI) => {
      IFrameAPI.createController(
        $('#spotifyEmbed'),
        { uri: `spotify:track:${MUSIC.spotifyTrackId}`, width: '100%', height: 80 },
        (ctrl) => {
          controller = ctrl;
          enableControls();
          noteEl.textContent = 'Lagu lewat Spotify resmi. Masuk ke akun Spotify di dalam pemutar untuk mendengar lagu penuh; tanpa login, Spotify hanya memutar cuplikan.';
          ctrl.addListener('playback_update', (e) => {
            const d = e.data || {};
            setPlaying(!d.isPaused);
            if (!scrubbing) setProgress((d.position || 0) / 1000, (d.duration || 0) / 1000);
          });
        }
      );
    };

    const s = document.createElement('script');
    s.src = 'https://open.spotify.com/embed/iframe-api/v1';
    s.async = true;
    s.onerror = () => { noteEl.textContent = 'Pemutar Spotify tidak bisa dimuat (periksa koneksi internet).'; };
    document.body.appendChild(s);

    playBtn.addEventListener('click', () => controller && controller.togglePlay());
    progress.addEventListener('pointerdown', () => { scrubbing = true; });
    progress.addEventListener('input', () => { curEl.textContent = fmt(Number(progress.value)); });
    progress.addEventListener('change', () => {
      if (controller) controller.seek(Number(progress.value));
      scrubbing = false;
    });
    // Volume tidak didukung Spotify iFrame API, jadi kontrolnya disembunyikan.
  }
})();
