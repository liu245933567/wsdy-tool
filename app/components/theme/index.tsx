import { createContext, useContext, useEffect, useRef } from 'react';
import { useTheme } from 'ahooks';

const HeroThemeContext = createContext<ReturnType<typeof useTheme>>({
  theme: 'dark',
  themeMode: 'dark',
  setThemeMode: () => {
    console.log('setThemeMode');
  },
});

export const HeroThemeProvider = (props: { children: React.ReactNode }) => {
  const themeHook = useTheme({
    localStorageKey: 'THEME_MODE',
  });

  const brforeTheme = useRef(themeHook.theme);

  useEffect(() => {
    document.documentElement.classList.remove(brforeTheme.current);
    document.documentElement.classList.add(themeHook.theme);
    brforeTheme.current = themeHook.theme;
  }, [themeHook.theme]);

  return (
    <HeroThemeContext.Provider value={themeHook}>
      {props.children}
    </HeroThemeContext.Provider>
  );
};

export const useHeroTheme = () => {
  return useContext(HeroThemeContext);
};
