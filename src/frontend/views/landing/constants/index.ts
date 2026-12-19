export const CARD_CYCLE_INTERVAL_MS = 1800;
export const CARD_CYCLE_START_TICK = 1;

export interface BadgeLook {
  label: string;
  className: string;
}

export const BADGE_LOOKS: BadgeLook[] = [
  { label: 'Chưa học', className: 'bg-muted-soft text-muted' },
  { label: 'Đã đậu', className: 'bg-success-soft text-success' },
  { label: 'Bị rớt', className: 'bg-danger-soft text-danger' },
  { label: 'Đủ ĐK học', className: 'bg-info-soft text-info' },
];

export const BADGE_FAILED_INDEX = 2;
export const BADGE_ELIGIBLE_INDEX = 3;

export interface HeroCardData {
  code: string;
  credits: number;
  name: string;
  shiftPx: number;
  delaySeconds: number;
  isCycling: boolean;
  fixedBadgeIndex: number;
}

export const HERO_CARDS: HeroCardData[] = [
  { code: 'MA001IU', credits: 4, name: 'Calculus 1', shiftPx: 0, delaySeconds: 0, isCycling: true, fixedBadgeIndex: 0 },
  { code: 'EN008IU', credits: 2, name: 'Listening AE1', shiftPx: 32, delaySeconds: 0.8, isCycling: false, fixedBadgeIndex: BADGE_FAILED_INDEX },
  { code: 'MA003IU', credits: 4, name: 'Calculus 2', shiftPx: 12, delaySeconds: 1.6, isCycling: false, fixedBadgeIndex: BADGE_ELIGIBLE_INDEX },
];

export interface HeroDotData {
  left: string;
  top: string;
  sizePx: number;
  lowOpacity: number;
  dx: string;
  dy: string;
  durationSeconds: number;
  delaySeconds: number;
}

export const HERO_DOTS: HeroDotData[] = [
  { left: '6%', top: '18%', sizePx: 14, lowOpacity: 0.9, dx: '40px', dy: '-60px', durationSeconds: 8, delaySeconds: 0 },
  { left: '11%', top: '27%', sizePx: 6, lowOpacity: 0.35, dx: '-30px', dy: '50px', durationSeconds: 6, delaySeconds: 0.6 },
  { left: '44%', top: '9%', sizePx: 10, lowOpacity: 0.35, dx: '70px', dy: '40px', durationSeconds: 11, delaySeconds: 1.5 },
  { left: '58%', top: '16%', sizePx: 22, lowOpacity: 0.95, dx: '-50px', dy: '70px', durationSeconds: 13, delaySeconds: 2.2 },
  { left: '36%', top: '82%', sizePx: 16, lowOpacity: 0.9, dx: '60px', dy: '-50px', durationSeconds: 9, delaySeconds: 3 },
  { left: '52%', top: '66%', sizePx: 8, lowOpacity: 0.35, dx: '-40px', dy: '-70px', durationSeconds: 7, delaySeconds: 0.9 },
  { left: '88%', top: '8%', sizePx: 12, lowOpacity: 0.35, dx: '-80px', dy: '60px', durationSeconds: 10, delaySeconds: 1.2 },
  { left: '93%', top: '72%', sizePx: 18, lowOpacity: 0.95, dx: '-60px', dy: '-80px', durationSeconds: 12, delaySeconds: 2 },
  { left: '96%', top: '80%', sizePx: 6, lowOpacity: 0.35, dx: '-40px', dy: '30px', durationSeconds: 6.5, delaySeconds: 2.8 },
  { left: '24%', top: '92%', sizePx: 28, lowOpacity: 1, dx: '50px', dy: '-40px', durationSeconds: 14, delaySeconds: 0.3 },
];

export const TITLE_WORD_STEP_SECONDS = 0.08;
export const TITLE_FIRST_LINE = ['Biết', 'ngay', 'môn', 'nào'];
export const TITLE_SECOND_LINE = ['bạn', 'được'];
export const TITLE_LAST_WORD = 'đăng ký.';
