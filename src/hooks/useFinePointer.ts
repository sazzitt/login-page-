import { useEffect, useState } from 'react';

const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';

/**
 * Returns true only on devices with a fine hover-capable pointer (mouse/trackpad),
 * allowing expensive cursor-following effects to be disabled on touch devices.
 */
export function useFinePointer(): boolean {
  const [isFinePointer, setIsFinePointer] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia(FINE_POINTER_QUERY).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const mediaQuery = window.matchMedia(FINE_POINTER_QUERY);
    const handleChange = (event: MediaQueryListEvent): void => {
      setIsFinePointer(event.matches);
    };

    setIsFinePointer(mediaQuery.matches);
    mediaQuery.addEventListener('change', handleChange);

    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  return isFinePointer;
}
