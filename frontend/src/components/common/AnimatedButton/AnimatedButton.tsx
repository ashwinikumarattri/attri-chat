import React, { useEffect } from 'react';
import {
  Pressable,
  type StyleProp,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { colors } from '@/theme';

import {
  absoluteFill,
  getSpinnerStyle,
  styles,
  webCursorStyle,
  webDisabledCursorStyle,
} from './AnimatedButton.styles';

export type AnimatedButtonVariant = 'primary' | 'secondary';

export type AnimatedButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: AnimatedButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
  testID?: string;
};

type AnimatedSpinnerProps = {
  color: string;
  size?: number;
};

function AnimatedSpinner({ color, size = 20 }: AnimatedSpinnerProps) {
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, {
        duration: 850,
        easing: Easing.linear,
      }),
      -1,
      false,
    );

    return () => {
      cancelAnimation(rotation);
    };
  }, [rotation]);

  const spinnerStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <Animated.View style={[getSpinnerStyle(size, color), spinnerStyle]} />
  );
}

export function AnimatedButton({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  style,
  textStyle,
  accessibilityLabel,
  testID,
}: AnimatedButtonProps) {
  const isBlocked = disabled || loading;
  const isPrimary = variant === 'primary';

  const scale = useSharedValue(1);
  const pressed = useSharedValue(0);
  const loadingProgress = useSharedValue(loading ? 1 : 0);

  useEffect(() => {
    loadingProgress.value = withTiming(loading ? 1 : 0, {
      duration: 220,
      easing: Easing.out(Easing.cubic),
    });
  }, [loading, loadingProgress]);

  const handlePressIn = () => {
    if (isBlocked) return;
    scale.value = withSpring(0.96, {
      damping: 16,
      stiffness: 340,
      mass: 0.75,
    });
    pressed.value = withTiming(1, { duration: 110 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, {
      damping: 11,
      stiffness: 260,
      mass: 0.75,
    });
    pressed.value = withTiming(0, { duration: 160 });
  };

  const containerAnimatedStyle = useAnimatedStyle(() => {
    const backgroundColor = isPrimary
      ? interpolateColor(pressed.value, [0, 1], [colors.accent, colors.accentPressed])
      : interpolateColor(
          pressed.value,
          [0, 1],
          [colors.secondaryButtonBg, colors.secondaryButtonPressedBg],
        );

    return {
      backgroundColor,
      transform: [{ scale: scale.value }],
      opacity: disabled && !loading ? 0.55 : 1,
    };
  });

  const labelContentStyle = useAnimatedStyle(() => ({
    opacity: interpolate(loadingProgress.value, [0, 1], [1, 0]),
    transform: [
      { scale: interpolate(loadingProgress.value, [0, 1], [1, 0.92]) },
    ],
  }));

  const spinnerContainerStyle = useAnimatedStyle(() => ({
    opacity: loadingProgress.value,
    transform: [
      { scale: interpolate(loadingProgress.value, [0, 1], [0.72, 1]) },
    ],
  }));

  const contentColor = isPrimary ? colors.surfaceWhite : colors.textPrimary;

  return (
    <Pressable
      onPress={isBlocked ? undefined : onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={isBlocked}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isBlocked, busy: loading }}
      testID={testID}
      style={[isBlocked ? webDisabledCursorStyle : webCursorStyle, style]}
    >
      <Animated.View
        style={[
          styles.buttonBase,
          isPrimary ? styles.primaryBase : styles.secondaryBase,
          containerAnimatedStyle,
        ]}
      >
        <Animated.View style={[styles.contentRow, labelContentStyle]}>
          {leftIcon ? <View style={styles.iconLeft}>{leftIcon}</View> : null}
          <Text
            numberOfLines={1}
            style={[
              styles.label,
              isPrimary ? styles.primaryLabel : styles.secondaryLabel,
              textStyle,
            ]}
          >
            {label}
          </Text>
          {rightIcon ? <View style={styles.iconRight}>{rightIcon}</View> : null}
        </Animated.View>

        <Animated.View
          pointerEvents="none"
          style={[absoluteFill, styles.spinnerOverlay, spinnerContainerStyle]}
        >
          <AnimatedSpinner color={contentColor} size={20} />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}
