// components/AppearanceSettings.tsx
import React from 'react';
import { ColorTheme, BorderStyle } from '../types';
import { useAppearance } from '../hooks/useAppearance';
import { Feather, Layers, Droplet, Star, Ghost, Sparkles, Diamond, Square } from 'lucide-react'; // Importar iconos adicionales para los temas

interface AppearanceSettingsProps {
  // onClose?: () => void; // Eliminado: Ya no se usa para cerrar el panel internamente.
}

interface ThemeOption {
  value: ColorTheme;
  label: string;
  // icon?: LucideIcon; // Eliminado: Los iconos no se utilizarán por ahora.
  colors: string[]; // Representación visual de colores
}

interface BorderOption {
  value: BorderStyle;
  label: string;
  description: string;
}

const colorThemes: ThemeOption[] = [
  { value: ColorTheme.DEFAULT, label: 'Claro', colors: ['#ECE5DD', '#FFFFFF', '#DCF8C6'] },
  { value: ColorTheme.OSCURO, label: 'Oscuro', colors: ['#0f1416', '#2A3942', '#005C4B'] },
  { value: ColorTheme.CELESTIAL, label: 'Celestial', colors: ['#E6E6FA', '#E0FFFF', '#FFDAB9'] },
  { value: ColorTheme.ENSONACION, label: 'Ensoñación', colors: ['#FFF0F5', '#FFF5EE', '#FFC0CB'] },
  { value: ColorTheme.ENFOQUE, label: 'Enfoque', colors: ['#E0FFFF', '#ADD8E6', '#98FB98'] },
  { value: ColorTheme.FANTASMA, label: 'Fantasma', colors: ['#1A1A2E', '#2A2A3E', '#FF69B4'] },
  { value: ColorTheme.REBELDE, label: 'Rebelde', colors: ['#000000', '#3A3A3A', '#DC143C'] },
];

const borderStyles: BorderOption[] = [
  { value: BorderStyle.SENCILLO, label: 'Sencillo', description: 'Borde fino, limpio y minimalista.' },
  { value: BorderStyle.REFINADO, label: 'Refinado', description: 'Borde grueso con sombra interior para dar profundidad.' },
  { value: BorderStyle.GRADIENTE, label: 'Gradiente', description: 'Un borde dinámico y moderno con el color de acento.' },
  { value: BorderStyle.NEON, label: 'Neón', description: 'Un resplandor llamativo.' },
  { value: BorderStyle.ACENTUADO, label: 'Acentuado', description: 'Borde superior grueso para un toque distintivo.' },
  { value: BorderStyle.DOBLE, label: 'Doble', description: 'Un borde doble para un efecto de profundidad.' },
];

const AppearanceSettings: React.FC<AppearanceSettingsProps> = () => {
  const { colorTheme, borderStyle, setColorTheme, setBorderStyle, isDark } = useAppearance();

  return (
    <div className="p-4 bg-bg-panel text-text-primary h-full w-full">
      <h3 className="text-xl font-bold mb-2">Modelos de Apariencia</h3>
      <p className="text-sm text-text-secondary mb-6">Personaliza la apariencia de la aplicación.</p>

      {/* Temas de Color */}
      <div className="mb-8">
        <h4 className="text-lg font-semibold mb-4 flex items-center">
          Temas de Color
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {colorThemes.map((themeOption) => (
            <label
              key={themeOption.value}
              className={`flex items-center p-3 rounded-md cursor-pointer transition-colors border
                ${colorTheme === themeOption.value ? 'border-color-primary bg-bg-list-item-hover' : 'border-border-color bg-bg-input hover:bg-bg-list-item-hover'}
              `}
            >
              <input
                type="radio"
                name="colorTheme"
                value={themeOption.value}
                checked={colorTheme === themeOption.value}
                onChange={() => setColorTheme(themeOption.value)}
                className="sr-only" // Ocultar el radio button nativo
              />
              <div
                className={`w-5 h-5 rounded-full border-2 mr-3 flex items-center justify-center transition-all duration-200
                  ${colorTheme === themeOption.value ? 'border-color-primary bg-color-primary' : 'border-border-color bg-transparent'}
                `}
              >
                {colorTheme === themeOption.value && (
                  <span className="w-2 h-2 rounded-full bg-white block"></span>
                )}
              </div>
              <div>
                <span className="font-medium text-text-primary block">{themeOption.label}</span>
                <div className="flex mt-1">
                  {themeOption.colors.map((color, idx) => (
                    <span
                      key={idx}
                      className="w-4 h-4 rounded-full mr-1"
                      style={{ backgroundColor: color, border: `1px solid ${isDark ? '#4A4A4A' : '#E0E0E0'}` }}
                      title={color}
                    ></span>
                  ))}
                </div>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Estilos de Borde */}
      <div>
        <h4 className="text-lg font-semibold mb-4 flex items-center">
          Estilos de Borde
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {borderStyles.map((borderOption) => (
            <label
              key={borderOption.value}
              className={`flex items-start p-3 rounded-md cursor-pointer transition-colors border
                ${borderStyle === borderOption.value ? 'border-color-primary bg-bg-list-item-hover' : 'border-border-color bg-bg-input hover:bg-bg-list-item-hover'}
              `}
            >
              <input
                type="radio"
                name="borderStyle"
                value={borderOption.value}
                checked={borderStyle === borderOption.value}
                onChange={() => setBorderStyle(borderOption.value)}
                className="sr-only" // Ocultar el radio button nativo
              />
              <div
                className={`w-5 h-5 rounded-full border-2 mr-3 flex-shrink-0 flex items-center justify-center transition-all duration-200 mt-0.5
                  ${borderStyle === borderOption.value ? 'border-color-primary bg-color-primary' : 'border-border-color bg-transparent'}
                `}
              >
                {borderStyle === borderOption.value && (
                  <span className="w-2 h-2 rounded-full bg-white block"></span>
                )}
              </div>
              <div>
                <span className="font-medium text-text-primary block">{borderOption.label}</span>
                <p className="text-sm text-text-secondary mt-1">{borderOption.description}</p>
              </div>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AppearanceSettings;