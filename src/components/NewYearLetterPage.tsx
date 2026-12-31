import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Heart,
  Image,
  MailOpen,
  PencilLine,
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
  onEditLetter: () => void;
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

export default function NewYearLetterPage({
  config,
  isTestMode,
  onBackToCountdown,
  onMoreFireworks,
  onEditLetter,
  onCelebrateBurst,
}: NewYearLetterPageProps) {
  const [folded, setFolded] = useState(false);

  const leftSlots = PHOTO_SLOTS.filter((slot) => slot.side === 'left');
  const rightSlots = PHOTO_SLOTS.filter((slot) => slot.side === 'right');

  // Trigger a gentle welcoming heart burst when arriving on the letter page
  useEffect(() => {
    const t = window.setTimeout(() => onCelebrateBurst(), 220);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className="letter-page-layout" aria-live="polite">
      {/* Left overlapping Polaroid stack (3 frames) */}
      <aside className="polaroid-stack polaroid-stack-left" aria-label="กรอบรูปฝั่งซ้าย">
        {leftSlots.map((slot, index) => (
          <PolaroidCard key={slot.id} slot={slot} index={index} />
        ))}
      </aside>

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
          เย้! ข้ามปีมาด้วยกันอีกปีแล้วนะ ขอบคุณที่เป็นความสุขของ{config.from} 🤍
        </p>

        {folded ? (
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
              <span className="envelope-sub">กดเพื่อเปิดอ่านอีกครั้งนะ</span>
            </div>
          </button>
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

            <p className="letter-salutation">ถึง {config.to} คนเก่งของ{config.from},</p>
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
              <strong>— {config.from} 🤍</strong>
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
            onClick={onEditLetter}
          >
            <PencilLine size={15} />
            แก้คำอวยพร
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
      <aside className="polaroid-stack polaroid-stack-right" aria-label="กรอบรูปฝั่งขวา">
        {rightSlots.map((slot, index) => (
          <PolaroidCard key={slot.id} slot={slot} index={index + 3} />
        ))}
      </aside>
    </section>
  );
}
