import React, { useEffect } from 'react';
import { View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { colors, layout } from '@/theme';

import {
  absoluteFill,
  getOrbContainerStyle,
  getOrbLayerStyle,
  styles,
  webOrbBlurStyle,
} from './AnimatedBackground.styles';

type OrbConfig = {
  color: string;
  size: number;
  top: number;
  left: number;
  driftX: number;
  driftY: number;
  scaleTo: number;
  duration: number;
  baseOpacity: number;
};

type AmbientOrbProps = {
  config: OrbConfig;
};

function AmbientOrb({ config }: AmbientOrbProps) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(config.baseOpacity);

  useEffect(() => {
    const easing = Easing.inOut(Easing.sin);

    translateX.value = withRepeat(
      withTiming(config.driftX, { duration: config.duration, easing }),
      -1,
      true,
    );
    translateY.value = withRepeat(
      withTiming(config.driftY, { duration: Math.round(config.duration * 1.18), easing }),
      -1,
      true,
    );
    scale.value = withRepeat(
      withTiming(config.scaleTo, { duration: Math.round(config.duration * 0.92), easing }),
      -1,
      true,
    );
    opacity.value = withRepeat(
      withTiming(Math.min(1, config.baseOpacity + 0.12), {
        duration: Math.round(config.duration * 1.05),
        easing,
      }),
      -1,
      true,
    );

    return () => {
      cancelAnimation(translateX);
      cancelAnimation(translateY);
      cancelAnimation(scale);
      cancelAnimation(opacity);
    };
  }, [
    config.baseOpacity,
    config.driftX,
    config.driftY,
    config.duration,
    config.scaleTo,
    opacity,
    scale,
    translateX,
    translateY,
  ]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  const { size, color, top, left } = config;
  const midSize = size * 0.74;
  const coreSize = size * 0.48;

  return (
    <Animated.View
      style={[
        styles.orbContainer,
        getOrbContainerStyle(size, top, left),
        webOrbBlurStyle,
        animatedStyle,
      ]}
    >
      {/* Outer soft halo */}
      <View style={[styles.orbLayer, getOrbLayerStyle(size, color, 0.45)]} />
      {/* Middle glow */}
      <View style={[styles.orbLayer, getOrbLayerStyle(midSize, color, 0.65)]} />
      {/* Inner core */}
      <View style={[styles.orbLayer, getOrbLayerStyle(coreSize, color, 0.9)]} />
    </Animated.View>
  );
}

export function AnimatedBackground() {
  const { width, height } = useWindowDimensions();
  const baseUnit = Math.min(width, layout.orbMaxBaseWidth);

  const skySize = Math.round(baseUnit * 0.88);
  const mintSize = Math.round(baseUnit * 0.8);
  const lavenderSize = Math.round(baseUnit * 0.92);

  const orbs: OrbConfig[] = [
    {
      color: colors.orbSkyBlue,
      size: skySize,
      top: -skySize * 0.24,
      left: width * 0.5 - skySize * 0.72,
      driftX: 28,
      driftY: 22,
      scaleTo: 1.09,
      duration: 7200,
      baseOpacity: 0.82,
    },
    {
      color: colors.orbMint,
      size: mintSize,
      top: height * 0.26,
      left: width * 0.5 + baseUnit * 0.04,
      driftX: -24,
      driftY: 28,
      scaleTo: 1.11,
      duration: 8400,
      baseOpacity: 0.78,
    },
    {
      color: colors.orbLavender,
      size: lavenderSize,
      top: height * 0.62,
      left: width * 0.5 - lavenderSize * 0.65,
      driftX: 22,
      driftY: -26,
      scaleTo: 1.08,
      duration: 9200,
      baseOpacity: 0.82,
    },
  ];

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[absoluteFill, styles.root]}
    >
      {orbs.map((orb, index) => (
        <AmbientOrb key={index} config={orb} />
      ))}
    </View>
  );
}
