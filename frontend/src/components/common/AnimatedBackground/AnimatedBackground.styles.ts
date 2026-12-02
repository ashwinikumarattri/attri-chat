import { Platform, StyleSheet, type ViewStyle } from 'react-native';

import { colors } from '@/theme';

export const absoluteFill = StyleSheet.absoluteFill;

export const webOrbBlurStyle: ViewStyle | undefined =
  Platform.OS === 'web'
    ? ({ filter: 'blur(42px)' } as unknown as ViewStyle)
    : undefined;

export function getOrbContainerStyle(
  size: number,
  top: number,
  left: number,
): ViewStyle {
  return {
    width: size,
    height: size,
    borderRadius: size / 2,
    top,
    left,
  };
}

export function getOrbLayerStyle(
  diameter: number,
  color: string,
  opacity: number,
): ViewStyle {
  return {
    width: diameter,
    height: diameter,
    borderRadius: diameter / 2,
    backgroundColor: color,
    opacity,
  };
}

export const styles = StyleSheet.create({
  root: {
    backgroundColor: colors.canvas,
    overflow: 'hidden',
  },
  orbContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbLayer: {
    position: 'absolute',
  },
});
