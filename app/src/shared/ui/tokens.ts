export const T = {
  cream:   '#FFF4E0',
  cream2:  '#FBE7C4',
  butter:  '#FFD884',
  orange:  '#F39B3A',
  orangeD: '#E07A2B',
  ink:     '#2B2230',
  ink2:    '#5C4D5E',
  sky:     '#BFE0FB',
  sky2:    '#7CB7E8',
  blue:    '#3F8FD6',
  blueD:   '#2A6DA8',
  navy:    '#3B3666',
  navyD:   '#241F4C',
  purple:  '#8E78D6',
  green:   '#3FBE7A',
  greenD:  '#2C9F61',
  red:     '#EE5C66',
  redD:    '#C04450',
  gold:    '#F5C341',
  white:   '#FFFFFF',
} as const;

export const FONT = `'Nunito', system-ui, sans-serif`;
export const SHADOW_BIG = '0 18px 40px rgba(75,40,20,0.18), 0 4px 10px rgba(75,40,20,0.08)';

export function clampN(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}
