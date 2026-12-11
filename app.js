/**
 * SHIN JAEHO · Podcast Portfolio Studio Controller
 * 1. 공통 유틸리티 (토스트, 클립보드 복사)
 * 2. 히어로 미디어 제어 (초기 1회 유성 → 2회차 자동 음소거, IndexedDB/localStorage 캐시, 무드 필터)
 * 3. 서브 뷰 렌더링 (HOST PROFILE / EPISODES / GUESTBOOK)
 * 4. 2-Depth 프로젝트 상세 모달 (좌측 산출물 갤러리 + 우측 Show Notes)
 * 5. 멀티캠 스위처 & PIP 전환 컨트롤러
 */

(() => {
  'use strict';

  const { CAM_META, EPISODES, ROADMAP_ROW_1, ROADMAP_ROW_2, PROJECT_HISTORY } =
    window.PORTFOLIO_DATA || {
      CAM_META: {},
      EPISODES: [],
      ROADMAP_ROW_1: [],
      ROADMAP_ROW_2: [],
      PROJECT_HISTORY: []
    };

  // =========================================================================
  // 1. 공통 유틸리티 (상태 알림 토스트 & 클립보드 복사)
  // =========================================================================
  const studioToast = document.getElementById('studioToast');
  let toastTimer = null;

  function showToast(message) {
    if (!studioToast) return;
    studioToast.textContent = message;
    studioToast.classList.remove('opacity-0');
    studioToast.classList.add('opacity-100');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      studioToast.classList.remove('opacity-100');
      studioToast.classList.add('opacity-0');
    }, 3000);
  }

  function copyToClipboard(text, label) {
    if (!text) return;
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:-9999px;opacity:0;';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(`📋 ${label}(${text})가 클립보드에 복사되었습니다.`);
    } catch (e) {
      showToast(`⚠️ 복사에 실패했습니다. 직접 선택해 주세요: ${text}`);
    }
  }

  // =========================================================================
  // 2. 히어로 미디어(이미지/동영상) 로드 / 캐시 / 드래그&드롭 / 무드 필터
  // =========================================================================
  const HERO_CACHE_KEY = 'shin_jaeho_simpson_hero_v1';
  const HERO_VIDEO_DB_NAME = 'shin_jaeho_studio_media_v1';
  const HERO_VIDEO_STORE = 'hero_media';
  const HERO_VIDEO_KEY = 'hero_video_blob';

  const heroStudioImg = document.getElementById('heroStudioImg');
  const heroStudioVideo = document.getElementById('heroStudioVideo');
  const heroFileInput = document.getElementById('heroFileInput');
  const btnReplaceHero = document.getElementById('btnReplaceHero');
  const btnToggleVideoMute = document.getElementById('btnToggleVideoMute');
  const studioStage = document.getElementById('studioStage');
  const soundConfirmModal = document.getElementById('soundConfirmModal');
  const btnConfirmSound = document.getElementById('btnConfirmSound');
  const btnConfirmMute = document.getElementById('btnConfirmMute');

  let isPlaying = true;
  let currentVideoObjectUrl = null;
  let hasCompletedFirstPlay = false;
  let userToggledMute = false;
  let hasConfirmedAudioGate = false;

  function updateVideoMuteButton() {
    if (!btnToggleVideoMute || !heroStudioVideo) return;
    btnToggleVideoMute.textContent = heroStudioVideo.muted ? '🔇 음소거' : '🔊 소리 켜짐';
  }

  function dismissSoundConfirmModal() {
    soundConfirmModal?.classList.add('hidden');
  }

  // 컨펌 알럿 선택 이후 영상 재생 (소리 켜기 선택 시 첫 1회 유성 → 2회차부터 자동 음소거)
  function playHeroVideoWithFirstSoundRule() {
    if (!heroStudioVideo || !isPlaying || !hasConfirmedAudioGate) return;
    if (!hasCompletedFirstPlay && !userToggledMute) {
      heroStudioVideo.muted = false;
      updateVideoMuteButton();
      const playPromise = heroStudioVideo.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          heroStudioVideo.muted = true;
          updateVideoMuteButton();
          heroStudioVideo.play().catch(() => {});
        });
      }
    } else {
      updateVideoMuteButton();
      heroStudioVideo.play().catch(() => {});
    }
  }

  function handleAudioGateChoice(enableSound) {
    if (hasConfirmedAudioGate) return;
    hasConfirmedAudioGate = true;
    dismissSoundConfirmModal();

    if (!heroStudioVideo || heroStudioVideo.classList.contains('hidden')) return;

    isPlaying = true;
    iconPause?.classList.remove('hidden');
    iconPlay?.classList.add('hidden');
    eqBars?.classList.remove('eq-paused');

    if (enableSound) {
      hasCompletedFirstPlay = false;
      userToggledMute = false;
      heroStudioVideo.muted = false;
    } else {
      userToggledMute = true;
      heroStudioVideo.muted = true;
    }

    try {
      heroStudioVideo.currentTime = 0;
    } catch (e) {}

    btnToggleVideoMute?.classList.remove('hidden');
    updateVideoMuteButton();
    playHeroVideoWithFirstSoundRule();
  }

  btnConfirmSound?.addEventListener('click', () => handleAudioGateChoice(true));
  btnConfirmMute?.addEventListener('click', () => handleAudioGateChoice(false));

  function openHeroVideoDb() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(HERO_VIDEO_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(HERO_VIDEO_STORE)) {
          db.createObjectStore(HERO_VIDEO_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveHeroVideoToDb(blob) {
    try {
      const db = await openHeroVideoDb();
      const tx = db.transaction(HERO_VIDEO_STORE, 'readwrite');
      tx.objectStore(HERO_VIDEO_STORE).put(blob, HERO_VIDEO_KEY);
    } catch (e) {}
  }

  async function loadHeroVideoFromDb() {
    try {
      const db = await openHeroVideoDb();
      return await new Promise((resolve) => {
        const tx = db.transaction(HERO_VIDEO_STORE, 'readonly');
        const req = tx.objectStore(HERO_VIDEO_STORE).get(HERO_VIDEO_KEY);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
    } catch (e) {
      return null;
    }
  }

  async function clearHeroVideoFromDb() {
    try {
      const db = await openHeroVideoDb();
      const tx = db.transaction(HERO_VIDEO_STORE, 'readwrite');
      tx.objectStore(HERO_VIDEO_STORE).delete(HERO_VIDEO_KEY);
    } catch (e) {}
  }

  function showRealHeroImg(src) {
    if (!heroStudioImg) return;
    if (heroStudioVideo) {
      heroStudioVideo.pause();
      heroStudioVideo.classList.add('hidden');
    }
    btnToggleVideoMute?.classList.add('hidden');
    heroStudioImg.src = src;
    heroStudioImg.style.display = '';
    heroStudioImg.classList.remove('hidden');
  }

  function showRealHeroVideo(source) {
    if (!heroStudioVideo) return;
    if (currentVideoObjectUrl) {
      URL.revokeObjectURL(currentVideoObjectUrl);
      currentVideoObjectUrl = null;
    }
    let nextSrc = '';
    if (source instanceof Blob) {
      currentVideoObjectUrl = URL.createObjectURL(source);
      nextSrc = currentVideoObjectUrl;
    } else if (typeof source === 'string') {
      nextSrc = source;
    }
    if (!nextSrc) return;

    hasCompletedFirstPlay = false;
    userToggledMute = false;
    if (heroStudioImg) {
      heroStudioImg.style.display = 'none';
      heroStudioImg.classList.add('hidden');
    }
    heroStudioVideo.src = nextSrc;
    heroStudioVideo.classList.remove('hidden');
    btnToggleVideoMute?.classList.remove('hidden');
    if (hasConfirmedAudioGate) {
      playHeroVideoWithFirstSoundRule();
    }
  }

  if (heroStudioVideo) {
    heroStudioVideo.addEventListener('loadedmetadata', () => {
      if (heroStudioVideo.videoWidth && heroStudioVideo.videoHeight && studioStage) {
        studioStage.style.setProperty('--hero-aspect', `${heroStudioVideo.videoWidth} / ${heroStudioVideo.videoHeight}`);
      }
    });

    heroStudioVideo.addEventListener('loadeddata', () => {
      if (heroStudioImg) {
        heroStudioImg.style.display = 'none';
        heroStudioImg.classList.add('hidden');
      }
      heroStudioVideo.classList.remove('hidden');
      btnToggleVideoMute?.classList.remove('hidden');
      updateVideoMuteButton();
      if (hasConfirmedAudioGate) {
        playHeroVideoWithFirstSoundRule();
      } else {
        heroStudioVideo.pause();
      }
    });

    heroStudioVideo.addEventListener('ended', () => {
      if (!hasCompletedFirstPlay) {
        hasCompletedFirstPlay = true;
        if (!userToggledMute) {
          heroStudioVideo.muted = true;
          updateVideoMuteButton();
        }
      }
      heroStudioVideo.currentTime = 0;
      if (isPlaying && hasConfirmedAudioGate) {
        heroStudioVideo.play().catch(() => {});
      }
    });

    heroStudioVideo.addEventListener('error', async () => {
      heroStudioVideo.classList.add('hidden');
      btnToggleVideoMute?.classList.add('hidden');
      const cachedVideo = await loadHeroVideoFromDb();
      if (cachedVideo) {
        showRealHeroVideo(cachedVideo);
        return;
      }
      dismissSoundConfirmModal();
      hasConfirmedAudioGate = true;
      try {
        const cachedImg = localStorage.getItem(HERO_CACHE_KEY);
        if (cachedImg) {
          showRealHeroImg(cachedImg);
        }
      } catch (e) {}
    });
  }

  if (heroStudioImg) {
    heroStudioImg.addEventListener('load', () => {
      if (heroStudioImg.naturalWidth && heroStudioImg.naturalHeight && studioStage) {
        studioStage.style.setProperty('--hero-aspect', `${heroStudioImg.naturalWidth} / ${heroStudioImg.naturalHeight}`);
      }
    });
  }

  function compressAndCacheImage(file, onDone) {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const rawUrl = ev.target?.result;
      if (typeof rawUrl !== 'string') return;
      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 1600;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            onDone(canvas.toDataURL('image/jpeg', 0.86));
            return;
          }
        } catch (e) {}
        onDone(rawUrl);
      };
      img.onerror = () => onDone(rawUrl);
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  }

  async function handleHeroMediaFile(file) {
    if (!file) return;
    if (file.type.startsWith('video/')) {
      showRealHeroVideo(file);
      try { localStorage.removeItem(HERO_CACHE_KEY); } catch (e) {}
      await saveHeroVideoToDb(file);
      showToast('🎬 배경 동영상이 적용되었습니다. (자동 반복 재생)');
    } else if (file.type.startsWith('image/')) {
      await clearHeroVideoFromDb();
      compressAndCacheImage(file, (dataUrl) => {
        showRealHeroImg(dataUrl);
        try { localStorage.setItem(HERO_CACHE_KEY, dataUrl); } catch (e) {}
        showToast('🖼️ 배경 이미지가 스튜디오 메인에 적용되었습니다.');
      });
    } else {
      showToast('⚠️ 이미지(PNG/JPG) 또는 동영상(MP4/WebM) 파일만 지원합니다.');
    }
  }

  btnReplaceHero?.addEventListener('click', () => heroFileInput?.click());
  heroFileInput?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) handleHeroMediaFile(file);
    e.target.value = '';
  });

  btnToggleVideoMute?.addEventListener('click', () => {
    if (!heroStudioVideo) return;
    userToggledMute = true;
    heroStudioVideo.muted = !heroStudioVideo.muted;
    updateVideoMuteButton();
    showToast(heroStudioVideo.muted ? '🔇 배경 영상 소리를 껐습니다.' : '🔊 배경 영상 소리를 켰습니다.');
  });

  if (studioStage) {
    studioStage.addEventListener('dragover', (e) => {
      e.preventDefault();
      studioStage.classList.add('drop-active');
    });
    studioStage.addEventListener('dragleave', (e) => {
      if (e.target === studioStage) {
        studioStage.classList.remove('drop-active');
      }
    });
    studioStage.addEventListener('drop', (e) => {
      e.preventDefault();
      studioStage.classList.remove('drop-active');
      const file = e.dataTransfer?.files?.[0];
      if (file) handleHeroMediaFile(file);
    });
  }

  // 무드 프리셋 필터 전환
  const moodButtons = document.querySelectorAll('.mood-btn');
  moodButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mood = btn.dataset.mood || 'original';
      moodButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('bg-white/15', active);
        b.classList.toggle('text-white', active);
        b.classList.toggle('font-semibold', active);
        b.classList.toggle('text-slate-300', !active);
        b.classList.toggle('font-medium', !active);
      });
      [heroStudioImg, heroStudioVideo].forEach((el) => {
        if (!el) return;
        el.classList.remove('mood-original', 'mood-midnight', 'mood-vivid');
        el.classList.add(`mood-${mood}`);
      });
    });
  });

  // 좌측 미니 플레이어 재생/일시정지 토글
  const btnTogglePlay = document.getElementById('btnTogglePlay');
  const iconPause = document.getElementById('iconPause');
  const iconPlay = document.getElementById('iconPlay');
  const eqBars = document.getElementById('eqBars');

  btnTogglePlay?.addEventListener('click', () => {
    isPlaying = !isPlaying;
    iconPause?.classList.toggle('hidden', !isPlaying);
    iconPlay?.classList.toggle('hidden', isPlaying);
    eqBars?.classList.toggle('eq-paused', !isPlaying);
    if (heroStudioVideo && !heroStudioVideo.classList.contains('hidden')) {
      if (isPlaying) {
        heroStudioVideo.play().catch(() => {});
      } else {
        heroStudioVideo.pause();
      }
    }
  });

  // =========================================================================
  // 3. 서브 뷰 렌더링 (HOST PROFILE / EPISODES / GUESTBOOK)
  // =========================================================================
  const subStageView = document.getElementById('subStageView');
  const subStageContent = document.getElementById('subStageContent');
  const subStageBackdrop = document.getElementById('subStageBackdrop');
  const heroStageLayer = document.getElementById('heroStageLayer');
  const heroVignette = document.getElementById('heroVignette');
  const pipOverlayUi = document.getElementById('pipOverlayUi');
  const camCutFlash = document.getElementById('camCutFlash');
  const camLabel = document.getElementById('camLabel');
  const camStatusDot = document.getElementById('camStatusDot');
  const btnBackToStudio = document.getElementById('btnBackToStudio');

  function renderAboutView() {
    const mobileRoadmap = [...ROADMAP_ROW_1, ...[...ROADMAP_ROW_2].reverse()];
    return `
      <div class="space-y-10 pb-8">
        <!-- 01. Profile Summary -->
        <section class="space-y-5">
          <div class="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p class="text-xs font-mono text-sky-400 tracking-widest uppercase">01 · HOST SUMMARY</p>
              <h2 class="text-3xl sm:text-4xl font-black text-white tracking-tight mt-1">Profile Summary</h2>
            </div>
            <span class="text-xs font-mono text-slate-400">TOTAL CAREER · 8Y 5M</span>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div class="lg:col-span-6 space-y-5">
              <div class="rounded-3xl bg-white/[0.04] border border-white/10 p-6 sm:p-7">
                <h3 class="text-lg font-bold text-sky-400 mb-3">About Me</h3>
                <p class="text-base text-slate-200 leading-relaxed">
                  8년 5개월 간 금융, 커머스, 공공 등 다양한 도메인에서 기획 및 PMO 업무를 수행해 왔습니다. 단순한 화면 기획을 넘어 팀의 커뮤니케이션을 조율하고 업무 프로세스(Jira/Notion)를 체계화하여
                  <strong class="text-white font-extrabold">"지연 및 결함 0%"</strong>를 이끌어내는 관리형 기획자입니다.
                </p>
              </div>

              <div class="rounded-3xl bg-white/[0.04] border border-white/10 p-6 sm:p-7">
                <h3 class="text-lg font-bold text-sky-400 mb-4">Service Scope</h3>
                <div class="flex flex-wrap gap-2.5">
                  <span class="px-4 py-2 rounded-full bg-white/[0.06] border border-white/15 text-sm font-semibold text-slate-100">Finance / Fintech</span>
                  <span class="px-4 py-2 rounded-full bg-white/[0.06] border border-white/15 text-sm font-semibold text-slate-100">Commerce Platform</span>
                  <span class="px-4 py-2 rounded-full bg-white/[0.06] border border-white/15 text-sm font-semibold text-slate-100">Public &amp; B2B Service</span>
                  <span class="px-4 py-2 rounded-full bg-white/[0.06] border border-white/15 text-sm font-semibold text-slate-100">Back-office (Admin)</span>
                  <span class="px-4 py-2 rounded-full bg-white/[0.06] border border-white/15 text-sm font-semibold text-slate-100">Web3 / NFT</span>
                </div>
              </div>
            </div>

            <div class="lg:col-span-6 space-y-5">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div class="rounded-3xl bg-white/[0.04] border border-white/10 p-6">
                  <h3 class="text-base font-bold text-sky-400 mb-2">Education</h3>
                  <p class="text-lg font-extrabold text-white">계명대학교 졸업</p>
                  <p class="text-sm text-slate-400 mt-1">경제금융학과</p>
                </div>
                <div class="rounded-3xl bg-white/[0.04] border border-white/10 p-6">
                  <h3 class="text-base font-bold text-sky-400 mb-2">Core Competency</h3>
                  <p class="text-lg font-extrabold text-white">UX/UI 설계 &amp; PMO</p>
                  <p class="text-sm text-slate-400 mt-1">프로세스 최적화 리딩</p>
                </div>
              </div>

              <div class="rounded-3xl bg-white/[0.04] border border-white/10 p-6 sm:p-7">
                <h3 class="text-lg font-bold text-sky-400 mb-4">Tools &amp; Skill</h3>
                <ul class="space-y-3 text-sm sm:text-base text-slate-300">
                  <li class="flex items-start gap-3">
                    <span class="px-2.5 py-0.5 rounded-lg bg-pink-500/15 border border-pink-400/30 text-pink-300 font-mono text-xs font-bold shrink-0 mt-0.5">FG</span>
                    <span><strong class="text-white">Figma</strong> 화면 설계, 컴포넌트화, 프로토타이핑</span>
                  </li>
                  <li class="flex items-start gap-3">
                    <span class="px-2.5 py-0.5 rounded-lg bg-sky-500/15 border border-sky-400/30 text-sky-300 font-mono text-xs font-bold shrink-0 mt-0.5">JR</span>
                    <span><strong class="text-white">Jira / Confluence</strong> 이슈 트래킹, 스프린트 관리</span>
                  </li>
                  <li class="flex items-start gap-3">
                    <span class="px-2.5 py-0.5 rounded-lg bg-slate-500/20 border border-white/20 text-slate-200 font-mono text-xs font-bold shrink-0 mt-0.5">NT</span>
                    <span><strong class="text-white">Notion</strong> 운영 업무 위키화, 대시보드 구축</span>
                  </li>
                  <li class="flex items-start gap-3">
                    <span class="px-2.5 py-0.5 rounded-lg bg-amber-500/15 border border-amber-400/30 text-amber-300 font-mono text-xs font-bold shrink-0 mt-0.5">MS</span>
                    <span><strong class="text-white">MS Office</strong> PPT 기획서 작성 및 데이터 정리</span>
                  </li>
                  <li class="flex items-start gap-3">
                    <span class="px-2.5 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 font-mono text-xs font-bold shrink-0 mt-0.5">FE</span>
                    <span><strong class="text-white">HTML / CSS</strong> 퍼블리싱 이해를 통한 개발 소통</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <!-- 02. Company Roadmap (2행 S자 스토리라인 점선 타임라인) -->
        <section class="space-y-6">
          <div class="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p class="text-xs font-mono text-pink-400 tracking-widest uppercase">02 · CAREER PATH</p>
              <h2 class="text-3xl sm:text-4xl font-black text-white tracking-tight mt-1">Company Roadmap</h2>
            </div>
            <span class="text-sm font-mono text-slate-400">2018.03 – 2026.09</span>
          </div>

          <div class="hidden md:block rounded-3xl bg-white/[0.03] border border-white/10 p-8">
            <div class="relative">
              <div class="absolute left-[10%] right-[10%] top-[44px] border-t-2 border-dashed border-sky-400/40"></div>
              <div class="grid grid-cols-5 gap-4 relative z-10">
                ${ROADMAP_ROW_1.map((item) => `
                  <div class="flex flex-col items-center text-center">
                    <span class="px-3.5 py-1 rounded-full text-xs font-mono font-bold ${item.current ? 'bg-sky-500/25 text-sky-300 border border-sky-400/50' : 'bg-sky-500/15 text-sky-300/90 border border-sky-400/30'}">
                      ${item.period}
                    </span>
                    <span class="mt-3 w-4 h-4 rounded-full ${item.current ? 'bg-sky-400 ring-4 ring-sky-400/30' : 'bg-slate-200 ring-4 ring-white/10'}"></span>
                    <p class="mt-3.5 text-base font-extrabold text-white leading-snug">${item.company}</p>
                    <p class="mt-1 text-sm text-slate-400">${item.role}</p>
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="grid grid-cols-5 my-3">
              <div class="col-start-5 flex justify-center">
                <div class="h-12 border-l-2 border-dashed border-sky-400/40"></div>
              </div>
            </div>

            <div class="relative">
              <div class="absolute left-[10%] right-[10%] top-[44px] border-t-2 border-dashed border-slate-500/45"></div>
              <div class="grid grid-cols-5 gap-4 relative z-10">
                ${ROADMAP_ROW_2.map((item) => `
                  <div class="flex flex-col items-center text-center">
                    <span class="px-3.5 py-1 rounded-full text-xs font-mono font-semibold bg-white/[0.06] text-slate-300 border border-white/15">
                      ${item.period}
                    </span>
                    <span class="mt-3 w-4 h-4 rounded-full bg-slate-500 ring-4 ring-white/5"></span>
                    <p class="mt-3.5 text-base font-bold text-slate-100 leading-snug">${item.company}</p>
                    <p class="mt-1 text-sm text-slate-400">${item.role}</p>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="md:hidden rounded-3xl bg-white/[0.03] border border-white/10 p-6">
            <div class="relative border-l-2 border-dashed border-sky-400/35 pl-6 space-y-5">
              ${mobileRoadmap.map((item) => `
                <div class="relative">
                  <span class="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full ${item.current ? 'bg-sky-400 ring-4 ring-sky-400/25' : 'bg-slate-400'}"></span>
                  <span class="text-xs font-mono text-sky-300">${item.period}</span>
                  <p class="text-base font-bold text-white mt-0.5">${item.company}</p>
                  <p class="text-sm text-slate-400">${item.role}</p>
                </div>
              `).join('')}
            </div>
          </div>
        </section>

        <!-- 03. 주요 프로젝트 히스토리 -->
        <section class="space-y-5">
          <div class="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p class="text-xs font-mono text-amber-400 tracking-widest uppercase">03 · PROJECT HISTORY</p>
              <h2 class="text-3xl sm:text-4xl font-black text-white tracking-tight mt-1">주요 프로젝트 히스토리</h2>
            </div>
            <span class="text-sm font-mono text-slate-400">TOTAL ${PROJECT_HISTORY.length} PROJECTS</span>
          </div>

          <div class="rounded-3xl bg-white/[0.03] border border-white/10 overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="bg-white/[0.06] border-b border-white/10 text-sm font-bold text-slate-200">
                    <th class="py-4 px-5 whitespace-nowrap">수행 기간</th>
                    <th class="py-4 px-5">프로젝트명</th>
                    <th class="py-4 px-5 whitespace-nowrap">소속 회사</th>
                    <th class="py-4 px-5 whitespace-nowrap">도메인/구분</th>
                    <th class="py-4 px-5 whitespace-nowrap">역할</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-white/10 text-sm sm:text-base">
                  ${PROJECT_HISTORY.map((row) => `
                    <tr class="hover:bg-white/[0.04] transition">
                      <td class="py-4 px-5 font-mono text-sm text-sky-300 whitespace-nowrap">${row.period}</td>
                      <td class="py-4 px-5 font-bold text-white">${row.name}</td>
                      <td class="py-4 px-5 text-slate-300 whitespace-nowrap">${row.company}</td>
                      <td class="py-4 px-5 text-slate-300 whitespace-nowrap">${row.domain}</td>
                      <td class="py-4 px-5 font-semibold text-pink-300 whitespace-nowrap">${row.role}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  function renderEpisodesView() {
    return `
      <div class="space-y-6 pb-8">
        <div class="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p class="text-xs font-mono text-pink-400 tracking-widest uppercase">02 · EPISODE ARCHIVE</p>
            <h2 class="text-3xl sm:text-4xl font-black text-white tracking-tight mt-1">Featured Episodes</h2>
            <p class="text-sm sm:text-base text-slate-400 mt-2">
              각 에피소드를 클릭하면 <strong class="text-slate-200">좌측 산출물 이미지 뷰어 + 우측 상세 Show Notes</strong> 팝업이 열립니다.
            </p>
          </div>
          <span class="px-3.5 py-1.5 rounded-full bg-pink-500/15 border border-pink-400/30 text-xs font-mono font-bold text-pink-300">
            SEASON 01 · ${String(EPISODES.length).padStart(2, '0')} EPISODES
          </span>
        </div>

        <div class="space-y-3.5">
          ${EPISODES.map((ep, idx) => `
            <button type="button" data-ep-index="${idx}" class="episode-card w-full text-left group rounded-3xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-sky-400/45 p-5 sm:p-6 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer">
              <div class="flex items-start gap-4 min-w-0">
                <div class="w-12 h-12 shrink-0 rounded-2xl bg-gradient-to-br from-sky-500/25 to-pink-500/25 border border-white/15 flex items-center justify-center text-sky-300 group-hover:scale-105 transition">
                  <svg class="w-5 h-5 ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                    <polygon points="6,4 20,12 6,20"></polygon>
                  </svg>
                </div>
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-2 mb-1">
                    <span class="text-xs font-mono font-bold text-sky-400">${ep.ep}</span>
                    <span class="text-xs font-mono text-slate-400">${ep.company} · ${ep.role}</span>
                    <span class="text-xs font-mono text-slate-500">${ep.period}</span>
                  </div>
                  <h3 class="text-lg sm:text-xl font-extrabold text-white group-hover:text-sky-300 transition leading-snug">${ep.title}</h3>
                  <p class="text-sm text-slate-400 mt-1.5 line-clamp-2">${ep.summary}</p>
                  <div class="flex flex-wrap gap-1.5 mt-3">
                    ${ep.tags.map((tag) => `<span class="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-xs text-slate-300">#${tag}</span>`).join('')}
                  </div>
                </div>
              </div>
              <div class="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 pl-16 sm:pl-0">
                <span class="text-xs font-mono text-slate-400 bg-black/35 px-2.5 py-1 rounded-full border border-white/10">${ep.duration}</span>
                <span class="text-xs font-semibold text-sky-300 group-hover:translate-x-0.5 transition">상세 보기 →</span>
              </div>
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderContactView() {
    return `
      <div class="space-y-8 pb-8">
        <div>
          <p class="text-xs font-mono text-amber-400 tracking-widest uppercase">03 · ON-AIR LINE</p>
          <h2 class="text-3xl sm:text-4xl font-black text-white tracking-tight mt-1">Guestbook &amp; Contact</h2>
          <p class="text-sm sm:text-base text-slate-400 mt-2">
            포지션 제안, 프로젝트 협업, 산출물 상세 문의는 아래 연락처나 스튜디오 방명록으로 편하게 남겨주세요.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div class="rounded-3xl bg-white/[0.04] border border-white/10 p-6 flex items-center justify-between gap-4">
            <div>
              <p class="text-xs font-mono text-sky-400 uppercase">DIRECT CALL</p>
              <p class="text-xl font-extrabold text-white mt-1">010-6486-4417</p>
              <p class="text-xs text-slate-400 mt-1">평일 09:00 – 19:00 연결 가능</p>
            </div>
            <button type="button" data-copy="010-6486-4417" data-label="연락처" class="copy-btn px-4 py-2.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/35 text-xs font-bold text-sky-300 transition cursor-pointer shrink-0">
              복사하기
            </button>
          </div>

          <div class="rounded-3xl bg-white/[0.04] border border-white/10 p-6 flex items-center justify-between gap-4">
            <div class="min-w-0">
              <p class="text-xs font-mono text-pink-400 uppercase">EMAIL STUDIO</p>
              <p class="text-xl font-extrabold text-white mt-1 truncate">tcr99006@naver.com</p>
              <p class="text-xs text-slate-400 mt-1">이력서·산출물 요청 시 24시간 내 회신</p>
            </div>
            <button type="button" data-copy="tcr99006@naver.com" data-label="이메일" class="copy-btn px-4 py-2.5 rounded-xl bg-pink-500/20 hover:bg-pink-500/30 border border-pink-400/35 text-xs font-bold text-pink-300 transition cursor-pointer shrink-0">
              복사하기
            </button>
          </div>
        </div>

        <form id="guestbookForm" class="rounded-3xl bg-white/[0.04] border border-white/10 p-6 sm:p-8 space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-bold text-white">🎙️ 스튜디오에 메시지 남기기</h3>
            <span class="text-xs font-mono text-emerald-400">● OPEN FOR OPPORTUNITIES</span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input type="text" id="gbName" required placeholder="성함 / 소속 (예: 홍길동 · OO팀)" class="w-full px-4 py-3 rounded-2xl bg-black/40 border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400" />
            <input type="text" id="gbContact" placeholder="회신받을 이메일 또는 연락처" class="w-full px-4 py-3 rounded-2xl bg-black/40 border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400" />
          </div>
          <textarea id="gbMessage" rows="4" required placeholder="면접 일정, 포지션 안내, 포트폴리오 피드백 등을 자유롭게 남겨주세요." class="w-full px-4 py-3 rounded-2xl bg-black/40 border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400 resize-none"></textarea>
          <div class="flex justify-end">
            <button type="submit" class="px-6 py-3 rounded-2xl bg-gradient-to-r from-sky-400 to-pink-500 text-slate-950 text-sm font-extrabold hover:opacity-90 transition cursor-pointer shadow-lg">
              ON-AIR 메시지 전송
            </button>
          </div>
        </form>
      </div>
    `;
  }

  // =========================================================================
  // 4. 2-Depth 프로젝트 상세 모달 (좌측 대형 산출물 뷰어 / 우측 접이식 Show Notes)
  //    + 3-Depth 산출물 전체화면 확대 라이트박스 (배율 줌 & 드래그 패닝)
  // =========================================================================
  const episodeModal = document.getElementById('episodeModal');
  const modalEpBadge = document.getElementById('modalEpBadge');
  const modalMeta = document.getElementById('modalMeta');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const modalFooterHint = document.getElementById('modalFooterHint');
  const btnCloseModal = document.getElementById('btnCloseModal');
  const btnPrevEp = document.getElementById('btnPrevEp');
  const btnNextEp = document.getElementById('btnNextEp');
  const deliverableFileInput = document.getElementById('deliverableFileInput');
  const nowPlayingTitle = document.getElementById('nowPlayingTitle');
  const nowPlayingTime = document.getElementById('nowPlayingTime');

  const deliverableLightbox = document.getElementById('deliverableLightbox');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCanvas = document.getElementById('lightboxCanvas');
  const lightboxMediaWrap = document.getElementById('lightboxMediaWrap');
  const btnZoomOut = document.getElementById('btnZoomOut');
  const btnZoomReset = document.getElementById('btnZoomReset');
  const btnZoomIn = document.getElementById('btnZoomIn');
  const btnCloseLightbox = document.getElementById('btnCloseLightbox');
  const btnLightboxPrev = document.getElementById('btnLightboxPrev');
  const btnLightboxNext = document.getElementById('btnLightboxNext');

  let currentEpIndex = 0;
  let currentDeliverableIndex = 0;
  let isNotesCollapsed = false;
  let lightboxZoom = 1;
  const ZOOM_STEPS = [1, 1.5, 2, 2.5, 3];

  function buildDeliverableWireframeSvg(ep, item) {
    const accent = item.accent || '#38bdf8';
    return `
      <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid meet" class="w-full h-full block" xmlns="http://www.w3.org/2000/svg">
        <rect width="800" height="500" fill="#0d111f" />
        <rect x="28" y="28" width="744" height="56" rx="14" fill="#151b2e" stroke="rgba(255,255,255,0.1)" />
        <circle cx="56" cy="56" r="6" fill="#ef4444" />
        <circle cx="76" cy="56" r="6" fill="#f59e0b" />
        <circle cx="96" cy="56" r="6" fill="#10b981" />
        <text x="126" y="61" fill="#94a3b8" font-family="JetBrains Mono, monospace" font-size="14">${ep.ep} · DELIVERABLE PREVIEW</text>
        <rect x="28" y="104" width="220" height="368" rx="16" fill="#131829" stroke="rgba(255,255,255,0.08)" />
        <rect x="48" y="128" width="140" height="14" rx="7" fill="${accent}" opacity="0.85" />
        <rect x="48" y="158" width="180" height="10" rx="5" fill="#334155" />
        <rect x="48" y="180" width="160" height="10" rx="5" fill="#1e293b" />
        <rect x="48" y="216" width="180" height="72" rx="12" fill="#0f1526" stroke="${accent}" stroke-opacity="0.35" />
        <rect x="48" y="304" width="180" height="72" rx="12" fill="#0f1526" stroke="rgba(255,255,255,0.08)" />
        <rect x="268" y="104" width="504" height="368" rx="16" fill="#131829" stroke="rgba(255,255,255,0.08)" />
        <text x="296" y="148" fill="#ffffff" font-family="Noto Sans KR, sans-serif" font-weight="700" font-size="22">${item.title}</text>
        <text x="296" y="178" fill="#94a3b8" font-family="Noto Sans KR, sans-serif" font-size="14">${ep.company} · ${ep.period}</text>
        <rect x="296" y="204" width="448" height="120" rx="14" fill="#0b0f1c" stroke="${accent}" stroke-opacity="0.4" stroke-dasharray="6 6" />
        <text x="520" y="260" text-anchor="middle" fill="${accent}" font-family="Noto Sans KR, sans-serif" font-weight="700" font-size="16">산출물 캡처 이미지 영역</text>
        <text x="520" y="286" text-anchor="middle" fill="#64748b" font-family="Noto Sans KR, sans-serif" font-size="13">우측 상단 [이미지 넣기] 버튼으로 실제 기획서를 얹어볼 수 있습니다</text>
        <rect x="296" y="346" width="214" height="98" rx="12" fill="#182038" />
        <rect x="530" y="346" width="214" height="98" rx="12" fill="#182038" />
      </svg>
    `;
  }

  function isLightboxOpen() {
    return Boolean(deliverableLightbox && !deliverableLightbox.classList.contains('hidden'));
  }

  function renderLightboxContent() {
    const ep = EPISODES[currentEpIndex];
    const deliverables = ep?.deliverables || [];
    const activeItem = deliverables[currentDeliverableIndex] || deliverables[0];
    if (!ep || !activeItem || !lightboxMediaWrap) return;

    if (lightboxCounter) {
      lightboxCounter.textContent = `${currentDeliverableIndex + 1} / ${deliverables.length}`;
    }
    if (lightboxTitle) lightboxTitle.textContent = activeItem.title;
    if (lightboxCaption) lightboxCaption.textContent = activeItem.caption;
    if (btnZoomReset) btnZoomReset.textContent = `${Math.round(lightboxZoom * 100)}%`;

    const hasMultiple = deliverables.length > 1;
    btnLightboxPrev?.classList.toggle('hidden', !hasMultiple);
    btnLightboxNext?.classList.toggle('hidden', !hasMultiple);

    const isZoomed = lightboxZoom > 1;
    lightboxCanvas?.classList.toggle('is-zoomed', isZoomed);

    if (activeItem.imageData) {
      const sizeStyle = isZoomed
        ? `width:${Math.round(lightboxZoom * 84)}vw;max-width:none;max-height:none;height:auto;`
        : 'max-width:92vw;max-height:80vh;width:auto;height:auto;';
      lightboxMediaWrap.innerHTML = `
        <img
          src="${activeItem.imageData}"
          alt="${activeItem.title}"
          draggable="false"
          style="${sizeStyle}"
          class="block rounded-xl shadow-2xl border border-white/10 select-none"
        />
      `;
    } else {
      const svgWidth = isZoomed ? `${Math.round(lightboxZoom * 84)}vw` : 'min(92vw, 1280px)';
      lightboxMediaWrap.innerHTML = `
        <div style="width:${svgWidth};max-height:${isZoomed ? 'none' : '80vh'};aspect-ratio:16 / 10;" class="rounded-2xl overflow-hidden shadow-2xl border border-white/10">
          ${buildDeliverableWireframeSvg(ep, activeItem)}
        </div>
      `;
    }
    lightboxMediaWrap.style.margin = 'auto';
  }

  function openDeliverableLightbox() {
    if (!deliverableLightbox) return;
    lightboxZoom = 1;
    renderLightboxContent();
    deliverableLightbox.classList.remove('hidden');
    if (lightboxCanvas) {
      lightboxCanvas.scrollTop = 0;
      lightboxCanvas.scrollLeft = 0;
    }
  }

  function closeDeliverableLightbox() {
    deliverableLightbox?.classList.add('hidden');
    lightboxZoom = 1;
  }

  function stepDeliverableSlide(delta) {
    const deliverables = EPISODES[currentEpIndex]?.deliverables || [];
    if (deliverables.length <= 1) return;
    currentDeliverableIndex = (currentDeliverableIndex + delta + deliverables.length) % deliverables.length;
    renderEpisodeModalBody();
    if (isLightboxOpen()) {
      lightboxZoom = 1;
      renderLightboxContent();
    }
  }

  function renderEpisodeModalBody() {
    const ep = EPISODES[currentEpIndex];
    if (!ep || !modalBody) return;
    const deliverables = ep.deliverables || [];
    const activeItem = deliverables[currentDeliverableIndex] || deliverables[0];
    if (!activeItem) return;

    if (modalFooterHint) {
      modalFooterHint.textContent = `${ep.ep} · 산출물 ${currentDeliverableIndex + 1}/${deliverables.length} · 이미지 클릭 시 전체화면 확대`;
    }

    modalBody.innerHTML = `
      <div class="flex flex-col lg:flex-row lg:h-full">
        <!-- 좌측(메인): 대형 산출물 이미지 뷰어 -->
        <div class="flex-1 min-w-0 min-h-0 bg-[#070911] border-b lg:border-b-0 ${isNotesCollapsed ? '' : 'lg:border-r'} border-white/10 p-3 sm:p-4 flex flex-col gap-3">
          <!-- 상단 컴팩트 컨트롤 바 -->
          <div class="flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div class="flex items-center gap-2 min-w-0">
              <span class="px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-[11px] font-mono font-bold text-sky-300 shrink-0">
                DELIVERABLE ${currentDeliverableIndex + 1} / ${deliverables.length}
              </span>
              <p class="text-xs sm:text-sm font-bold text-white truncate">${activeItem.title}</p>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button type="button" id="btnOpenLightbox" class="px-2.5 sm:px-3 py-1.5 rounded-full bg-white/[0.07] hover:bg-white/[0.15] border border-white/15 text-xs font-semibold text-slate-100 transition cursor-pointer" title="전체화면으로 크게 확대">
                🔍 크게 보기
              </button>
              <button type="button" id="btnToggleNotes" class="hidden lg:inline-flex items-center gap-1 px-3 py-1.5 rounded-full ${isNotesCollapsed ? 'bg-pink-500/20 border-pink-400/40 text-pink-200' : 'bg-white/[0.07] hover:bg-white/[0.15] border-white/15 text-slate-200'} border text-xs font-semibold transition cursor-pointer" title="우측 설명 영역 접기/펼치기">
                ${isNotesCollapsed ? '⤡ 설명 펼치기' : '⤢ 이미지 넓게'}
              </button>
              <button type="button" id="btnUploadDeliverable" class="px-2.5 sm:px-3 py-1.5 rounded-full bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/35 text-xs font-semibold text-sky-300 transition cursor-pointer">
                🖼️ 이미지 넣기
              </button>
            </div>
          </div>

          <!-- 메인 산출물 스테이지 (최대 면적 확보 + 클릭 시 전체화면 확대) -->
          <div id="deliverablePreviewStage" class="relative flex-1 min-h-[340px] sm:min-h-[440px] lg:min-h-0 rounded-2xl overflow-hidden bg-[#04060c] border border-white/10 flex items-center justify-center group cursor-zoom-in">
            ${activeItem.imageData
              ? `<img src="${activeItem.imageData}" alt="${activeItem.title}" class="w-full h-full object-contain p-1 sm:p-2 transition duration-200" />`
              : buildDeliverableWireframeSvg(ep, activeItem)
            }
            <div class="pointer-events-none absolute bottom-3 right-3 px-3 py-1 rounded-full bg-black/75 border border-white/15 text-[11px] font-medium text-slate-200 opacity-0 group-hover:opacity-100 transition">
              클릭하여 전체화면 확대 🔍
            </div>
            ${deliverables.length > 1 ? `
              <button type="button" id="btnPrevSlide" class="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/70 hover:bg-black/90 border border-white/20 text-white text-xl flex items-center justify-center transition cursor-pointer shadow-lg" aria-label="이전 산출물">‹</button>
              <button type="button" id="btnNextSlide" class="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/70 hover:bg-black/90 border border-white/20 text-white text-xl flex items-center justify-center transition cursor-pointer shadow-lg" aria-label="다음 산출물">›</button>
            ` : ''}
          </div>

          <!-- 하단 캡션 & 슬라이드 탭 (컴팩트 1단 배치) -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0 pt-0.5">
            <p class="text-xs text-slate-400 leading-relaxed min-w-0">${activeItem.caption}</p>
            <div class="flex flex-wrap items-center gap-1.5 shrink-0">
              ${deliverables.map((d, i) => `
                <button type="button" data-slide-idx="${i}" class="deliverable-tab px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${i === currentDeliverableIndex ? 'bg-sky-500/25 text-sky-200 border border-sky-400/45' : 'bg-white/[0.04] text-slate-400 border border-white/10 hover:text-white'}">
                  ${i + 1}. ${d.title}
                </button>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- 우측: Show Notes 안내글 (컴팩트 고정 폭 + 독립 스크롤 + 접기 지원) -->
        <aside class="${isNotesCollapsed ? 'lg:hidden' : 'lg:w-[340px] xl:w-[375px]'} w-full shrink-0 p-5 sm:p-6 overflow-y-auto studio-scroll space-y-5 bg-[#101322]">
          <div>
            <p class="text-[11px] font-mono text-pink-400 tracking-wider uppercase mb-1.5">EPISODE SUMMARY</p>
            <p class="text-sm text-slate-200 leading-relaxed">${ep.summary}</p>
            <div class="flex flex-wrap gap-1.5 mt-3">
              ${ep.tags.map((t) => `<span class="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-[11px] text-sky-300">#${t}</span>`).join('')}
            </div>
          </div>

          ${ep.overview ? `
            <div class="pt-4 border-t border-white/10">
              <h4 class="text-sm font-extrabold text-white mb-2.5">📋 프로젝트 개요</h4>
              <dl class="space-y-2 rounded-2xl bg-white/[0.03] border border-white/10 p-3.5 text-xs">
                ${ep.overview.team ? `
                  <div>
                    <dt class="font-mono text-sky-400 mb-0.5">팀 구성</dt>
                    <dd class="text-slate-200 leading-relaxed">${ep.overview.team}</dd>
                  </div>
                ` : ''}
                ${ep.overview.contribution ? `
                  <div>
                    <dt class="font-mono text-sky-400 mb-0.5">기여도</dt>
                    <dd class="text-slate-200 leading-relaxed">${ep.overview.contribution}</dd>
                  </div>
                ` : ''}
                ${ep.overview.tools ? `
                  <div>
                    <dt class="font-mono text-sky-400 mb-0.5">사용 툴</dt>
                    <dd class="text-slate-200 leading-relaxed">${ep.overview.tools}</dd>
                  </div>
                ` : ''}
              </dl>
            </div>
          ` : ''}

          <div class="pt-4 border-t border-white/10">
            <h4 class="text-sm font-extrabold text-white mb-2">📌 핵심 정책 · 구조 설계</h4>
            <ul class="space-y-2 text-[13px] text-slate-300 leading-relaxed">
              ${ep.policyPoints.map((pt) => `<li class="flex items-start gap-2"><span class="text-sky-400 mt-0.5">•</span><span>${pt}</span></li>`).join('')}
            </ul>
          </div>

          <div class="pt-4 border-t border-white/10">
            <h4 class="text-sm font-extrabold text-white mb-2">🚀 협업 · 운영 성과</h4>
            <ul class="space-y-2 text-[13px] text-slate-300 leading-relaxed">
              ${ep.collabPoints.map((pt) => `<li class="flex items-start gap-2"><span class="text-pink-400 mt-0.5">•</span><span>${pt}</span></li>`).join('')}
            </ul>
          </div>
        </aside>
      </div>
    `;

    modalBody.querySelector('#btnUploadDeliverable')?.addEventListener('click', () => deliverableFileInput?.click());
    modalBody.querySelector('#btnOpenLightbox')?.addEventListener('click', openDeliverableLightbox);
    modalBody.querySelector('#btnToggleNotes')?.addEventListener('click', () => {
      isNotesCollapsed = !isNotesCollapsed;
      renderEpisodeModalBody();
    });
    modalBody.querySelector('#deliverablePreviewStage')?.addEventListener('click', (e) => {
      if (e.target.closest('#btnPrevSlide') || e.target.closest('#btnNextSlide')) return;
      openDeliverableLightbox();
    });
    modalBody.querySelector('#btnPrevSlide')?.addEventListener('click', (e) => {
      e.stopPropagation();
      stepDeliverableSlide(-1);
    });
    modalBody.querySelector('#btnNextSlide')?.addEventListener('click', (e) => {
      e.stopPropagation();
      stepDeliverableSlide(1);
    });
    modalBody.querySelectorAll('.deliverable-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        currentDeliverableIndex = Number(tab.dataset.slideIdx || 0);
        renderEpisodeModalBody();
      });
    });
  }

  function openEpisodeModal(index) {
    currentEpIndex = (index + EPISODES.length) % EPISODES.length;
    currentDeliverableIndex = 0;
    const ep = EPISODES[currentEpIndex];
    if (!ep || !episodeModal) return;

    if (modalEpBadge) modalEpBadge.textContent = ep.ep;
    if (modalMeta) modalMeta.textContent = `${ep.company} · ${ep.role} · ${ep.period}`;
    if (modalTitle) modalTitle.textContent = ep.title;
    if (nowPlayingTitle) nowPlayingTitle.textContent = `${ep.ep} ${ep.title}`;
    if (nowPlayingTime) nowPlayingTime.textContent = ep.duration;

    renderEpisodeModalBody();
    episodeModal.classList.remove('hidden');
  }

  function closeEpisodeModal() {
    closeDeliverableLightbox();
    episodeModal?.classList.add('hidden');
  }

  deliverableFileInput?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const ep = EPISODES[currentEpIndex];
      if (ep?.deliverables?.[currentDeliverableIndex]) {
        ep.deliverables[currentDeliverableIndex].imageData = ev.target?.result;
        renderEpisodeModalBody();
        if (isLightboxOpen()) renderLightboxContent();
        showToast('🖼️ 산출물 이미지가 미리보기에 적용되었습니다.');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  });

  // 라이트박스 줌 / 슬라이드 / 드래그 패닝 컨트롤
  function setLightboxZoom(nextZoom) {
    lightboxZoom = Math.min(3, Math.max(1, nextZoom));
    renderLightboxContent();
  }

  btnZoomIn?.addEventListener('click', () => {
    const next = ZOOM_STEPS.find((z) => z > lightboxZoom) || 3;
    setLightboxZoom(next);
  });
  btnZoomOut?.addEventListener('click', () => {
    const prev = [...ZOOM_STEPS].reverse().find((z) => z < lightboxZoom) || 1;
    setLightboxZoom(prev);
  });
  btnZoomReset?.addEventListener('click', () => setLightboxZoom(1));
  btnCloseLightbox?.addEventListener('click', closeDeliverableLightbox);
  btnLightboxPrev?.addEventListener('click', () => stepDeliverableSlide(-1));
  btnLightboxNext?.addEventListener('click', () => stepDeliverableSlide(1));

  deliverableLightbox?.addEventListener('click', (e) => {
    if (e.target === lightboxCanvas) closeDeliverableLightbox();
  });

  // 확대 상태에서 마우스 드래그로 캔버스 이동
  if (lightboxCanvas) {
    let isDraggingCanvas = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let startScrollLeft = 0;
    let startScrollTop = 0;

    lightboxCanvas.addEventListener('mousedown', (e) => {
      if (lightboxZoom <= 1) return;
      isDraggingCanvas = true;
      lightboxCanvas.classList.add('is-dragging');
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      startScrollLeft = lightboxCanvas.scrollLeft;
      startScrollTop = lightboxCanvas.scrollTop;
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDraggingCanvas) return;
      lightboxCanvas.scrollLeft = startScrollLeft - (e.clientX - dragStartX);
      lightboxCanvas.scrollTop = startScrollTop - (e.clientY - dragStartY);
    });

    window.addEventListener('mouseup', () => {
      if (!isDraggingCanvas) return;
      isDraggingCanvas = false;
      lightboxCanvas.classList.remove('is-dragging');
    });
  }

  btnCloseModal?.addEventListener('click', closeEpisodeModal);
  episodeModal?.addEventListener('click', (e) => {
    if (e.target === episodeModal) closeEpisodeModal();
  });
  btnPrevEp?.addEventListener('click', () => openEpisodeModal(currentEpIndex - 1));
  btnNextEp?.addEventListener('click', () => openEpisodeModal(currentEpIndex + 1));

  window.addEventListener('keydown', (e) => {
    const isModalOpen = Boolean(episodeModal && !episodeModal.classList.contains('hidden'));
    if (!isModalOpen) return;

    if (e.key === 'Escape') {
      if (isLightboxOpen()) {
        closeDeliverableLightbox();
      } else {
        closeEpisodeModal();
      }
      return;
    }

    if (e.key === 'ArrowLeft') {
      stepDeliverableSlide(-1);
    } else if (e.key === 'ArrowRight') {
      stepDeliverableSlide(1);
    } else if (isLightboxOpen() && (e.key === '+' || e.key === '=')) {
      const next = ZOOM_STEPS.find((z) => z > lightboxZoom) || 3;
      setLightboxZoom(next);
    } else if (isLightboxOpen() && e.key === '-') {
      const prev = [...ZOOM_STEPS].reverse().find((z) => z < lightboxZoom) || 1;
      setLightboxZoom(prev);
    }
  });

  // =========================================================================
  // 5. 멀티캠 스위처 메뉴 전환 (STUDIO HOME ↔ HOST / EPISODES / GUESTBOOK)
  // =========================================================================
  const navButtons = document.querySelectorAll('.nav-item');

  function switchMenu(menuKey) {
    if (camCutFlash) {
      camCutFlash.classList.remove('cam-cut-active');
      void camCutFlash.offsetWidth;
      camCutFlash.classList.add('cam-cut-active');
    }

    navButtons.forEach((btn) => {
      const isActive = btn.dataset.menu === menuKey;
      btn.classList.toggle('active', isActive);
      btn.classList.toggle('text-slate-300', !isActive);
    });

    const meta = CAM_META[menuKey] || CAM_META.home;
    if (camLabel) camLabel.textContent = meta.label;
    if (camStatusDot) {
      camStatusDot.className = `inline-block w-2 h-2 rounded-full ${meta.dotClass}`;
    }

    const isHome = menuKey === 'home';
    studioStage?.classList.toggle('studio-home-mobile', isHome);
    heroStageLayer?.classList.toggle('is-pip', !isHome);
    pipOverlayUi?.classList.toggle('hidden', isHome);
    heroVignette?.classList.toggle('opacity-0', !isHome);
    btnBackToStudio?.classList.toggle('hidden', isHome);
    subStageBackdrop?.classList.toggle('opacity-100', !isHome);
    subStageBackdrop?.classList.toggle('opacity-0', isHome);
    subStageView?.classList.toggle('hidden', isHome);

    if (!isHome && subStageContent) {
      if (menuKey === 'about') {
        subStageContent.innerHTML = renderAboutView();
      } else if (menuKey === 'episodes') {
        subStageContent.innerHTML = renderEpisodesView();
        subStageContent.querySelectorAll('.episode-card').forEach((card) => {
          card.addEventListener('click', () => openEpisodeModal(Number(card.dataset.epIndex || 0)));
        });
      } else if (menuKey === 'contact') {
        subStageContent.innerHTML = renderContactView();
        subStageContent.querySelectorAll('.copy-btn').forEach((btn) => {
          btn.addEventListener('click', () => copyToClipboard(btn.dataset.copy, btn.dataset.label));
        });
        subStageContent.querySelector('#guestbookForm')?.addEventListener('submit', (e) => {
          e.preventDefault();
          const nameInput = subStageContent.querySelector('#gbName');
          const name = nameInput?.value?.trim() || '방문자';
          showToast(`🎙️ ${name}님의 메시지가 스튜디오에 접수되었습니다! 빠르게 회신드리겠습니다.`);
          e.target.reset();
        });
      }

      subStageContent.classList.remove('view-enter');
      void subStageContent.offsetWidth;
      subStageContent.classList.add('view-enter');
      if (subStageView) subStageView.scrollTop = 0;
    }
  }

  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => switchMenu(btn.dataset.menu || 'home'));
  });

  btnBackToStudio?.addEventListener('click', () => switchMenu('home'));
  heroStageLayer?.addEventListener('click', () => {
    if (heroStageLayer.classList.contains('is-pip')) {
      switchMenu('home');
    }
  });
})();