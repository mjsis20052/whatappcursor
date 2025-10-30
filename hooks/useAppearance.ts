// hooks/useAppearance.ts
import { useState, useEffect, useCallback, useMemo } from 'react';
import { getAppearanceConfig, setAppearanceConfig } from '../utils/localStorageUtils';
import { ColorTheme, BorderStyle, AppAppearanceConfig } from '../types';
import { DEFAULT_APPEARANCE_CONFIG } from '../constants';

export const useAppearance = () => {
  const [appearance, setAppearance] = useState<AppAppearanceConfig>(getAppearanceConfig);

  // Determinar si el tema actual es "oscuro" para compatibilidad con dark/light utilities
  const isDark = useMemo(() => {
    return appearance.colorTheme === ColorTheme.OSCURO ||
           appearance.colorTheme === ColorTheme.FANTASMA ||
           appearance.colorTheme === ColorTheme.REBELDE;
  }, [appearance.colorTheme]); // Recalcular solo cuando cambia el tema de color

  useEffect(() => {
    const root = document.documentElement;

    console.log(`[useAppearance] Applying theme: ${appearance.colorTheme}, border style: ${appearance.borderStyle}`);

    // Eliminar clases de tema y borde anteriores
    // Es importante eliminar TODAS las posibles clases de tema antes de añadir la nueva.
    Object.values(ColorTheme).forEach(theme => {
      root.classList.remove(`color-theme-${theme}`);
    });
    // Similar para los estilos de borde
    Object.values(BorderStyle).forEach(style => {
      root.classList.remove(`border-style-${style}`);
    });

    // Aplicar nuevas clases de tema y borde
    root.classList.add(`color-theme-${appearance.colorTheme}`);
    root.classList.add(`border-style-${appearance.borderStyle}`);
    
    // Sincronizar la clase 'dark' en el <html> con el valor calculado de `isDark`
    // Esto asegura que las utilidades `dark:` de Tailwind CSS funcionen correctamente
    if (isDark) {
      if (!root.classList.contains('dark')) {
        root.classList.add('dark');
        console.log('[useAppearance] Added dark class.');
      }
    } else {
      if (root.classList.contains('dark')) {
        root.classList.remove('dark');
        console.log('[useAppearance] Removed dark class.');
      }
    }
    
    console.log('[useAppearance] Current root classList:', root.classList.value);

    // Guardar la configuración en localStorage
    setAppearanceConfig(appearance);
  }, [appearance, isDark]); // Dependencias: `appearance` para cambios en el estado, `isDark` para sincronizar la clase 'dark'

  const setColorTheme = useCallback((theme: ColorTheme) => {
    setAppearance(prev => ({ ...prev, colorTheme: theme }));
  }, []);

  const setBorderStyle = useCallback((style: BorderStyle) => {
    setAppearance(prev => ({ ...prev, borderStyle: style }));
  }, []);

  return {
    colorTheme: appearance.colorTheme,
    borderStyle: appearance.borderStyle,
    setColorTheme,
    setBorderStyle,
    isDark, // Exportar `isDark` para que los componentes puedan reaccionar a él si es necesario
  };
};