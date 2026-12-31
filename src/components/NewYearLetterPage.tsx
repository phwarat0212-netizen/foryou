import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Heart,
  Image,
  Lock,
  MailOpen,
  Sparkles,
} from 'lucide-react';
import { CountdownConfig } from '../types';
import { NEW_YEAR_WISHES } from '../data/messages';
import { PHOTO_SLOTS, PhotoFrameConfig } from '../data/photos';

interface NewYearLetterPageProps {
  config: CountdownConfig;
  isTestMode: boolean;
  onBackToCountdown: () => void;
  onMoreFireworks: () => void;
  onCelebrateBurst: () => void;
}

interface PolaroidCardProps {
  slot: PhotoFrameConfig;
  index: number;
}

function resolvePhotoSrc(src: string): string {
  const trimmed = src.trim();
  if (!trimmed) return '';
  if (/^(https?:|data:|blob:)/i.test(trimmed)) return trimmed;
  return `${import.meta.env.BASE_URL}${trimmed.replace(/^\/+/, '')}`;
}

function PolaroidCard({ slot, index }: PolaroidCardProps) {
  const imageSrc = resolvePhotoSrc(slot.src);
  const hasImage = Boolean(imageSrc);

  return (
    <figure
      className={`polaroid-frame ${hasImage ? 'has-photo' : 'is-empty'}`}
      style={
        {
          '--tilt': `${slot.tiltDeg}deg`,
          '--offset-x': `${slot.offsetX}px`,
          '--tape-color': slot.tapeColor,
          '--delay': `${0.16 + index * 0.08}s`,
        } as React.CSSProperties
      }
      onClick={(e) => e.stopPropagation()}
    >
      <span className="polaroid-tape" aria-hidden="true" />

      <div className="polaroid-window">
        {hasImage ? (
          <img
            src={imageSrc}
            alt={slot.label}
            className="polaroid-img"
            style={slot.objectPosition ? { objectPosition: slot.objectPosition } : undefined}
          />
        ) : (
          <div className="polaroid-placeholder" aria-label={`กรอบว่าง ${slot.label}`}>
            <div className="placeholder-icon-ring">
              <Image size={18} strokeWidth={1.65} />
            </div>
            <span className="placeholder-label">{slot.label}</span>
          </div>
        )}
      </div>
    </figure>
  );
}

const LETTER_PASSCODE = '2702';

export default function NewYearLetterPage({
  config,
  isTestMode,
  onBackToCountdown,
  onMoreFireworks,
  onCelebrateBurst,
}: NewYearLetterPageProps) {
  const [folded, setFolded] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const pinInputRef = useRef<HTMLInputElement | null>(null);

  const leftSlots = PHOTO_SLOTS.filter((slot) => slot.side === 'left');
  const rightSlots = PHOTO_SLOTS.filter((slot) => slot.side === 'right');

  const tryUnlock = (value: string) => {
    if (value === LETTER_PASSCODE) {
      setPinError(false);
      setUnlocked(true);
      setFolded(false);
      onCelebrateBurst();
      return true;
    }
    setPinError(true);
    setShakeKey((k) => k + 1);
    window.setTimeout(() => setPin(''), 280);
    return false;
  };

  const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
    setPin(digits);
    if (pinError) setPinError(false);
    if (digits.length === 4) {
      tryUnlock(digits);
    }
  };

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    tryUnlock(pin);
  };

  // Trigger a gentle welcoming heart burst when arriving on the letter page
  useEffect(() => {
    const t = window.setTimeout(() => onCelebrateBurst(), 220);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className={`letter-page-layout ${unlocked ? 'is-unlocked' : 'is-locked'}`} aria-live="polite">
      {/* Left overlapping Polaroid stack (3 frames) */}
      {unlocked && (
        <aside className="polaroid-stack polaroid-stack-left" aria-label="กรอบรูปฝั่งซ้าย">
          {leftSlots.map((slot, index) => (
            <PolaroidCard key={slot.id} slot={slot} index={index} />
          ))}
        </aside>
      )}

      {/* Center Letter Content */}
      <div className="letter-page-center">
        <div className="celebration-badge">
          <Sparkles size={14} />
          <span>
            {isTestMode ? 'โหมดเทสข้ามปี · ' : ''}สวัสดีปีใหม่นะ {config.to}
          </span>
        </div>

        <h1 className="celebration-title">
          <span className="title-line">Happy New Year</span>
          <span className="title-year">{config.year}</span>
        </h1>

        <p className="celebration-sub">
          เย้! ข้ามปีมาด้วยกันแล้วนะ ขอบคุณที่เป็นความสุขของ{config.from}นะ
        </p>

        {folded ? (
          unlocked ? (
            <button
              type="button"
              className="envelope-closed"
              onClick={(e) => {
                e.stopPropagation();
                setFolded(false);
                onCelebrateBurst();
              }}
              aria-label="เปิดอ่านจดหมายอวยพรปีใหม่"
            >
              <div className="envelope-flap" aria-hidden="true" />
              <div className="envelope-seal" aria-hidden="true">
                <Heart size={20} fill="currentColor" strokeWidth={1.6} />
              </div>
              <div className="envelope-prompt">
                <span className="envelope-title">จดหมายอวยพรถึง {config.to}</span>
                <span className="envelope-sub">กดเพื่อเปิดอ่านนะ</span>
              </div>
            </button>
          ) : (
            <form
              key={shakeKey}
              className={`envelope-closed envelope-locked ${pinError ? 'is-error' : ''}`}
              onSubmit={handleUnlockSubmit}
              onClick={(e) => {
                e.stopPropagation();
                pinInputRef.current?.focus();
              }}
            >
              <div className="envelope-flap" aria-hidden="true" />
              <div className="envelope-seal" aria-hidden="true">
                <Lock size={19} strokeWidth={2} />
              </div>

              <div className="envelope-prompt">
                <span className="envelope-title">จดหมายอวยพรถึง {config.to}</span>
                <span className="envelope-sub">ใส่รหัส 4 ตัวเพื่อเปิดอ่านนะ</span>
                <span className="envelope-hint">คำใบ้: วันเกิดยู+วันเกิดผม</span>
              </div>

              <div className="pin-box-row" aria-label="ช่องใส่รหัส 4 หลัก">
                {[0, 1, 2, 3].map((idx) => {
                  const hasDigit = idx < pin.length;
                  const isActive = idx === pin.length && pin.length < 4;
                  return (
                    <span
                      key={idx}
                      className={`pin-slot ${hasDigit ? 'is-filled' : ''} ${isActive ? 'is-active' : ''}`}
                    >
                      {hasDigit ? pin[idx] : ''}
                    </span>
                  );
                })}
                <input
                  ref={pinInputRef}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="one-time-code"
                  maxLength={4}
                  value={pin}
                  onChange={handlePinChange}
                  className="pin-hidden-input"
                  aria-label="รหัสผ่าน 4 หลัก"
                />
              </div>

              {pinError && (
                <p className="pin-error-text" role="alert">
                  รหัสยังไม่ถูกนะ ลองใหม่อีกที
                </p>
              )}

              <button
                type="submit"
                className="pin-submit-btn"
                onClick={(e) => e.stopPropagation()}
              >
                เปิดอ่าน
              </button>
            </form>
          )
        ) : (
          <article
            className="letter-card letter-card-featured"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="letter-wax-badge" aria-hidden="true">
              <Heart size={18} fill="currentColor" strokeWidth={1.6} />
            </div>

            <div className="letter-header">
              <span className="letter-tag">
                <MailOpen size={14} />
                จดหมายอวยพรปีใหม่ {config.year}
              </span>
              <button
                type="button"
                className="letter-fold-btn"
                onClick={() => setFolded(true)}
              >
                พับใส่ซอง
              </button>
            </div>

            <p className="letter-salutation">สวัสดีปีใหม่นะ{config.to}</p>
            <p className="letter-body">{config.letter}</p>

            <div className="wish-chips" aria-label="คำอวยพรปีใหม่">
              {NEW_YEAR_WISHES.map((wish) => (
                <span key={wish} className="wish-chip">
                  <Sparkles size={11} />
                  {wish}
                </span>
              ))}
            </div>

            <div className="letter-signature">
              <span>ด้วยรักและหวังดีเสมอ</span>
              <strong>— Ph</strong>
            </div>
          </article>
        )}

        <div className="celebration-actions" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="action-firework-btn"
            onClick={onMoreFireworks}
          >
            <Sparkles size={16} />
            จุดพลุเพิ่มอีก
          </button>

          <button
            type="button"
            className="action-secondary-btn"
            onClick={onBackToCountdown}
          >
            <ArrowLeft size={15} />
            กลับหน้าเคาท์ดาวน์
          </button>
        </div>
      </div>

      {/* Right overlapping Polaroid stack (3 frames) */}
      {unlocked && (
        <aside className="polaroid-stack polaroid-stack-right" aria-label="กรอบรูปฝั่งขวา">
          {rightSlots.map((slot, index) => (
            <PolaroidCard key={slot.id} slot={slot} index={index + 3} />
          ))}
        </aside>
      )}
    </section>
  );
}
