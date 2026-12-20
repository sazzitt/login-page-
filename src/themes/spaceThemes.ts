export type SpaceThemeId = 'solar' | 'nebula' | 'ion';

export interface SpaceThemeConfig {
  id: SpaceThemeId;
  label: string;
  swatch: string;
  accentHex: string;
  secondaryHex: string;
  accentRgb: string;
  glowSoft: string;
  glowStrong: string;
  videoFilter: string;
  auraTop: string;
  auraBottom: string;
  panelBorderIdle: string;
  panelBorderActive: string;
  panelSpotlight: string;
  buttonGradient: string;
  buttonShadow: string;
  buttonShadowHover: string;
  badgeClass: string;
  textAccentClass: string;
  starTint: string;
}

export const SPACE_THEMES: Record<SpaceThemeId, SpaceThemeConfig> = {
  solar: {
    id: 'solar',
    label: 'Horizon',
    swatch: '#fb923c',
    accentHex: '#fb923c',
    secondaryHex: '#f59e0b',
    accentRgb: '251 146 60',
    glowSoft: 'rgba(251, 146, 60, 0.24)',
    glowStrong: 'rgba(249, 115, 22, 0.5)',
    videoFilter: 'contrast(1.12) saturate(1.18) brightness(0.95)',
    auraTop:
      'radial-gradient(circle at center, rgba(251, 146, 60, 0.28) 0%, rgba(234, 88, 12, 0.08) 50%, transparent 74%)',
    auraBottom:
      'radial-gradient(circle at center, rgba(190, 18, 60, 0.22) 0%, rgba(124, 45, 18, 0.05) 55%, transparent 75%)',
    panelBorderIdle:
      'linear-gradient(135deg, rgba(251, 146, 60, 0.42) 0%, rgba(255, 255, 255, 0.14) 40%, rgba(251, 191, 36, 0.2) 100%)',
    panelBorderActive:
      'linear-gradient(135deg, rgba(253, 186, 116, 0.72) 0%, rgba(255, 255, 255, 0.24) 48%, rgba(249, 115, 22, 0.58) 100%)',
    panelSpotlight:
      'radial-gradient(300px circle at var(--panel-spot-x, 50%) var(--panel-spot-y, 20%), rgba(251, 146, 60, 0.13), rgba(244, 63, 94, 0.05) 45%, transparent 75%)',
    buttonGradient:
      'linear-gradient(110deg, rgba(234, 88, 12, 0.88) 0%, rgba(245, 158, 11, 0.86) 52%, rgba(217, 70, 239, 0.62) 100%)',
    buttonShadow:
      '0 14px 36px -12px rgba(249, 115, 22, 0.55), inset 0 1px 0 0 rgba(255, 255, 255, 0.34)',
    buttonShadowHover:
      '0 18px 46px -10px rgba(251, 146, 60, 0.72), inset 0 1px 0 0 rgba(255, 255, 255, 0.48)',
    badgeClass: 'border-orange-400/25 bg-orange-400/[0.08] text-orange-200',
    textAccentClass: 'text-orange-300',
    starTint: '#ffe8cc',
  },
  nebula: {
    id: 'nebula',
    label: 'Nebula',
    swatch: '#a855f7',
    accentHex: '#c084fc',
    secondaryHex: '#f472b6',
    accentRgb: '192 132 252',
    glowSoft: 'rgba(168, 85, 247, 0.28)',
    glowStrong: 'rgba(192, 132, 252, 0.52)',
    videoFilter: 'hue-rotate(255deg) contrast(1.16) saturate(1.35) brightness(0.95)',
    auraTop:
      'radial-gradient(circle at center, rgba(168, 85, 247, 0.3) 0%, rgba(126, 34, 206, 0.08) 50%, transparent 74%)',
    auraBottom:
      'radial-gradient(circle at center, rgba(236, 72, 153, 0.2) 0%, rgba(79, 70, 229, 0.06) 55%, transparent 75%)',
    panelBorderIdle:
      'linear-gradient(135deg, rgba(192, 132, 252, 0.4) 0%, rgba(255, 255, 255, 0.14) 42%, rgba(244, 114, 182, 0.22) 100%)',
    panelBorderActive:
      'linear-gradient(135deg, rgba(216, 180, 254, 0.72) 0%, rgba(255, 255, 255, 0.24) 48%, rgba(232, 121, 249, 0.58) 100%)',
    panelSpotlight:
      'radial-gradient(300px circle at var(--panel-spot-x, 50%) var(--panel-spot-y, 20%), rgba(192, 132, 252, 0.14), rgba(244, 114, 182, 0.06) 45%, transparent 75%)',
    buttonGradient:
      'linear-gradient(110deg, rgba(147, 51, 234, 0.9) 0%, rgba(192, 132, 252, 0.85) 52%, rgba(236, 72, 153, 0.75) 100%)',
    buttonShadow:
      '0 14px 36px -12px rgba(168, 85, 247, 0.58), inset 0 1px 0 0 rgba(255, 255, 255, 0.34)',
    buttonShadowHover:
      '0 18px 46px -10px rgba(192, 132, 252, 0.74), inset 0 1px 0 0 rgba(255, 255, 255, 0.48)',
    badgeClass: 'border-purple-400/25 bg-purple-400/[0.08] text-purple-200',
    textAccentClass: 'text-purple-300',
    starTint: '#f3e8ff',
  },
  ion: {
    id: 'ion',
    label: 'Ion',
    swatch: '#22d3ee',
    accentHex: '#22d3ee',
    secondaryHex: '#3b82f6',
    accentRgb: '34 211 238',
    glowSoft: 'rgba(34, 211, 238, 0.24)',
    glowStrong: 'rgba(56, 189, 248, 0.52)',
    videoFilter: 'hue-rotate(175deg) contrast(1.18) saturate(1.28) brightness(0.96)',
    auraTop:
      'radial-gradient(circle at center, rgba(34, 211, 238, 0.26) 0%, rgba(14, 165, 233, 0.08) 50%, transparent 74%)',
    auraBottom:
      'radial-gradient(circle at center, rgba(59, 130, 246, 0.22) 0%, rgba(30, 64, 175, 0.06) 55%, transparent 75%)',
    panelBorderIdle:
      'linear-gradient(135deg, rgba(34, 211, 238, 0.4) 0%, rgba(255, 255, 255, 0.14) 42%, rgba(96, 165, 250, 0.25) 100%)',
    panelBorderActive:
      'linear-gradient(135deg, rgba(103, 232, 249, 0.72) 0%, rgba(255, 255, 255, 0.24) 48%, rgba(59, 130, 246, 0.6) 100%)',
    panelSpotlight:
      'radial-gradient(300px circle at var(--panel-spot-x, 50%) var(--panel-spot-y, 20%), rgba(34, 211, 238, 0.14), rgba(59, 130, 246, 0.06) 45%, transparent 75%)',
    buttonGradient:
      'linear-gradient(110deg, rgba(8, 145, 178, 0.9) 0%, rgba(34, 211, 238, 0.84) 52%, rgba(99, 102, 241, 0.8) 100%)',
    buttonShadow:
      '0 14px 36px -12px rgba(34, 211, 238, 0.55), inset 0 1px 0 0 rgba(255, 255, 255, 0.34)',
    buttonShadowHover:
      '0 18px 46px -10px rgba(56, 189, 248, 0.72), inset 0 1px 0 0 rgba(255, 255, 255, 0.48)',
    badgeClass: 'border-cyan-400/25 bg-cyan-400/[0.08] text-cyan-200',
    textAccentClass: 'text-cyan-300',
    starTint: '#e0f2fe',
  },
};

export const SPACE_THEME_LIST: SpaceThemeConfig[] = [
  SPACE_THEMES.solar,
  SPACE_THEMES.nebula,
  SPACE_THEMES.ion,
];
