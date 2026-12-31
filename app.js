/**
 * SHIN JAEHO · Podcast Portfolio Studio Controller
 * 1. 공통 유틸리티 (토스트, 클립보드 복사)
 * 2. 방송 오프닝 인트로 & PIP 다시 보기 제어
 * 3. 서브 뷰 렌더링 (HOST PROFILE / EPISODES / GUESTBOOK)
 * 4. 2-Depth 프로젝트 상세 모달 (좌측 대형 산출물 뷰어 + 우측 접이식 Show Notes)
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
  // 1. 공통 유틸리티 (GA4 이벤트 트래킹, 상태 알림 토스트 & 클립보드 복사)
  // =========================================================================
  const MENU_TRACK_META = {
    about: { name: 'HOST PROFILE', hash: '#host-profile' },
    episodes: { name: 'EPISODES', hash: '#episodes' },
    contact: { name: 'GUESTBOOK', hash: '#guestbook' }
  };

  function trackEvent(eventName, params = {}) {
    if (!eventName) return;
    if (window.__GA_LOCAL_DISABLED__) {
      if (window.console && typeof console.debug === 'function') {
        console.debug('[GA4 Local Ignored]', eventName, params);
      }
      return;
    }
    if (typeof window.gtag !== 'function') return;
    try {
      const cleanParams = {};
      Object.keys(params).forEach((key) => {
        if (params[key] !== undefined && params[key] !== null) {
          cleanParams[key] = params[key];
        }
      });
      window.gtag('event', eventName, cleanParams);
    } catch (e) {
      // 광고 차단기 등 분석 스크립트 오류 시에도 기존 기능에 영향 없도록 무시
    }
  }

  function trackVirtualPageView(menuKey) {
    const meta = MENU_TRACK_META[menuKey];
    if (!meta) return;
    trackEvent('page_view', {
      page_title: `SHIN JAEHO · ${meta.name}`,
      page_location: `${window.location.origin}${window.location.pathname}${meta.hash}`,
      page_path: `${window.location.pathname}${meta.hash}`,
      menu_name: meta.name
    });
  }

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
  // 2. 방송 오프닝 인트로 & PIP 다시 보기 제어
  // =========================================================================
  const heroStudioVideo = document.getElementById('heroStudioVideo');
  const studioStage = document.getElementById('studioStage');
  const introStudioBanner = document.getElementById('introStudioBanner');
  const introBannerBadge = document.getElementById('introBannerBadge');
  const monitorLiveHud = document.getElementById('monitorLiveHud');
  const introControlBar = document.getElementById('introControlBar');
  const introNextBadge = document.getElementById('introNextBadge');
  const introProgressTrack = document.getElementById('introProgressTrack');
  const introProgressFill = document.getElementById('introProgressFill');
  const introTimeText = document.getElementById('introTimeText');
  const introGuideText = document.getElementById('introGuideText');
  const btnToggleVideoMute = document.getElementById('btnToggleVideoMute');
  const btnSkipIntro = document.getElementById('btnSkipIntro');
  const btnCloseReplay = document.getElementById('btnCloseReplay');
  const soundConfirmModal = document.getElementById('soundConfirmModal');
  const btnConfirmSound = document.getElementById('btnConfirmSound');
  const btnConfirmMute = document.getElementById('btnConfirmMute');

  // 좌측 미니 플레이어 요소
  const btnTogglePlay = document.getElementById('btnTogglePlay');
  const iconPause = document.getElementById('iconPause');
  const iconPlay = document.getElementById('iconPlay');
  const eqBars = document.getElementById('eqBars');

  let viewMode = 'intro'; // 'intro' | 'replay' | 'menu'
  let lastActiveMenu = 'about';
  let isPlaying = false;
  let waitingForIntroUnmute = false;
  let hasConfirmedAudioGate = false;

  function dismissSoundConfirmModal() {
    soundConfirmModal?.classList.add('hidden');
  }

  function syncMiniPlayerUi(playing) {
    isPlaying = playing;
    iconPause?.classList.toggle('hidden', !playing);
    iconPlay?.classList.toggle('hidden', playing);
    eqBars?.classList.toggle('eq-paused', !playing);
    introStudioBanner?.querySelector('.intro-wave-bars')?.classList.toggle('eq-paused', !playing);
  }

  function updateVideoMuteButton() {
    if (!btnToggleVideoMute || !heroStudioVideo) return;
    if (waitingForIntroUnmute && heroStudioVideo.muted) {
      btnToggleVideoMute.textContent = '🔇 소리 켜기';
    } else {
      btnToggleVideoMute.textContent = heroStudioVideo.muted ? '🔇 음소거' : '🔊 소리 켜짐';
    }
  }

  function formatMediaTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
    const total = Math.floor(seconds);
    const m = String(Math.floor(total / 60)).padStart(2, '0');
    const s = String(total % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function updateIntroProgressUi() {
    if (!heroStudioVideo) return;
    const duration = Number.isFinite(heroStudioVideo.duration) ? heroStudioVideo.duration : 0;
    const current = Number.isFinite(heroStudioVideo.currentTime) ? heroStudioVideo.currentTime : 0;
    const pct = duration > 0 ? Math.min(100, Math.max(0, (current / duration) * 100)) : 0;

    if (introProgressFill) {
      introProgressFill.style.width = `${pct}%`;
    }
    if (introTimeText) {
      introTimeText.textContent = `${formatMediaTime(current)} / ${duration > 0 ? formatMediaTime(duration) : '00:10'}`;
    }
    if (introGuideText) {
      const remaining = duration > 0 ? Math.max(0, Math.ceil(duration - current)) : null;
      if (viewMode === 'replay') {
        introGuideText.innerHTML = remaining !== null && remaining > 0
          ? `다시 보기가 끝나면 <strong class="text-white font-bold">직전 코너</strong>로 자동 복귀합니다 <span class="text-slate-400 font-mono">(${remaining}초)</span>`
          : `다시 보기가 끝나면 <strong class="text-white font-bold">직전 코너</strong>로 자동 복귀합니다`;
      } else {
        introGuideText.innerHTML = remaining !== null && remaining > 0
          ? `오프닝 방송 후 <strong class="text-white font-bold">HOST PROFILE</strong> 코너로 자동 전환됩니다 <span class="text-slate-400 font-mono">(${remaining}초)</span>`
          : `오프닝 방송 후 <strong class="text-white font-bold">HOST PROFILE</strong> 코너로 자동 전환됩니다`;
      }
    }
  }

  function updateIntroControlBar() {
    const isIntroOrReplay = viewMode === 'intro' || viewMode === 'replay';
    const isOpeningOverlay = hasConfirmedAudioGate && isIntroOrReplay;

    introStudioBanner?.classList.toggle('hidden', !isIntroOrReplay);
    monitorLiveHud?.classList.toggle('hidden', !isIntroOrReplay);
    if (introBannerBadge) {
      introBannerBadge.textContent = viewMode === 'replay' ? 'REPLAY · OPENING BROADCAST' : 'EP.00 · OPENING BROADCAST';
    }
    if (introNextBadge) {
      introNextBadge.textContent = viewMode === 'replay' ? 'RETURN TO' : 'NEXT UP';
    }

    introControlBar?.classList.toggle('hidden', !isOpeningOverlay);
    btnSkipIntro?.classList.toggle('hidden', viewMode !== 'intro');
    btnCloseReplay?.classList.toggle('hidden', viewMode !== 'replay');
    if (isOpeningOverlay) {
      updateIntroProgressUi();
    }
  }

  function enterPipMutedLoop({ keepPlaying = true } = {}) {
    waitingForIntroUnmute = false;
    if (heroStudioVideo) {
      heroStudioVideo.muted = true;
      heroStudioVideo.loop = keepPlaying;
      if (keepPlaying) {
        if (heroStudioVideo.ended) {
          try {
            heroStudioVideo.currentTime = 0;
          } catch (e) {}
        }
        const pipPlay = heroStudioVideo.play();
        if (pipPlay && typeof pipPlay.then === 'function') {
          pipPlay.then(() => syncMiniPlayerUi(true)).catch(() => syncMiniPlayerUi(false));
        } else {
          syncMiniPlayerUi(true);
        }
      } else {
        heroStudioVideo.pause();
        syncMiniPlayerUi(false);
      }
    } else {
      syncMiniPlayerUi(false);
    }
    updateVideoMuteButton();
  }

  if (heroStudioVideo) {
    heroStudioVideo.loop = false;

    heroStudioVideo.addEventListener('loadedmetadata', () => {
      if (heroStudioVideo.videoWidth && heroStudioVideo.videoHeight && studioStage) {
        studioStage.style.setProperty('--hero-aspect', `${heroStudioVideo.videoWidth} / ${heroStudioVideo.videoHeight}`);
      }
      updateIntroProgressUi();
    });

    heroStudioVideo.addEventListener('timeupdate', () => {
      if (viewMode === 'intro' || viewMode === 'replay') {
        updateIntroProgressUi();
      }
    });

    heroStudioVideo.addEventListener('ended', () => {
      const videoDuration = Number.isFinite(heroStudioVideo.duration)
        ? Math.round(heroStudioVideo.duration * 10) / 10
        : undefined;
      if (viewMode === 'intro') {
        trackEvent('intro_complete', {
          play_mode: 'intro',
          video_duration: videoDuration
        });
        finishOpeningToMenu('about');
      } else if (viewMode === 'replay') {
        trackEvent('intro_complete', {
          play_mode: 'replay',
          video_duration: videoDuration
        });
        finishOpeningToMenu(lastActiveMenu);
      }
    });

    heroStudioVideo.addEventListener('error', () => {
      if (viewMode === 'intro') {
        finishOpeningToMenu('about', { keepPlaying: false });
      } else if (viewMode === 'replay') {
        finishOpeningToMenu(lastActiveMenu, { keepPlaying: false });
      }
    });
  }

  introProgressTrack?.addEventListener('click', (e) => {
    if (!heroStudioVideo || !Number.isFinite(heroStudioVideo.duration) || heroStudioVideo.duration <= 0) return;
    const rect = introProgressTrack.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    try {
      heroStudioVideo.currentTime = ratio * heroStudioVideo.duration;
      updateIntroProgressUi();
    } catch (err) {}
  });

  btnToggleVideoMute?.addEventListener('click', () => {
    if (!heroStudioVideo) return;
    waitingForIntroUnmute = false;
    heroStudioVideo.muted = !heroStudioVideo.muted;
    updateVideoMuteButton();
    if (!heroStudioVideo.muted && heroStudioVideo.paused && (viewMode === 'intro' || viewMode === 'replay')) {
      heroStudioVideo.play().then(() => syncMiniPlayerUi(true)).catch(() => {});
    }
    showToast(heroStudioVideo.muted ? '🔇 오프닝 영상 소리를 껐습니다.' : '🔊 오프닝 영상 소리를 켰습니다.');
  });

  btnSkipIntro?.addEventListener('click', () => {
    const currentTime = Number.isFinite(heroStudioVideo?.currentTime)
      ? Math.round(heroStudioVideo.currentTime * 10) / 10
      : 0;
    trackEvent('intro_skip', {
      video_current_time: currentTime
    });
    finishOpeningToMenu('about');
  });

  btnCloseReplay?.addEventListener('click', () => {
    finishOpeningToMenu(lastActiveMenu);
  });

  btnTogglePlay?.addEventListener('click', () => {
    const nextPlaying = !isPlaying;
    syncMiniPlayerUi(nextPlaying);
    if (heroStudioVideo) {
      if (nextPlaying) {
        if (viewMode === 'menu') {
          heroStudioVideo.muted = true;
          heroStudioVideo.loop = true;
        }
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
            <span class="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-slate-300">
              TOTAL CAREER · 8Y 5M
            </span>
          </div>

          <!-- 강(Focal Point): About Me 풀와이드 히어로 카드 -->
          <div class="rounded-3xl bg-gradient-to-br from-sky-500/10 via-white/[0.04] to-pink-500/10 border border-sky-400/25 p-6 sm:p-8 shadow-xl">
            <p class="text-xs font-mono font-bold text-sky-400 tracking-widest uppercase mb-3">ABOUT ME</p>
            <h3 class="text-xl sm:text-2xl lg:text-[26px] font-black text-white leading-snug tracking-tight">
              복잡한 정책과 협업을 프로세스로 정리해
              <span class="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 to-pink-300">안정적인 서비스 오픈</span>을
              이끄는 기획자입니다.
            </h3>
            <p class="text-sm sm:text-base text-slate-300 leading-relaxed mt-3.5 max-w-4xl">
              8년 5개월 간 금융, 커머스, 공공 등 다양한 도메인에서 기획 및 PMO 업무를 수행해 왔습니다.
              단순한 화면 기획을 넘어 팀의 커뮤니케이션을 조율하고, Jira · Notion 기반의 업무 체계를 정립해 일정 지연과 시행착오를 줄입니다.
            </p>
          </div>

          <!-- 중·약(Supporting): Service Scope & Tools & Skill 균형 비율 2열 (1.3 : 1) -->
          <div class="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-4">
            <div class="rounded-2xl bg-white/[0.03] border border-white/10 p-5">
              <h3 class="text-xs font-mono font-bold text-slate-400 tracking-widest uppercase mb-3">SERVICE SCOPE</h3>
              <div class="flex flex-wrap gap-2">
                <span class="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs sm:text-[13px] font-semibold text-slate-200">Finance / Fintech</span>
                <span class="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs sm:text-[13px] font-semibold text-slate-200">Commerce Platform</span>
                <span class="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs sm:text-[13px] font-semibold text-slate-200">Public &amp; B2B Service</span>
                <span class="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs sm:text-[13px] font-semibold text-slate-200">Back-office (Admin)</span>
                <span class="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs sm:text-[13px] font-semibold text-slate-200">Web3 / NFT</span>
              </div>
            </div>

            <div class="rounded-2xl bg-white/[0.03] border border-white/10 p-5">
              <h3 class="text-xs font-mono font-bold text-slate-400 tracking-widest uppercase mb-3">TOOLS &amp; SKILL</h3>
              <div class="flex flex-wrap gap-2">
                <span class="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs sm:text-[13px] font-semibold text-slate-100">Figma</span>
                <span class="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs sm:text-[13px] font-semibold text-slate-100">Jira / Confluence</span>
                <span class="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs sm:text-[13px] font-semibold text-slate-100">Notion</span>
                <span class="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs sm:text-[13px] font-semibold text-slate-100">MS Office</span>
                <span class="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs sm:text-[13px] font-semibold text-slate-100">HTML / CSS</span>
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

        <div class="space-y-3">
          ${EPISODES.map((ep, idx) => {
            const meta = ep.meta || {};
            const metaBadges = [
              meta.field ? { label: '분야', value: meta.field, cls: 'bg-sky-500/10 border-sky-400/25 text-sky-200', labelCls: 'text-sky-400' } : null,
              meta.type ? { label: '유형', value: meta.type, cls: 'bg-emerald-500/10 border-emerald-400/25 text-emerald-200', labelCls: 'text-emerald-400' } : null,
              meta.myRole ? { label: '역할', value: meta.myRole, cls: 'bg-pink-500/10 border-pink-400/25 text-pink-200', labelCls: 'text-pink-400' } : null,
              meta.tool ? { label: '툴', value: meta.tool, cls: 'bg-amber-500/10 border-amber-400/25 text-amber-200', labelCls: 'text-amber-400' } : null
            ].filter(Boolean);

            return `
            <button type="button" data-ep-index="${idx}" class="episode-card w-full text-left group rounded-3xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-sky-400/45 p-4 sm:p-5 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer">
              <div class="flex items-start sm:items-center gap-4 min-w-0">
                <div class="w-11 h-11 shrink-0 rounded-2xl bg-gradient-to-br from-sky-500/25 to-pink-500/25 border border-white/15 flex items-center justify-center text-sky-300 group-hover:scale-105 transition">
                  <svg class="w-5 h-5 ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                    <polygon points="6,4 20,12 6,20"></polygon>
                  </svg>
                </div>
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-2 mb-1">
                    <span class="text-xs font-mono font-bold text-sky-400">${ep.ep}</span>
                    <span class="text-xs font-mono text-slate-400">${ep.company}</span>
                    <span class="text-xs font-mono text-slate-500">${ep.period}</span>
                  </div>
                  <h3 class="text-base sm:text-lg font-extrabold text-white group-hover:text-sky-300 transition leading-snug">${ep.title}</h3>
                  <div class="flex flex-wrap gap-1.5 mt-2.5">
                    ${metaBadges.map((b) => `
                      <span class="px-2.5 py-1 rounded-full border text-xs font-medium ${b.cls}">${b.value}</span>
                    `).join('')}
                  </div>
                </div>
              </div>
              <div class="flex items-center justify-end shrink-0 pl-14 sm:pl-0">
                <span class="text-xs font-semibold text-sky-300 group-hover:translate-x-0.5 transition whitespace-nowrap">상세 보기 →</span>
              </div>
            </button>
          `;
          }).join('')}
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
            <div class="flex items-center gap-2 shrink-0">
              <a href="mailto:tcr99006@naver.com" class="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-slate-100 transition">
                메일 쓰기
              </a>
              <button type="button" data-copy="tcr99006@naver.com" data-label="이메일" class="copy-btn px-4 py-2.5 rounded-xl bg-pink-500/20 hover:bg-pink-500/30 border border-pink-400/35 text-xs font-bold text-pink-300 transition cursor-pointer">
                복사하기
              </button>
            </div>
          </div>
        </div>

        <form id="guestbookForm" class="rounded-3xl bg-white/[0.04] border border-white/10 p-6 sm:p-8 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="text-lg font-bold text-white">🎙️ 스튜디오에 메시지 남기기</h3>
            <span class="text-xs font-mono text-emerald-400">● OPEN FOR OPPORTUNITIES</span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input type="text" id="gbName" name="name" required placeholder="성함 / 소속 (예: 홍길동 · OO팀)" class="w-full px-4 py-3 rounded-2xl bg-black/40 border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400" />
            <input type="text" id="gbContact" name="contact" placeholder="회신받을 이메일 또는 연락처" class="w-full px-4 py-3 rounded-2xl bg-black/40 border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400" />
          </div>
          <textarea id="gbMessage" name="message" rows="4" required placeholder="면접 일정, 포지션 안내, 포트폴리오 피드백 등을 자유롭게 남겨주세요." class="w-full px-4 py-3 rounded-2xl bg-black/40 border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400 resize-none"></textarea>
          <div class="flex justify-end">
            <button type="submit" id="btnSubmitGuestbook" class="px-6 py-3 rounded-2xl bg-gradient-to-r from-sky-400 to-pink-500 text-slate-950 text-sm font-extrabold hover:opacity-90 disabled:opacity-50 transition cursor-pointer shadow-lg">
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

  function resolveDeliverableSrc(src) {
    if (!src) return '';
    return src.startsWith('data:') ? src : encodeURI(src);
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
      const resolvedSrc = resolveDeliverableSrc(activeItem.imageData);
      const isLightSurface = activeItem.surface === 'light';
      const sizeStyle = isZoomed
        ? `width:${Math.round(lightboxZoom * 84)}vw;max-width:none;max-height:none;height:auto;`
        : 'max-width:92vw;max-height:80vh;width:auto;height:auto;';
      lightboxMediaWrap.innerHTML = `
        <img
          src="${resolvedSrc}"
          alt="${activeItem.title}"
          draggable="false"
          style="${sizeStyle}"
          class="protected-deliverable block rounded-xl shadow-2xl border border-white/10 select-none ${isLightSurface ? 'bg-slate-100/95 p-4 sm:p-6' : ''}"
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
            </div>
          </div>

          <!-- 메인 산출물 스테이지 (최대 면적 확보 + 클릭 시 전체화면 확대) -->
          <div id="deliverablePreviewStage" class="protected-deliverable relative flex-1 min-h-[340px] sm:min-h-[440px] lg:min-h-0 rounded-2xl overflow-hidden ${activeItem.imageData && activeItem.surface === 'light' ? 'bg-slate-100/95' : 'bg-[#04060c]'} border border-white/10 flex items-center justify-center group cursor-zoom-in">
            ${activeItem.imageData
              ? `<img src="${resolveDeliverableSrc(activeItem.imageData)}" alt="${activeItem.title}" draggable="false" class="protected-deliverable w-full h-full object-contain ${activeItem.surface === 'light' ? 'p-4 sm:p-6' : 'p-1 sm:p-2'} transition duration-200" />`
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

          <!-- 하단 캡션 & 슬라이드 탭 (고정 높이 2단: 캡션 1줄 + 가로 스크롤 탭) -->
          <div class="flex flex-col gap-2 shrink-0 pt-0.5 min-w-0">
            <p class="text-xs text-slate-400 leading-snug truncate" title="${activeItem.caption}">${activeItem.caption}</p>
            <div class="flex items-center gap-1.5 overflow-x-auto studio-scroll pb-1">
              ${deliverables.map((d, i) => `
                <button type="button" data-slide-idx="${i}" class="deliverable-tab whitespace-nowrap shrink-0 px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${i === currentDeliverableIndex ? 'bg-sky-500/25 text-sky-200 border border-sky-400/45' : 'bg-white/[0.04] text-slate-400 border border-white/10 hover:text-white'}">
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
    if (nowPlayingTime) nowPlayingTime.textContent = ep.ep;

    renderEpisodeModalBody();
    episodeModal.classList.remove('hidden');

    trackEvent('episode_open', {
      project_id: ep.ep,
      project_title: ep.title,
      project_company: ep.company
    });
  }

  function closeEpisodeModal() {
    closeDeliverableLightbox();
    episodeModal?.classList.add('hidden');
  }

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

  // 산출물 이미지 우클릭 저장 및 드래그 방지
  function blockDeliverableSave(e) {
    const target = e.target;
    if (!target || !target.closest) return;
    const isProtectedArea = Boolean(
      target.closest('#deliverablePreviewStage') ||
      target.closest('#deliverableLightbox') ||
      target.closest('.protected-deliverable')
    );
    if (!isProtectedArea) return;
    e.preventDefault();
    if (e.type === 'contextmenu') {
      showToast('🔒 대외비 보호를 위해 산출물 이미지는 저장할 수 없습니다.');
    }
  }

  document.addEventListener('contextmenu', blockDeliverableSave);
  document.addEventListener('dragstart', blockDeliverableSave);

  btnCloseModal?.addEventListener('click', closeEpisodeModal);
  episodeModal?.addEventListener('click', (e) => {
    if (e.target === episodeModal) closeEpisodeModal();
  });
  btnPrevEp?.addEventListener('click', () => openEpisodeModal(currentEpIndex - 1));
  btnNextEp?.addEventListener('click', () => openEpisodeModal(currentEpIndex + 1));

  window.addEventListener('keydown', (e) => {
    const isModalOpen = Boolean(episodeModal && !episodeModal.classList.contains('hidden'));
    if (isModalOpen) {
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
      return;
    }

    if (e.key === 'Escape' && viewMode === 'replay') {
      finishOpeningToMenu(lastActiveMenu);
    }
  });

  // =========================================================================
  // 5. 멀티캠 스위처 & 오프닝/PIP 전환 컨트롤러
  // =========================================================================
  const navButtons = document.querySelectorAll('.nav-item');

  function triggerCamCutFlash() {
    if (!camCutFlash) return;
    camCutFlash.classList.remove('cam-cut-active');
    void camCutFlash.offsetWidth;
    camCutFlash.classList.add('cam-cut-active');
  }

  function updateCamMeta(metaKey) {
    const meta = CAM_META[metaKey] || CAM_META.home || {
      label: 'CAM 01 · STUDIO LIVE',
      dotClass: 'bg-emerald-400'
    };
    if (camLabel) camLabel.textContent = meta.label;
    if (camStatusDot) {
      camStatusDot.className = `inline-block w-2 h-2 rounded-full ${meta.dotClass}`;
    }
  }

  function startOpeningVideo(mode = 'intro', { muted = false } = {}) {
    viewMode = mode;
    if (mode === 'replay') {
      triggerCamCutFlash();
    }

    studioStage?.classList.add('studio-home-mobile');
    heroStageLayer?.classList.remove('is-pip');
    if (heroStageLayer) heroStageLayer.title = '';
    pipOverlayUi?.classList.add('hidden');
    heroVignette?.classList.remove('opacity-0');
    subStageBackdrop?.classList.add('opacity-100');
    subStageBackdrop?.classList.remove('opacity-0');
    subStageView?.classList.add('hidden');

    if (mode === 'intro') {
      navButtons.forEach((btn) => {
        btn.classList.remove('active');
        btn.classList.add('text-slate-300');
      });
    }

    updateCamMeta('home');
    updateIntroControlBar();

    if (!heroStudioVideo) {
      finishOpeningToMenu(mode === 'replay' ? lastActiveMenu : 'about');
      return;
    }

    heroStudioVideo.loop = false;
    try {
      heroStudioVideo.currentTime = 0;
    } catch (e) {}

    waitingForIntroUnmute = false;
    heroStudioVideo.muted = muted;
    updateVideoMuteButton();

    const playPromise = heroStudioVideo.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          syncMiniPlayerUi(true);
        })
        .catch(() => {
          // 브라우저 자동재생 정책으로 유성 재생이 차단되면 무음으로 먼저 재생 후 클릭 시 소리 활성화
          heroStudioVideo.muted = true;
          waitingForIntroUnmute = true;
          if (heroStageLayer) heroStageLayer.title = '클릭하여 오프닝 소리 켜기';
          updateVideoMuteButton();
          const mutedPlay = heroStudioVideo.play();
          if (mutedPlay && typeof mutedPlay.then === 'function') {
            mutedPlay
              .then(() => syncMiniPlayerUi(true))
              .catch(() => syncMiniPlayerUi(false));
          }
        });
    } else {
      syncMiniPlayerUi(true);
    }
  }

  function handleAudioGateChoice(enableSound) {
    if (hasConfirmedAudioGate) return;
    hasConfirmedAudioGate = true;
    dismissSoundConfirmModal();
    startOpeningVideo('intro', { muted: !enableSound });
  }

  btnConfirmSound?.addEventListener('click', () => handleAudioGateChoice(true));
  btnConfirmMute?.addEventListener('click', () => handleAudioGateChoice(false));

  function finishOpeningToMenu(targetMenu = 'about', { keepPlaying = true } = {}) {
    hasConfirmedAudioGate = true;
    dismissSoundConfirmModal();
    switchMenu(targetMenu || lastActiveMenu || 'about', { keepPlaying });
  }

  function switchMenu(menuKey, { keepPlaying = true, trackPageView = true } = {}) {
    const validKey = ['about', 'episodes', 'contact'].includes(menuKey) ? menuKey : 'about';
    const isSameActiveMenu = viewMode === 'menu' && lastActiveMenu === validKey;
    hasConfirmedAudioGate = true;
    dismissSoundConfirmModal();

    if (viewMode === 'intro' || viewMode === 'replay') {
      enterPipMutedLoop({ keepPlaying });
    }

    viewMode = 'menu';
    lastActiveMenu = validKey;

    if (trackPageView && !isSameActiveMenu) {
      trackVirtualPageView(validKey);
    }

    triggerCamCutFlash();

    navButtons.forEach((btn) => {
      const isActive = btn.dataset.menu === validKey;
      btn.classList.toggle('active', isActive);
      btn.classList.toggle('text-slate-300', !isActive);
    });

    updateCamMeta(validKey);
    updateIntroControlBar();

    studioStage?.classList.remove('studio-home-mobile');
    heroStageLayer?.classList.add('is-pip');
    if (heroStageLayer) heroStageLayer.title = '클릭하여 오프닝 다시 보기';
    pipOverlayUi?.classList.remove('hidden');
    heroVignette?.classList.add('opacity-0');
    subStageBackdrop?.classList.add('opacity-100');
    subStageBackdrop?.classList.remove('opacity-0');
    subStageView?.classList.remove('hidden');

    if (subStageContent) {
      if (validKey === 'about') {
        subStageContent.innerHTML = renderAboutView();
      } else if (validKey === 'episodes') {
        subStageContent.innerHTML = renderEpisodesView();
        subStageContent.querySelectorAll('.episode-card').forEach((card) => {
          card.addEventListener('click', () => openEpisodeModal(Number(card.dataset.epIndex || 0)));
        });
      } else if (validKey === 'contact') {
        subStageContent.innerHTML = renderContactView();
        subStageContent.querySelectorAll('.copy-btn').forEach((btn) => {
          btn.addEventListener('click', () => copyToClipboard(btn.dataset.copy, btn.dataset.label));
        });
        subStageContent.querySelector('#guestbookForm')?.addEventListener('submit', async (e) => {
          e.preventDefault();
          const form = e.target;
          const name = subStageContent.querySelector('#gbName')?.value?.trim() || '방문자';
          const contact = subStageContent.querySelector('#gbContact')?.value?.trim() || '미기재';
          const message = subStageContent.querySelector('#gbMessage')?.value?.trim() || '';
          const submitBtn = subStageContent.querySelector('#btnSubmitGuestbook');
          const recipientEmail = 'tcr99006@naver.com';

          const openMailtoFallback = () => {
            const subject = encodeURIComponent(`[포트폴리오 문의] ${name}님의 메시지`);
            const body = encodeURIComponent(`보낸 분: ${name}\n연락처/이메일: ${contact}\n\n${message}`);
            window.location.href = `mailto:${recipientEmail}?subject=${subject}&body=${body}`;
          };

          if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = '전송 중...';
          }

          try {
            const res = await fetch(`https://formsubmit.co/ajax/${recipientEmail}`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json'
              },
              body: JSON.stringify({
                name,
                contact,
                message,
                _subject: `[포트폴리오 문의] ${name}님의 메시지`,
                _template: 'table',
                _captcha: 'false'
              })
            });

            if (!res.ok) throw new Error('Email dispatch failed');
            showToast(`✅ ${recipientEmail}으로 메시지가 발송되었습니다! 빠르게 회신드리겠습니다.`);
            form.reset();
          } catch (err) {
            showToast('✉️ 기본 메일 앱으로 연결합니다. 전송 버튼을 눌러 발송해 주세요.');
            openMailtoFallback();
          } finally {
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = 'ON-AIR 메시지 전송';
            }
          }
        });
      }

      subStageContent.classList.remove('view-enter');
      void subStageContent.offsetWidth;
      subStageContent.classList.add('view-enter');
      if (subStageView) subStageView.scrollTop = 0;
    }
  }

  const btnBrandIntro = document.getElementById('btnBrandIntro');

  btnBrandIntro?.addEventListener('click', () => {
    trackEvent('menu_click', {
      menu_name: 'STUDIO INTRO',
      menu_key: 'intro'
    });
    hasConfirmedAudioGate = true;
    dismissSoundConfirmModal();
    closeEpisodeModal();
    startOpeningVideo(viewMode === 'menu' ? 'replay' : viewMode, { muted: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetMenu = btn.dataset.menu || 'about';
      const menuMeta = MENU_TRACK_META[targetMenu];
      trackEvent('menu_click', {
        menu_name: menuMeta ? menuMeta.name : targetMenu.toUpperCase(),
        menu_key: targetMenu
      });
      switchMenu(targetMenu);
    });
  });

  // 외부 링크(이메일, GitHub, 이력서/PDF 다운로드 등) 클릭 이벤트 위임 추적
  document.addEventListener('click', (e) => {
    const link = e.target?.closest?.('a[href]');
    if (!link) return;
    const rawHref = (link.getAttribute('href') || '').trim();
    if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('javascript:')) return;

    const isMailOrTel = rawHref.startsWith('mailto:') || rawHref.startsWith('tel:');
    const isDownload = link.hasAttribute('download') || /\.pdf(\?|$)/i.test(rawHref);
    let isExternal = false;
    let resolvedUrl = rawHref;

    if (!isMailOrTel) {
      try {
        const parsed = new URL(rawHref, window.location.href);
        resolvedUrl = parsed.href;
        isExternal = parsed.origin !== window.location.origin;
      } catch (err) {
        isExternal = /^https?:\/\//i.test(rawHref);
      }
    }

    if (!isMailOrTel && !isDownload && !isExternal) return;

    const linkLabel =
      link.dataset.trackLabel ||
      link.getAttribute('aria-label') ||
      link.textContent?.trim() ||
      resolvedUrl;

    trackEvent('outbound_click', {
      link_label: linkLabel,
      link_url: resolvedUrl
    });
  });

  heroStageLayer?.addEventListener('click', () => {
    if (heroStageLayer.classList.contains('is-pip')) {
      startOpeningVideo('replay');
      return;
    }
    if ((viewMode === 'intro' || viewMode === 'replay') && waitingForIntroUnmute && heroStudioVideo?.muted) {
      waitingForIntroUnmute = false;
      heroStudioVideo.muted = false;
      heroStageLayer.title = '';
      updateVideoMuteButton();
      heroStudioVideo.play().then(() => syncMiniPlayerUi(true)).catch(() => {});
      showToast('🔊 오프닝 영상 소리를 켰습니다.');
    }
  });

  // 최초 접속 시: 사운드 컨펌 알럿이 있으면 선택 후 재생, 없으면 즉시 오프닝 재생
  if (soundConfirmModal) {
    viewMode = 'intro';
    updateCamMeta('home');
    updateIntroControlBar();
    syncMiniPlayerUi(false);
    heroStudioVideo?.pause();
  } else {
    hasConfirmedAudioGate = true;
    startOpeningVideo('intro');
  }
})();