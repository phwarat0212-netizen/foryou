import { useEffect, useState } from 'react';
import { Check, Copy, Link2, RotateCcw, X } from 'lucide-react';
import { CountdownConfig } from '../types';
import { buildShareUrl } from '../utils/urlConfig';
import { getDefaultLetter, getDefaultTargetYear } from '../data/messages';

interface CustomizeModalProps {
  open: boolean;
  config: CountdownConfig;
  onSave: (next: CountdownConfig) => void;
  onClose: () => void;
}

export default function CustomizeModal({ open, config, onSave, onClose }: CustomizeModalProps) {
  const [draft, setDraft] = useState<CountdownConfig>(config);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setDraft(config);
      setCopied(false);
    }
  }, [open, config]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const shareUrl = buildShareUrl(draft);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      const input = document.createElement('textarea');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTo = draft.to.trim() || 'ที่รัก';
    const cleanFrom = draft.from.trim() || 'เค้า';
    const cleanYear =
      Number.isInteger(draft.year) && draft.year >= 2025 && draft.year <= 2100
        ? draft.year
        : getDefaultTargetYear();
    const cleanNext: CountdownConfig = {
      to: cleanTo,
      from: cleanFrom,
      subtitle: draft.subtitle.trim() || 'อีกไม่นานก็ข้ามปีไปด้วยกันแล้วนะ',
      letter: draft.letter.trim() || getDefaultLetter(cleanTo, cleanYear),
      year: cleanYear,
    };
    onSave(cleanNext);
    window.history.replaceState({}, '', buildShareUrl(cleanNext));
    onClose();
  };

  const handleReset = () => {
    const year = getDefaultTargetYear();
    setDraft({
      to: 'ที่รัก',
      from: 'เค้า',
      subtitle: 'อีกไม่นานก็ข้ามปีไปด้วยกันแล้วนะ',
      letter: getDefaultLetter('ที่รัก', year),
      year,
    });
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-modal-title"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
    >
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 id="customize-modal-title" className="modal-title">
              ปรับข้อความส่งให้แฟน 💌
            </h2>
            <p className="modal-subtitle">
              แก้ชื่อและจดหมายแล้วคัดลอกลิงก์ส่งให้คนพิเศษได้เลย
            </p>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
          >
            <X size={18} />
          </button>
        </div>

        <form className="modal-form" onSubmit={handleApply}>
          <div className="field-row">
            <label className="field">
              <span>ชื่อแฟน (ถึง)</span>
              <input
                type="text"
                maxLength={40}
                value={draft.to}
                onChange={(e) => setDraft({ ...draft, to: e.target.value })}
                placeholder="เช่น ที่รัก, เบบี๋, น้องมิ้นต์"
              />
            </label>
            <label className="field">
              <span>ชื่อเรา (จาก)</span>
              <input
                type="text"
                maxLength={40}
                value={draft.from}
                onChange={(e) => setDraft({ ...draft, from: e.target.value })}
                placeholder="เช่น เค้า, พี่บอส"
              />
            </label>
          </div>

          <div className="field-row field-row-year">
            <label className="field field-grow">
              <span>ข้อความสั้นเหนือนาฬิกา</span>
              <input
                type="text"
                maxLength={100}
                value={draft.subtitle}
                onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
                placeholder="อีกไม่นานก็ข้ามปีไปด้วยกันแล้วนะ"
              />
            </label>
            <label className="field field-year">
              <span>ปีใหม่ (ค.ศ.)</span>
              <input
                type="number"
                min={2025}
                max={2100}
                value={draft.year}
                onChange={(e) => setDraft({ ...draft, year: Number(e.target.value) })}
              />
            </label>
          </div>

          <label className="field">
            <span>จดหมายตอนเที่ยงคืน</span>
            <textarea
              rows={4}
              maxLength={600}
              value={draft.letter}
              onChange={(e) => setDraft({ ...draft, letter: e.target.value })}
              placeholder="เขียนความในใจน่ารักๆ ไว้เปิดอ่านตอนเที่ยงคืน..."
            />
          </label>

          <div className="share-box">
            <div className="share-box-head">
              <Link2 size={14} />
              <span>ลิงก์สำหรับส่งให้แฟน</span>
            </div>
            <div className="share-box-row">
              <input type="text" readOnly value={shareUrl} aria-label="ลิงก์แชร์" />
              <button
                type="button"
                className={`copy-link-btn ${copied ? 'is-copied' : ''}`}
                onClick={handleCopyLink}
              >
                {copied ? (
                  <>
                    <Check size={15} />
                    คัดลอกแล้ว
                  </>
                ) : (
                  <>
                    <Copy size={15} />
                    คัดลอกลิงก์
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-ghost" onClick={handleReset}>
              <RotateCcw size={14} />
              คืนค่าเริ่มต้น
            </button>
            <button type="submit" className="btn-primary">
              บันทึกข้อความ ✨
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
