import { SymbolView } from 'expo-symbols';
import React, { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  Text,
  TextInput,
  type TextInputKeyPressEvent,
  View,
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

import { styles, webInputOutlineReset } from './OtpInput.styles';

export type OtpInputProps = {
  length?: number;
  value: string;
  onChange: (code: string) => void;
  onComplete?: (code: string) => void;
  error?: string;
  errorKey?: number;
  disabled?: boolean;
  autoFocus?: boolean;
};

type OtpDigitBoxProps = {
  digit: string;
  index: number;
  isFocused: boolean;
  hasError: boolean;
  disabled: boolean;
  autoFocus: boolean;
  inputRef: (node: ComponentRef<typeof TextInput> | null) => void;
  onChangeText: (text: string) => void;
  onKeyPress: (e: TextInputKeyPressEvent) => void;
  onFocus: () => void;
  onBlur: () => void;
};

function OtpDigitBox({
  digit,
  index,
  isFocused,
  hasError,
  disabled,
  autoFocus,
  inputRef,
  onChangeText,
  onKeyPress,
  onFocus,
  onBlur,
}: OtpDigitBoxProps) {
  const focusProgress = useSharedValue(isFocused ? 1 : 0);
  const errorProgress = useSharedValue(hasError ? 1 : 0);
  const scale = useSharedValue(1);

  useEffect(() => {
    focusProgress.value = withTiming(isFocused ? 1 : 0, {
      duration: 160,
      easing: Easing.out(Easing.cubic),
    });
    scale.value = withSpring(isFocused ? 1.03 : 1, {
      damping: 16,
      stiffness: 320,
      mass: 0.75,
    });
  }, [focusProgress, isFocused, scale]);

  useEffect(() => {
    errorProgress.value = withTiming(hasError ? 1 : 0, {
      duration: 160,
      easing: Easing.out(Easing.cubic),
    });
  }, [errorProgress, hasError]);

  const slotAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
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

  const boxAnimatedStyle = useAnimatedStyle(() => {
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

  return (
    <Animated.View style={[styles.boxSlot, slotAnimatedStyle]}>
      <Animated.View
        pointerEvents="none"
        style={[styles.glowRing, glowAnimatedStyle]}
      />
      <Animated.View
        style={[
          styles.boxSurface,
          disabled && styles.boxDisabled,
          boxAnimatedStyle,
        ]}
      >
        <TextInput
          ref={inputRef}
          value={digit}
          onChangeText={onChangeText}
          onKeyPress={onKeyPress}
          onFocus={onFocus}
          onBlur={onBlur}
          editable={!disabled}
          autoFocus={autoFocus}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          autoComplete="one-time-code"
          selectTextOnFocus
          selectionColor={colors.accent}
          accessibilityLabel={`Digit ${index + 1}`}
          style={[styles.digitInput, webInputOutlineReset]}
        />
      </Animated.View>
    </Animated.View>
  );
}

export function OtpInput({
  length = 6,
  value,
  onChange,
  onComplete,
  error,
  errorKey = 0,
  disabled = false,
  autoFocus = false,
}: OtpInputProps) {
  const [focusedIndex, setFocusedIndex] = useState<number | null>(
    autoFocus ? 0 : null,
  );
  const inputRefs = useRef<(ComponentRef<typeof TextInput> | null)[]>([]);
  const shakeX = useSharedValue(0);

  const hasError = Boolean(error && error.trim().length > 0);

  const digits = Array.from({ length }, (_, idx) => value[idx] ?? '');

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

  const rowShakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  const focusBox = (index: number) => {
    const clamped = Math.max(0, Math.min(length - 1, index));
    inputRefs.current[clamped]?.focus();
  };

  const commitDigits = (nextDigits: string[]) => {
    const joined = nextDigits.join('');
    onChange(joined);
    if (joined.length === length && !nextDigits.includes('')) {
      onComplete?.(joined);
    }
  };

  const handleDigitChange = (index: number, rawText: string) => {
    const cleaned = rawText.replace(/\D/g, '');
    const currentDigit = digits[index];

    // Full paste or autofill (multiple digits entered at once)
    if (cleaned.length > 2 || (cleaned.length === 2 && !currentDigit)) {
      const pasted = cleaned.slice(0, length);
      const nextDigits = Array.from({ length }, (_, idx) => pasted[idx] ?? '');
      commitDigits(nextDigits);

      if (pasted.length >= length) {
        focusBox(length - 1);
      } else {
        focusBox(pasted.length);
      }
      return;
    }

    // Cleared current box
    if (cleaned.length === 0) {
      const nextDigits = [...digits];
      nextDigits[index] = '';
      commitDigits(nextDigits);
      return;
    }

    // Single digit typed (or replacing existing digit)
    let nextDigit = cleaned;
    if (cleaned.length === 2 && currentDigit) {
      nextDigit = cleaned[0] === currentDigit ? cleaned[1] : cleaned[0];
    }

    const nextDigits = [...digits];
    nextDigits[index] = nextDigit.slice(-1);
    commitDigits(nextDigits);

    if (index < length - 1) {
      focusBox(index + 1);
    }
  };

  const handleKeyPress = (index: number, event: TextInputKeyPressEvent) => {
    if (event.nativeEvent.key !== 'Backspace') return;

    if (!digits[index] && index > 0) {
      const nextDigits = [...digits];
      nextDigits[index - 1] = '';
      commitDigits(nextDigits);
      focusBox(index - 1);
    }
  };

  return (
    <View style={styles.wrapper}>
      <Animated.View style={[styles.row, rowShakeStyle]}>
        {digits.map((digit, index) => (
          <OtpDigitBox
            key={index}
            digit={digit}
            index={index}
            isFocused={focusedIndex === index}
            hasError={hasError}
            disabled={disabled}
            autoFocus={autoFocus && index === 0}
            inputRef={(node) => {
              inputRefs.current[index] = node;
            }}
            onChangeText={(text) => handleDigitChange(index, text)}
            onKeyPress={(event) => handleKeyPress(index, event)}
            onFocus={() => setFocusedIndex(index)}
            onBlur={() =>
              setFocusedIndex((prev) => (prev === index ? null : prev))
            }
          />
        ))}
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
