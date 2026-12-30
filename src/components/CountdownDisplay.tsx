import { TimeRemaining } from '../types';

interface CountdownDisplayProps {
  timeLeft: TimeRemaining;
  isFinalCountdown: boolean;
}

function padTwo(value: number): string {
  return String(Math.max(0, value)).padStart(2, '0');
}

export default function CountdownDisplay({ timeLeft, isFinalCountdown }: CountdownDisplayProps) {
  if (isFinalCountdown) {
    const finalNumber = Math.max(1, Math.ceil(timeLeft.totalMs / 1000));
    return (
      <div className="final-countdown" aria-live="polite">
        <div className="final-ring" aria-hidden="true" />
        <span key={finalNumber} className="final-number">
          {finalNumber}
        </span>
        <span className="final-caption">เตรียมตัวนะ... ✨</span>
      </div>
    );
  }

  const showDays = timeLeft.days > 0;
  const segments = [
    ...(showDays ? [{ key: 'days', value: padTwo(timeLeft.days), label: 'วัน' }] : []),
    { key: 'hours', value: padTwo(timeLeft.hours), label: 'ชั่วโมง' },
    { key: 'minutes', value: padTwo(timeLeft.minutes), label: 'นาที' },
    { key: 'seconds', value: padTwo(timeLeft.seconds), label: 'วินาที' },
  ];

  return (
    <div
      className={`clock-stage ${showDays ? 'has-days' : 'hms-only'}`}
      role="timer"
      aria-live="off"
      aria-label={`เหลืออีก ${showDays ? `${timeLeft.days} วัน ` : ''}${timeLeft.hours} ชั่วโมง ${timeLeft.minutes} นาที ${timeLeft.seconds} วินาที`}
    >
      {segments.map((segment, index) => (
        <div key={segment.key} className="clock-segment-wrap">
          <div className="clock-unit">
            <div className="clock-digit-frame">
              <span key={segment.value} className="clock-digit">
                {segment.value}
              </span>
            </div>
            <span className="clock-label">{segment.label}</span>
          </div>
          {index < segments.length - 1 && (
            <span className="clock-colon" aria-hidden="true">
              :
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
