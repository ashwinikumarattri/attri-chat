import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import React, { useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeInUp,
  FadeOut,
  FadeOutUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AnimatedBackground,
  AnimatedButton,
  GlassCard,
  OtpInput,
} from '@/components/common';
import { colors, radii } from '@/theme';
import { validateOtpCode } from '@/utils/validators';

import { styles, webPointerStyle } from './VerifyEmailScreen.styles';

const RESEND_COOLDOWN_SECONDS = 30;
const OTP_LENGTH = 6;

type InlineBanner = {
  tone: 'info' | 'success';
  message: string;
};

export type VerifyEmailScreenProps = {
  email?: string;
};

function formatCountdown(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function AnimatedBackButton({ onPress }: { onPress: () => void }) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.94, { damping: 16, stiffness: 320 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 12, stiffness: 260 });
      }}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel="Go back"
      style={webPointerStyle}
    >
      <Animated.View style={[styles.backButton, animatedStyle]}>
        <SymbolView
          name={{
            ios: 'chevron.left',
            android: 'arrow_back',
            web: 'arrow_back',
          }}
          size={16}
          tintColor={colors.textPrimary}
          weight="semibold"
        />
        <Text style={styles.backButtonText}>Back</Text>
      </Animated.View>
    </Pressable>
  );
}

function AnimatedLink({
  onPress,
  children,
  accessibilityLabel,
  style,
}: {
  onPress: () => void;
  children: React.ReactNode;
  accessibilityLabel: string;
  style?: ViewStyle;
}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.96, { damping: 16, stiffness: 340 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 12, stiffness: 260 });
      }}
      hitSlop={8}
      accessibilityRole="link"
      accessibilityLabel={accessibilityLabel}
      style={[webPointerStyle, style]}
    >
      <Animated.View style={animatedStyle}>{children}</Animated.View>
    </Pressable>
  );
}

function AnimatedResendButton({ onPress }: { onPress: () => void }) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.95, { damping: 16, stiffness: 340 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 12, stiffness: 260 });
      }}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel="Resend Code"
      style={webPointerStyle}
    >
      <Animated.View style={[styles.resendButton, animatedStyle]}>
        <SymbolView
          name={{
            ios: 'arrow.clockwise',
            android: 'refresh',
            web: 'refresh',
          }}
          size={14}
          tintColor={colors.accent}
          weight="semibold"
        />
        <Text style={styles.resendButtonText}>Resend Code</Text>
      </Animated.View>
    </Pressable>
  );
}

export function VerifyEmailScreen({ email }: VerifyEmailScreenProps) {
  const displayEmail =
    email && email.trim().length > 0 ? email.trim() : 'your email address';

  const [code, setCode] = useState('');
  const [otpError, setOtpError] = useState<string | undefined>();
  const [errorAttempt, setErrorAttempt] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_COOLDOWN_SECONDS);
  const [isVerifying, setIsVerifying] = useState(false);
  const [banner, setBanner] = useState<InlineBanner | null>(null);

  const verifyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bannerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (secondsLeft <= 0) return;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, [secondsLeft]);

  useEffect(() => {
    return () => {
      if (verifyTimerRef.current) clearTimeout(verifyTimerRef.current);
      if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    };
  }, []);

  const showBanner = (nextBanner: InlineBanner) => {
    if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    setBanner(nextBanner);
    bannerTimerRef.current = setTimeout(() => {
      setBanner(null);
    }, 4500);
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/signup');
    }
  };

  const handleCodeChange = (nextCode: string) => {
    setCode(nextCode);
    if (otpError) setOtpError(undefined);
    if (banner) setBanner(null);
  };

  const handleResendCode = () => {
    if (secondsLeft > 0 || isVerifying) return;
    Keyboard.dismiss();
    setCode('');
    setOtpError(undefined);
    setSecondsLeft(RESEND_COOLDOWN_SECONDS);
    showBanner({
      tone: 'info',
      message: `A new 6-digit verification code has been sent to ${displayEmail}.`,
    });
  };

  const handleVerify = (submittedCode = code) => {
    if (isVerifying) return;
    Keyboard.dismiss();

    const validationError = validateOtpCode(submittedCode, OTP_LENGTH);
    if (validationError) {
      setOtpError(validationError);
      setErrorAttempt((prev) => prev + 1);
      return;
    }

    setOtpError(undefined);
    setBanner(null);
    setIsVerifying(true);

    if (verifyTimerRef.current) clearTimeout(verifyTimerRef.current);
    verifyTimerRef.current = setTimeout(() => {
      setIsVerifying(false);
      showBanner({
        tone: 'success',
        message: `Verified ${displayEmail} — Spring Boot OTP verification & chat workspace come next.`,
      });
    }, 800);
  };

  return (
    <View style={styles.root}>
      <AnimatedBackground />

      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          style={styles.keyboardView}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            <View style={styles.container}>
              {/* Top Bar */}
              <Animated.View
                entering={FadeInDown.duration(420)
                  .delay(40)
                  .easing(Easing.out(Easing.cubic))}
                style={styles.topBar}
              >
                <AnimatedBackButton onPress={handleBack} />
              </Animated.View>

              {/* Main Content */}
              <View style={styles.mainContent}>
                {/* Header */}
                <Animated.View
                  entering={FadeInDown.duration(500)
                    .delay(100)
                    .easing(Easing.out(Easing.cubic))}
                  style={styles.headerSection}
                >
                  <View style={styles.brandIconWrap}>
                    <View style={styles.brandIcon}>
                      <View style={styles.brandIconGloss} />
                      <SymbolView
                        name={{
                          ios: 'envelope.badge.fill',
                          android: 'mark_email_unread',
                          web: 'mark_email_unread',
                        }}
                        size={24}
                        tintColor={colors.surfaceWhite}
                        weight="semibold"
                      />
                    </View>
                  </View>

                  <Text style={styles.title}>Check your inbox</Text>
                  <Text style={styles.subtitle}>
                    We sent a 6-digit code to{' '}
                    <Text style={styles.emailHighlight}>{displayEmail}</Text>
                  </Text>

                  <AnimatedLink
                    onPress={handleBack}
                    accessibilityLabel="Change email"
                    style={styles.changeEmailWrap}
                  >
                    <Text style={styles.changeEmailText}>Change email</Text>
                  </AnimatedLink>
                </Animated.View>

                {/* OTP Card */}
                <Animated.View
                  entering={FadeInUp.duration(520)
                    .delay(180)
                    .easing(Easing.out(Easing.cubic))}
                  style={styles.cardWrapper}
                >
                  <GlassCard
                    borderRadius={radii.cardLg}
                    contentStyle={styles.formCard}
                  >
                    <Text style={styles.otpHeaderLabel}>
                      Enter verification code
                    </Text>

                    <OtpInput
                      length={OTP_LENGTH}
                      value={code}
                      onChange={handleCodeChange}
                      error={otpError}
                      errorKey={errorAttempt}
                      disabled={isVerifying}
                    />

                    <View style={styles.resendRow}>
                      {secondsLeft > 0 ? (
                        <Animated.View
                          key="countdown"
                          entering={FadeIn.duration(180)}
                          exiting={FadeOut.duration(140)}
                        >
                          <Text style={styles.countdownText}>
                            Resend code in{' '}
                            <Text style={styles.countdownTimerValue}>
                              {formatCountdown(secondsLeft)}
                            </Text>
                          </Text>
                        </Animated.View>
                      ) : (
                        <Animated.View
                          key="resend"
                          entering={FadeIn.duration(200)}
                          exiting={FadeOut.duration(140)}
                        >
                          <AnimatedResendButton onPress={handleResendCode} />
                        </Animated.View>
                      )}
                    </View>

                    {banner ? (
                      <Animated.View
                        entering={FadeInDown.duration(220).easing(
                          Easing.out(Easing.cubic),
                        )}
                        exiting={FadeOutUp.duration(160)}
                        style={[
                          styles.banner,
                          banner.tone === 'success'
                            ? styles.bannerSuccess
                            : styles.bannerInfo,
                        ]}
                      >
                        <SymbolView
                          name={{
                            ios:
                              banner.tone === 'success'
                                ? 'checkmark.circle.fill'
                                : 'info.circle.fill',
                            android:
                              banner.tone === 'success'
                                ? 'check_circle'
                                : 'info',
                            web:
                              banner.tone === 'success'
                                ? 'check_circle'
                                : 'info',
                          }}
                          size={16}
                          tintColor={
                            banner.tone === 'success'
                              ? colors.successTint
                              : colors.accent
                          }
                        />
                        <Text
                          style={[
                            styles.bannerText,
                            banner.tone === 'success'
                              ? styles.bannerSuccessText
                              : styles.bannerInfoText,
                          ]}
                        >
                          {banner.message}
                        </Text>
                      </Animated.View>
                    ) : null}

                    <AnimatedButton
                      label="Verify & Continue"
                      variant="primary"
                      loading={isVerifying}
                      onPress={() => handleVerify()}
                    />
                  </GlassCard>
                </Animated.View>
              </View>

              {/* Footer Hint */}
              <Animated.View
                entering={FadeInUp.duration(520)
                  .delay(260)
                  .easing(Easing.out(Easing.cubic))}
                style={styles.footer}
              >
                <Text style={styles.footerHint}>
                  Didn&apos;t see it? Check your spam or promotions folder.
                </Text>
              </Animated.View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
