import React from 'react';
import {
  Platform,
  type StyleProp,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import {
  GlassView,
  type GlassColorScheme,
  type GlassStyle,
  isLiquidGlassAvailable,
} from 'expo-glass-effect';

import { colors, radii } from '@/theme';

import { styles, webBackdropStyle } from './GlassCard.styles';

export type GlassCardProps = ViewProps & {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  borderRadius?: number;
  glassEffectStyle?: GlassStyle;
  tintColor?: string;
  isInteractive?: boolean;
  colorScheme?: GlassColorScheme;
};

export function GlassCard({
  children,
  style,
  contentStyle,
  borderRadius = radii.card,
  glassEffectStyle = 'regular',
  tintColor = colors.glassIosTint,
  isInteractive = false,
  colorScheme = 'light',
  ...viewProps
}: GlassCardProps) {
  const useLiquidGlass = Platform.OS === 'ios' && isLiquidGlassAvailable();

  return (
    <View
      {...viewProps}
      style={[
        styles.shadowWrapper,
        { borderRadius },
        style,
      ]}
    >
      {useLiquidGlass ? (
        <GlassView
          glassEffectStyle={glassEffectStyle}
          tintColor={tintColor}
          isInteractive={isInteractive}
          colorScheme={colorScheme}
          style={[styles.surface, { borderRadius }, contentStyle]}
        >
          {children}
        </GlassView>
      ) : (
        <View
          style={[
            styles.surface,
            styles.fallbackSurface,
            webBackdropStyle,
            { borderRadius },
            contentStyle,
          ]}
        >
          {children}
        </View>
      )}
    </View>
  );
}
