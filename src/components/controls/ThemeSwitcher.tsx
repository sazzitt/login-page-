import { motion } from 'framer-motion';
import { SPACE_THEME_LIST, type SpaceThemeId } from '../../themes/spaceThemes';
import { MagneticButton } from '../ui/MagneticButton';

export interface ThemeSwitcherProps {
  activeThemeId: SpaceThemeId;
  onChange: (themeId: SpaceThemeId) => void;
}

export function ThemeSwitcher({ activeThemeId, onChange }: ThemeSwitcherProps) {
  return (
    <div
      role="group"
      aria-label="Space atmosphere color grading"
      className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/45 p-1 backdrop-blur-xl"
    >
      {SPACE_THEME_LIST.map((theme) => {
        const isActive = theme.id === activeThemeId;

        return (
          <MagneticButton
            key={theme.id}
            strength={0.22}
            innerStrength={0.14}
            spotlight={false}
            aria-pressed={isActive}
            onClick={() => onChange(theme.id)}
            className={`rounded-full px-3 py-1.5 text-[11px] font-medium tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
              isActive ? 'text-white' : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="aether-theme-pill"
                aria-hidden="true"
                className="absolute inset-0 rounded-full border border-white/20 bg-white/[0.12] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28)]"
                transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full transition-transform duration-300"
                style={{
                  backgroundColor: theme.swatch,
                  boxShadow: isActive ? `0 0 10px ${theme.swatch}` : 'none',
                }}
              />
              <span className="hidden sm:inline">{theme.label}</span>
            </span>
          </MagneticButton>
        );
      })}
    </div>
  );
}
