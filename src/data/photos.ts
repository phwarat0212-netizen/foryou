export interface PhotoFrameConfig {
  id: string;
  side: 'left' | 'right';
  label: string;
  /** ใส่พาธรูปที่นี่ เช่น '/photos/1.jpg' */
  src: string;
  objectPosition?: string;
  tiltDeg: number;
  offsetX: number;
  tapeColor: string;
}

/**
 * กรอบรูปความทรงจำ 6 ช่อง (ซ้าย 3 / ขวา 3)
 */
export const PHOTO_SLOTS: PhotoFrameConfig[] = [
  {
    id: 'photo-1',
    side: 'left',
    label: 'รูปที่ 1',
    src: '/photos/1.jpg',
    objectPosition: 'center 45%',
    tiltDeg: -7,
    offsetX: -12,
    tapeColor: 'rgba(255, 198, 214, 0.72)',
  },
  {
    id: 'photo-2',
    side: 'left',
    label: 'รูปที่ 2',
    src: '/photos/2.jpg',
    objectPosition: 'center 35%',
    tiltDeg: 5,
    offsetX: 16,
    tapeColor: 'rgba(255, 229, 178, 0.74)',
  },
  {
    id: 'photo-3',
    side: 'left',
    label: 'รูปที่ 3',
    src: '/photos/3.jpg',
    objectPosition: 'center 45%',
    tiltDeg: -4,
    offsetX: -6,
    tapeColor: 'rgba(222, 208, 255, 0.72)',
  },
  {
    id: 'photo-4',
    side: 'right',
    label: 'รูปที่ 4',
    src: '/photos/4.jpg',
    objectPosition: 'center 18%',
    tiltDeg: 6,
    offsetX: 12,
    tapeColor: 'rgba(255, 229, 178, 0.74)',
  },
  {
    id: 'photo-5',
    side: 'right',
    label: 'รูปที่ 5',
    src: '/photos/5.jpg',
    objectPosition: 'center 55%',
    tiltDeg: -5,
    offsetX: -16,
    tapeColor: 'rgba(255, 198, 214, 0.72)',
  },
  {
    id: 'photo-6',
    side: 'right',
    label: 'รูปที่ 6',
    src: '/photos/6.jpg',
    objectPosition: 'center 38%',
    tiltDeg: 7,
    offsetX: 6,
    tapeColor: 'rgba(196, 232, 255, 0.7)',
  },
];
