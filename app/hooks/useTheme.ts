import { useTheme } from "ahooks";
import { useEffect, useRef } from "react";

export const useThemeNextUI = () => {
  const { theme, setThemeMode } = useTheme({
    localStorageKey: "THEME_MODE",
  });

  const brforeTheme = useRef(theme);

  useEffect(() => {
    // 给 html 标签添加 class
    document.documentElement.classList.remove(brforeTheme.current);
    document.documentElement.classList.add(theme);
    brforeTheme.current = theme;
  }, [theme]);

  return { theme, setThemeMode };
};
