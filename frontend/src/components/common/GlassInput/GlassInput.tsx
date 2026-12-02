import { SymbolView } from 'expo-symbols';
import React, { useEffect, useState, type ComponentRef, type Ref } from 'react';
import {
  Pressable,
  type StyleProp,
  Text,
  TextInput,
  type TextInputProps,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  FadeInUp,
  FadeOut,
  cancelAnimation,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { colors } from '@/theme';

import {
  styles,
  webInputOutlineReset,
  webToggleCursorStyle,
} from './GlassInput.styles';

export type GlassInputIconState = {
  focused: boolean;
  hasError: boolean;
  color: string;
};

export type GlassInputProps = Omit<TextInputProps, 'style' | 'ref'> & {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: TextInputProps['keyboardType'];
  error?: string;
  errorKey?: number;
  leftIcon?: React.ReactNode | ((state: GlassInputIconState) => React.ReactNode);
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  ref?: Ref<ComponentRef<typeof TextInput>>;
};

export function GlassInput({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  keyboardType = 'default',
  error,
  errorKey = 0,
  leftIcon,
  containerStyle,
  inputStyle,
  onFocus,
  onBlur,
  editable = true,
  ref,
  ...restProps
}: GlassInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const hasError = Boolean(error && error.trim().length > 0);

  const focusProgress = useSharedValue(0);
  const errorProgress = useSharedValue(hasError ? 1 : 0);
  const shakeX = useSharedValue(0);
  const eyeScale = useSharedValue(1);

  useEffect(() => {
    focusProgress.value = withTiming(isFocused ? 1 : 0, {
      duration: 180,
      easing: Easing.out(Easing.cubic),
    });
  }, [focusProgress, isFocused]);

  useEffect(() => {
    errorProgress.value = withTiming(hasError ? 1 : 0, {
      duration: 180,
      easing: Easing.out(Easing.cubic),
    });
  }, [errorProgress, hasError]);

  useEffect(() => {
    if (!hasError) {
      shakeX.value = 0;
      return;
    }

    shakeX.value = withSequence(
      withTiming(-7, { duration: 50, easing: Easing.out(Easing.quad) }),
      withTiming(7, { duration: 55, easing: Easing.inOut(Easing.quad) }),
      withTiming(-5, { duration: 50, easing: Easing.inOut(Easing.quad) }),
      withTiming(5, { duration: 50, easing: Easing.inOut(Easing.quad) }),
      withTiming(-2, { duration: 45, easing: Easing.inOut(Easing.quad) }),
      withTiming(0, { duration: 45, easing: Easing.out(Easing.quad) }),
    );

    return () => {
      cancelAnimation(shakeX);
    };
  }, [error, errorKey, hasError, shakeX]);

  const shakeAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  const glowAnimatedStyle = useAnimatedStyle(() => {
    const glowOpacity = Math.max(focusProgress.value, errorProgress.value);
    const glowColor =
      errorProgress.value > 0.5 ? colors.errorGlow : colors.accentGlow;

    return {
      opacity: glowOpacity,
      borderColor: glowColor,
    };
  });

  const fieldAnimatedStyle = useAnimatedStyle(() => {
    const focusBorder = interpolateColor(
      focusProgress.value,
      [0, 1],
      [colors.inputBorder, colors.accent],
    );
    const borderColor = interpolateColor(
      errorProgress.value,
      [0, 1],
      [focusBorder, colors.error],
    );
    const backgroundColor = interpolateColor(
      focusProgress.value,
      [0, 1],
      [colors.inputBg, colors.inputBgFocused],
    );

    return {
      borderColor,
      backgroundColor,
    };
  });

  const eyeAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: eyeScale.value }],
  }));

  const handleFocus: NonNullable<TextInputProps['onFocus']> = (event) => {
    setIsFocused(true);
    onFocus?.(event);
  };

  const handleBlur: NonNullable<TextInputProps['onBlur']> = (event) => {
    setIsFocused(false);
    onBlur?.(event);
  };

  const handleTogglePassword = () => {
    setIsPasswordVisible((prev) => !prev);
    eyeScale.value = withSequence(
      withSpring(0.84, { damping: 14, stiffness: 360 }),
      withSpring(1, { damping: 11, stiffness: 260 }),
    );
  };

  const activeIconColor = hasError
    ? colors.error
    : isFocused
      ? colors.accent
      : colors.textMuted;

  const renderedLeftIcon =
    typeof leftIcon === 'function'
      ? leftIcon({ focused: isFocused, hasError, color: activeIconColor })
      : leftIcon;

  return (
    <View style={[styles.wrapper, containerStyle]}>
      <Text
        style={[
          styles.label,
          isFocused && !hasError && styles.labelFocused,
          hasError && styles.labelError,
        ]}
      >
        {label}
      </Text>

      <Animated.View style={[styles.fieldOuter, shakeAnimatedStyle]}>
        <Animated.View
          pointerEvents="none"
          style={[styles.focusGlowRing, glowAnimatedStyle]}
        />

        <Animated.View
          style={[
            styles.fieldContainer,
            !editable && styles.fieldDisabled,
            fieldAnimatedStyle,
          ]}
        >
          {renderedLeftIcon ? (
            <View style={styles.leftIconSlot}>{renderedLeftIcon}</View>
          ) : null}

          <TextInput
            ref={ref}
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            placeholderTextColor={colors.placeholder}
            secureTextEntry={secureTextEntry && !isPasswordVisible}
            keyboardType={keyboardType}
            onFocus={handleFocus}
            onBlur={handleBlur}
            editable={editable}
            selectionColor={colors.accent}
            style={[styles.input, webInputOutlineReset, inputStyle]}
            {...restProps}
          />

          {secureTextEntry ? (
            <Pressable
              onPress={handleTogglePassword}
              onPressIn={() => {
                eyeScale.value = withSpring(0.86, {
                  damping: 15,
                  stiffness: 350,
                });
              }}
              onPressOut={() => {
                eyeScale.value = withSpring(1, {
                  damping: 12,
                  stiffness: 280,
                });
              }}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={
                isPasswordVisible ? 'Hide password' : 'Show password'
              }
              style={[styles.eyeButton, webToggleCursorStyle]}
            >
              <Animated.View style={eyeAnimatedStyle}>
                <SymbolView
                  name={{
                    ios: isPasswordVisible ? 'eye.slash' : 'eye',
                    android: isPasswordVisible ? 'visibility_off' : 'visibility',
                    web: isPasswordVisible ? 'visibility_off' : 'visibility',
                  }}
                  size={19}
                  tintColor={isFocused ? colors.accent : colors.textMuted}
                  weight="medium"
                />
              </Animated.View>
            </Pressable>
          ) : null}
        </Animated.View>
      </Animated.View>

      {hasError ? (
        <Animated.View
          entering={FadeInUp.duration(180).easing(Easing.out(Easing.cubic))}
          exiting={FadeOut.duration(140)}
          style={styles.errorRow}
        >
          <SymbolView
            name={{
              ios: 'exclamationmark.circle.fill',
              android: 'error',
              web: 'error',
            }}
            size={14}
            tintColor={colors.error}
          />
          <Text style={styles.errorText}>{error}</Text>
        </Animated.View>
      ) : null}
    </View>
  );
}
