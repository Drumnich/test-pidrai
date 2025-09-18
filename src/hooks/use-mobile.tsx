import * as React from "react"

const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  const initial = typeof window !== 'undefined'
    ? window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`).matches
    : false;
  const [isMobile, setIsMobile] = React.useState<boolean>(initial);

  React.useEffect(() => {
    const query = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`;
    const mql = window.matchMedia(query);
    const onChange = (e: any) => setIsMobile(e.matches);

    // Sync immediately
    setIsMobile(mql.matches);

    // Modern and legacy listeners
    mql.addEventListener?.('change', onChange);
    // @ts-ignore - Safari legacy API
    mql.addListener?.(onChange);

    const onResize = () => setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    window.addEventListener('resize', onResize);

    return () => {
      mql.removeEventListener?.('change', onChange);
      // @ts-ignore - Safari legacy API
      mql.removeListener?.(onChange);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return isMobile;
}

// Enhanced mobile utilities
export function useResponsiveValue<T>(mobile: T, desktop: T): T {
  const isMobile = useIsMobile()
  return isMobile ? mobile : desktop
}

export function useTouchDevice() {
  const [isTouch, setIsTouch] = React.useState(false)
  
  React.useEffect(() => {
    setIsTouch('ontouchstart' in window || navigator.maxTouchPoints > 0)
  }, [])
  
  return isTouch
}
