import { useColorScheme } from 'react-native';
import { MD3LightTheme, MD3DarkTheme, adaptNavigationTheme } from 'react-native-paper';
import { DefaultTheme as NavigationDefaultTheme, DarkTheme as NavigationDarkTheme } from '@react-navigation/native';
import { argbFromHex, hexFromArgb, themeFromSourceColor, type Scheme } from '@material/material-color-utilities';

// thnk-log brand green ("Pure Signal") — a darkened, hue-shifted take on the old
// ThinkingMemo app's neon green (#00ff41), chosen to stay clear of the teal-leaning
// green used by LINE/WhatsApp/Spotify (~140-145° hue) by sitting at a pure 120° hue.
const SEED_COLOR = '#06E006';

const materialTheme = themeFromSourceColor(argbFromHex(SEED_COLOR));

function schemeToPaperColors(scheme: Scheme): Record<string, string> {
  const hexColors: Record<string, string> = {};
  for (const [key, argb] of Object.entries(scheme.toJSON())) {
    hexColors[key] = hexFromArgb(argb);
  }
  return hexColors;
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mix(baseHex: string, tintHex: string, ratio: number): string {
  const [r1, g1, b1] = hexToRgb(baseHex);
  const [r2, g2, b2] = hexToRgb(tintHex);
  const r = Math.round(r1 * (1 - ratio) + r2 * ratio);
  const g = Math.round(g1 * (1 - ratio) + g2 * ratio);
  const b = Math.round(b1 * (1 - ratio) + b2 * ratio);
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

// Replicates react-native-paper's MD3 elevation tints (surface mixed with the
// primary tonal color at 5/8/11/12/14%), which are otherwise hardcoded against
// Paper's default purple and don't follow a custom `colors.primary` override.
function elevationLevels(surfaceHex: string, primaryTintHex: string) {
  return {
    level0: 'transparent',
    level1: mix(surfaceHex, primaryTintHex, 0.05),
    level2: mix(surfaceHex, primaryTintHex, 0.08),
    level3: mix(surfaceHex, primaryTintHex, 0.11),
    level4: mix(surfaceHex, primaryTintHex, 0.12),
    level5: mix(surfaceHex, primaryTintHex, 0.14),
  };
}

const primaryTone40 = hexFromArgb(materialTheme.palettes.primary.tone(40));
const primaryTone80 = hexFromArgb(materialTheme.palettes.primary.tone(80));

const lightColors = { ...MD3LightTheme.colors, ...schemeToPaperColors(materialTheme.schemes.light) };
const darkColors = { ...MD3DarkTheme.colors, ...schemeToPaperColors(materialTheme.schemes.dark) };
lightColors.elevation = elevationLevels(lightColors.surface, primaryTone40);
darkColors.elevation = elevationLevels(darkColors.surface, primaryTone80);

const paperLightTheme = { ...MD3LightTheme, colors: lightColors };
const paperDarkTheme = { ...MD3DarkTheme, colors: darkColors };

// Pass our generated Paper themes in explicitly — without materialLight/materialDark,
// adaptNavigationTheme derives the header/tab-bar ("card") color from Paper's stock
// purple MD3LightTheme.colors.elevation.level2, not our green one.
const { LightTheme: navigationLightTheme, DarkTheme: navigationDarkTheme } = adaptNavigationTheme({
  reactNavigationLight: NavigationDefaultTheme,
  reactNavigationDark: NavigationDarkTheme,
  materialLight: paperLightTheme,
  materialDark: paperDarkTheme,
});

export function useAppTheme() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return {
    paperTheme: isDark ? paperDarkTheme : paperLightTheme,
    navigationTheme: isDark ? navigationDarkTheme : navigationLightTheme,
    isDark,
  };
}
