import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Heart,
  PartyPopper,
  PencilLine,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import NightSkyCanvas, { NightSkyHandle } from './components/NightSkyCanvas';
import CountdownDisplay from './components/CountdownDisplay';
import NewYearLetterPage from './components/NewYearLetterPage';
import CustomizeModal from './components/CustomizeModal';
import { CountdownConfig, TimeRemaining } from './types';
import { loadConfigFromUrl } from './utils/urlConfig';
import { HEART_TOASTS, SWEET_QUOTES } from './data/messages';
import { musicBox } from './utils/sound';

const HEART_STORAGE_KEY = 'foryou-newyear-hearts-v1';
const LETTER_HASH = '#/new-year';

type PageRoute = 'countdown' | 'letter';

function readRouteFromHash(): PageRoute {
  return window.location.hash === LETTER_HASH ? 'letter' : 'countdown';
}

function setRouteHash(route: PageRoute): void {
  const nextHash = route === 'letter' ? LETTER_HASH : '';
  if (window.location.hash === nextHash) return;
  const url = `${window.location.pathname}${window.location.search}${nextHash}`;
  window.history.pushState(null, '', url);
}

function computeRemaining(targetMs: number, nowMs: number): TimeRemaining {
  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return { totalMs: 0, days: 0, hours: 0, minutes: 0, seconds: 0, isComplete: true };
  }
  const totalSeconds = Math.ceil(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { totalMs: diff, days, hours, minutes, seconds, isComplete: false };
}

export default function App() {
  const skyRef = useRef<NightSkyHandle | null>(null);
  const prevSecondRef = useRef<number | null>(null);
  const navigatedRef = useRef(false);
  const toastTimerRef = useRef<number | null>(null);

  const [config, setConfig] = useState<CountdownConfig>(() => loadConfigFromUrl());
  const [page, setPage] = useState<PageRoute>(() => readRouteFromHash());
  const [previewTargetMs, setPreviewTargetMs] = useState<number | null>(null);
  const [isTestMode, setIsTestMode] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [heartPulse, setHeartPulse] = useState(false);
  const [heartCount, setHeartCount] = useState<number>(() => {
    try {
      const saved = Number(window.localStorage.getItem(HEART_STORAGE_KEY));
      return Number.isFinite(saved) && saved >= 0 ? saved : 0;
    } catch {
      return 0;
    }
  });

  const liveTargetMs = useMemo(
    () => new Date(config.year, 0, 1, 0, 0, 0).getTime(),
    [config.year]
  );

  const activeTargetMs = previewTargetMs ?? liveTargetMs;
  const timeLeft = useMemo(
    () => computeRemaining(activeTargetMs, nowMs),
    [activeTargetMs, nowMs]
  );

  const isLetterPage = page === 'letter';
  const isFinalCountdown = !isLetterPage && !timeLeft.isComplete && timeLeft.totalMs <= 10_000;

  const showToast = useCallback((text: string) => {
    setToast(text);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  const navigateToLetterPage = useCallback((testMode: boolean) => {
    setIsTestMode(testMode);
    setPage('letter');
    setRouteHash('letter');
    musicBox.playCelebrationChime();
    skyRef.current?.launchFireworkSalvo(4);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateBackToCountdown = useCallback(() => {
    setPreviewTargetMs(null);
    setIsTestMode(false);
    setPage('countdown');
    setRouteHash('countdown');
    setNowMs(Date.now());
    navigatedRef.current = false;
  }, []);

  // Sync with browser Back / Forward buttons
  useEffect(() => {
    const onPopState = () => {
      const next = readRouteFromHash();
      setPage(next);
      if (next === 'countdown') {
        setPreviewTargetMs(null);
        setIsTestMode(false);
        navigatedRef.current = false;
      }
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onPopState);
    };
  }, []);

  // Tick smoothly every 200ms
  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 200);
    return () => window.clearInterval(id);
  }, []);

  // Rotate sweet quotes smoothly during countdown
  useEffect(() => {
    if (isLetterPage) return;
    const id = window.setInterval(() => {
      setQuoteIdx((idx) => (idx + 1) % SWEET_QUOTES.length);
    }, 5200);
    return () => window.clearInterval(id);
  }, [isLetterPage]);

  // Update browser tab title warmly
  useEffect(() => {
    if (isLetterPage) {
      document.title = `จดหมายปีใหม่ ${config.year} · ถึง${config.to} 💌`;
    } else {
      document.title = `เคาท์ดาวน์ปีใหม่ ${config.year} · ถึง${config.to} ✨`;
    }
  }, [isLetterPage, config.year, config.to]);

  // Countdown sound cues & automatic page transition when reaching 00:00:00
  useEffect(() => {
    if (isFinalCountdown) {
      const sec = Math.max(1, Math.ceil(timeLeft.totalMs / 1000));
      if (prevSecondRef.current !== sec) {
        prevSecondRef.current = sec;
        musicBox.playCountdownTick(sec);
      }
    } else {
      prevSecondRef.current = null;
    }

    if (timeLeft.isComplete && !isLetterPage && !navigatedRef.current) {
      navigatedRef.current = true;
      navigateToLetterPage(previewTargetMs !== null);
    }
  }, [isFinalCountdown, timeLeft.isComplete, timeLeft.totalMs, isLetterPage, previewTargetMs, navigateToLetterPage]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleToggleSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSoundOn((prev) => {
      const next = !prev;
      musicBox.setEnabled(next);
      showToast(next ? 'เปิดเสียงกระดิ่งแล้ว 🔔' : 'ปิดเสียงแล้ว');
      return next;
    });
  };

  const handleStartTenSecTest = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigatedRef.current = false;
    setIsTestMode(true);
    setPage('countdown');
    setRouteHash('countdown');
    setPreviewTargetMs(Date.now() + 10_200);
    setNowMs(Date.now());
    showToast('เทสนับถอยหลัง 10 วิสุดท้าย ✨');
  };

  const handleInstantTestNewYear = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigatedRef.current = true;
    setPreviewTargetMs(null);
    navigateToLetterPage(true);
    showToast('ข้ามปีแล้ว! เปิดอ่านจดหมายได้เลย 💌');
  };

  const handleExitPreview = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigateBackToCountdown();
    showToast('กลับสู่เวลาจริงแล้ว');
  };

  const handleSkyTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (modalOpen) return;
    skyRef.current?.burstHearts(e.clientX, e.clientY, 10);
    musicBox.playHeartPop();
  };

  const handleSendHeart = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    skyRef.current?.burstHearts(rect.left + rect.width / 2, rect.top, 18);
    musicBox.playHeartPop();

    setHeartPulse(false);
    window.requestAnimationFrame(() => setHeartPulse(true));

    setHeartCount((prev) => {
      const next = prev + 1;
      try {
        window.localStorage.setItem(HEART_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });

    const msg = HEART_TOASTS[Math.floor(Math.random() * HEART_TOASTS.length)];
    showToast(msg);
  };

  const handleNextQuote = (e: React.MouseEvent) => {
    e.stopPropagation();
    setQuoteIdx((idx) => (idx + 1) % SWEET_QUOTES.length);
    skyRef.current?.burstHearts(e.clientX, e.clientY, 6);
  };

  const handleMoreFireworks = () => {
    skyRef.current?.launchFireworkSalvo(4);
    skyRef.current?.burstHearts(window.innerWidth / 2, window.innerHeight * 0.45, 16);
    musicBox.playCelebrationChime();
  };

  return (
    <div
      className={`app-shell ${isLetterPage ? 'is-celebrating' : ''} ${isFinalCountdown ? 'is-final' : ''}`}
      onClick={handleSkyTap}
    >
      {/* Dreamy horizon glow */}
      <div className="horizon-glow" aria-hidden="true" />

      {/* Stars, drifting bokeh, hearts & fireworks */}
      <NightSkyCanvas
        ref={skyRef}
        celebrating={isLetterPage}
        onFireworkPop={() => musicBox.playFireworkSoftPop()}
      />

      {/* Minimal top header */}
      <header className="top-bar" onClick={(e) => e.stopPropagation()}>
        <div className="recipient-pill">
          <Heart size={13} fill="currentColor" className="pill-heart" />
          <span>ถึง {config.to}</span>
          <span className="pill-dot" aria-hidden="true">·</span>
          <span className="pill-year">{config.year}</span>
        </div>

        <nav className="top-actions" aria-label="เครื่องมือ">
          <button
            type="button"
            className={`glass-icon-btn ${soundOn ? 'is-active' : ''}`}
            onClick={handleToggleSound}
            title={soundOn ? 'ปิดเสียงกระดิ่ง' : 'เปิดเสียงกระดิ่ง'}
            aria-label={soundOn ? 'ปิดเสียงกระดิ่ง' : 'เปิดเสียงกระดิ่ง'}
          >
            {soundOn ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>

          {!isLetterPage && (
            previewTargetMs !== null ? (
              <button
                type="button"
                className="glass-pill-btn is-previewing"
                onClick={handleExitPreview}
                title="กลับสู่เวลาจริง"
              >
                <RotateCcw size={14} />
                <span>เวลาจริง</span>
              </button>
            ) : (
              <button
                type="button"
                className="glass-pill-btn"
                onClick={handleStartTenSecTest}
                title="ทดลองนับถอยหลัง 10 วินาทีสุดท้ายก่อนเปลี่ยนหน้า"
              >
                <Sparkles size={14} />
                <span className="hide-xs">เทส 10 วิ</span>
              </button>
            )
          )}

          <button
            type="button"
            className="glass-pill-btn"
            onClick={(e) => {
              e.stopPropagation();
              setModalOpen(true);
            }}
            title="แก้ข้อความและคัดลอกลิงก์ส่งแฟน"
          >
            <PencilLine size={14} />
            <span className="hide-xs">ส่งให้แฟน</span>
          </button>
        </nav>
      </header>

      {/* Main Centered Stage */}
      <main className="center-stage">
        {!isLetterPage ? (
          <>
            <div className="hero-eyebrow">
              <span className="sparkle-dot" aria-hidden="true">✦</span>
              <span>
                {isFinalCountdown
                  ? `ใกล้ถึงปี ${config.year} แล้วนะ ${config.to}`
                  : config.subtitle}
              </span>
              <span className="sparkle-dot" aria-hidden="true">✦</span>
            </div>

            <div className="clock-aura-wrap">
              <div className="clock-ambient-halo" aria-hidden="true" />
              <CountdownDisplay
                timeLeft={timeLeft}
                isFinalCountdown={isFinalCountdown}
              />
            </div>

            {!isFinalCountdown && (
              <button
                type="button"
                className="sweet-quote-btn"
                onClick={handleNextQuote}
                title="แตะเพื่อเปลี่ยนข้อความน่ารักๆ"
              >
                <span key={quoteIdx} className="sweet-quote-text">
                  “{SWEET_QUOTES[quoteIdx]}”
                </span>
              </button>
            )}
          </>
        ) : (
          <NewYearLetterPage
            config={config}
            isTestMode={isTestMode}
            onBackToCountdown={navigateBackToCountdown}
            onMoreFireworks={handleMoreFireworks}
            onEditLetter={() => setModalOpen(true)}
            onCelebrateBurst={() => {
              skyRef.current?.burstHearts(window.innerWidth / 2, window.innerHeight * 0.48, 22);
              skyRef.current?.launchFireworkSalvo(2);
            }}
          />
        )}
      </main>

      {/* Footer controls */}
      <footer className="bottom-bar" onClick={(e) => e.stopPropagation()}>
        <div className="bottom-btn-group">
          <button
            type="button"
            className={`send-heart-btn ${heartPulse ? 'is-pulsing' : ''}`}
            onClick={handleSendHeart}
            onAnimationEnd={() => setHeartPulse(false)}
          >
            <Heart size={18} fill="currentColor" className="heart-icon" />
            <span>ส่งหัวใจให้กัน</span>
            {heartCount > 0 && (
              <span className="heart-counter" aria-label={`ส่งไปแล้ว ${heartCount} ดวง`}>
                {heartCount}
              </span>
            )}
          </button>

          {!isLetterPage && (
            <button
              type="button"
              className="test-newyear-btn"
              onClick={handleInstantTestNewYear}
              title="ข้ามไปหน้าจดหมายอวยพรปีใหม่ทันทีเพื่อทดลองดู"
            >
              <PartyPopper size={17} />
              <span>เทสข้ามปี</span>
            </button>
          )}
        </div>

        <p className="hint-text">แตะตรงไหนบนท้องฟ้าก็ได้ จะมีหัวใจลอยขึ้นมา ✨</p>
      </footer>

      {/* Cute floating toast */}
      {toast && (
        <div className="cute-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}

      {/* Customization & Share Link Modal */}
      <CustomizeModal
        open={modalOpen}
        config={config}
        onSave={(next) => {
          setConfig(next);
          showToast('บันทึกข้อความแล้ว คัดลอกลิงก์ส่งได้เลย 💌');
        }}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
