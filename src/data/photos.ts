export interface PhotoFrameConfig {
  id: string;
  side: 'left' | 'right';
  label: string;
  caption: string;
  /** ใส่พาธรูปที่นี่ เช่น '/photos/1.jpg' (ปล่อยว่างไว้เพื่อให้เป็นกรอบว่างพร้อมใส่รูป) */
  src: string;
  tiltDeg: number;
  offsetX: number;
  tapeColor: string;
}

/**
 * กรอบรูปความทรงจำ 6 ช่อง (ซ้าย 3 / ขวา 3)
 * วิธีใส่รูปถาวร:
 * 1. นำรูปไปวางไว้ที่โฟลเดอร์ d:\foryou\public\photos\ (เช่น 1.jpg - 6.jpg)
 * 2. กรอก src ด้านล่าง เช่น src: '/photos/1.jpg'
 */
export const PHOTO_SLOTS: PhotoFrameConfig[] = [
  {
    id: 'photo-1',
    side: 'left',
    label: 'รูปที่ 1',
    caption: 'ใส่รูปคู่ตรงนี้นะ',
    src: '',
    tiltDeg: -7,
    offsetX: -12,
    tapeColor: 'rgba(255, 198, 214, 0.72)',
  },
  {
    id: 'photo-2',
    side: 'left',
    label: 'รูปที่ 2',
    caption: 'ความทรงจำดีๆ',
    src: '',
    tiltDeg: 5,
    offsetX: 16,
    tapeColor: 'rgba(255, 229, 178, 0.74)',
  },
  {
    id: 'photo-3',
    side: 'left',
    label: 'รูปที่ 3',
    caption: 'รอยยิ้มที่ชอบ',
    src: '',
    tiltDeg: -4,
    offsetX: -6,
    tapeColor: 'rgba(222, 208, 255, 0.72)',
  },
  {
    id: 'photo-4',
    side: 'right',
    label: 'รูปที่ 4',
    caption: 'วันพิเศษของเรา',
    src: '',
    tiltDeg: 6,
    offsetX: 12,
    tapeColor: 'rgba(255, 229, 178, 0.74)',
  },
  {
    id: 'photo-5',
    side: 'right',
    label: 'รูปที่ 5',
    caption: 'ไปเที่ยวด้วยกัน',
    src: '',
    tiltDeg: -5,
    offsetX: -16,
    tapeColor: 'rgba(255, 198, 214, 0.72)',
  },
  {
    id: 'photo-6',
    side: 'right',
    label: 'รูปที่ 6',
    caption: 'อีกหนึ่งโมเมนต์',
    src: '',
    tiltDeg: 7,
    offsetX: 6,
    tapeColor: 'rgba(196, 232, 255, 0.7)',
  },
];
