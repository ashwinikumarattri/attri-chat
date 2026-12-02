import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import React, { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  type ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  FadeInUp,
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
  GlassInput,
} from '@/components/common';
import { colors, radii } from '@/theme';
import { validateLoginForm } from '@/utils/validators';

import { styles, webPointerStyle } from './LoginScreen.styles';

type InlineBanner = {
  tone: 'info' | 'success';
  message: string;
};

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

export function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [errorAttempt, setErrorAttempt] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [banner, setBanner] = useState<InlineBanner | null>(null);

  const passwordInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const submitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bannerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
      if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    };
  }, []);

  const showBanner = (nextBanner: InlineBanner) => {
    if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    setBanner(nextBanner);
    bannerTimerRef.current = setTimeout(() => {
      setBanner(null);
    }, 4000);
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  const handleEmailChange = (text: string) => {
    setEmail(text);
    if (emailError) setEmailError(undefined);
    if (banner) setBanner(null);
  };

  const handlePasswordChange = (text: string) => {
    setPassword(text);
    if (passwordError) setPasswordError(undefined);
    if (banner) setBanner(null);
  };

  const handleForgotPassword = () => {
    Keyboard.dismiss();
    showBanner({
      tone: 'info',
      message:
        'Password reset emails will be available once backend authentication is wired.',
    });
  };

  const handleSignIn = () => {
    if (isSubmitting) return;
    Keyboard.dismiss();

    const validation = validateLoginForm(email, password);
    setEmailError(validation.emailError);
    setPasswordError(validation.passwordError);

    if (!validation.isValid) {
      setErrorAttempt((prev) => prev + 1);
      return;
    }

    setBanner(null);
    setIsSubmitting(true);

    if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
    submitTimerRef.current = setTimeout(() => {
      setIsSubmitting(false);
      showBanner({
        tone: 'success',
        message: `Ready to sign in as ${email.trim()} — Spring Boot API wiring comes next.`,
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

              {/* Main Center Content */}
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
                          ios: 'bubble.left.and.bubble.right.fill',
                          android: 'forum',
                          web: 'forum',
                        }}
                        size={24}
                        tintColor={colors.surfaceWhite}
                        weight="semibold"
                      />
                    </View>
                  </View>

                  <Text style={styles.title}>Welcome back</Text>
                  <Text style={styles.subtitle}>
                    Sign in to continue to AttriChat
                  </Text>
                </Animated.View>

                {/* Form inside GlassCard */}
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
                    <GlassInput
                      label="Email"
                      value={email}
                      onChangeText={handleEmailChange}
                      placeholder="you@example.com"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoComplete="email"
                      autoCorrect={false}
                      textContentType="emailAddress"
                      returnKeyType="next"
                      onSubmitEditing={() => passwordInputRef.current?.focus()}
                      editable={!isSubmitting}
                      error={emailError}
                      errorKey={errorAttempt}
                      leftIcon={({ color }) => (
                        <SymbolView
                          name={{
                            ios: 'envelope',
                            android: 'mail',
                            web: 'mail',
                          }}
                          size={18}
                          tintColor={color}
                          weight="medium"
                        />
                      )}
                    />

                    <GlassInput
                      ref={passwordInputRef}
                      label="Password"
                      value={password}
                      onChangeText={handlePasswordChange}
                      placeholder="Enter your password"
                      secureTextEntry
                      autoCapitalize="none"
                      autoComplete="password"
                      autoCorrect={false}
                      textContentType="password"
                      returnKeyType="done"
                      onSubmitEditing={handleSignIn}
                      editable={!isSubmitting}
                      error={passwordError}
                      errorKey={errorAttempt}
                      leftIcon={({ color }) => (
                        <SymbolView
                          name={{
                            ios: 'lock',
                            android: 'lock',
                            web: 'lock',
                          }}
                          size={18}
                          tintColor={color}
                          weight="medium"
                        />
                      )}
                    />

                    <AnimatedLink
                      onPress={handleForgotPassword}
                      accessibilityLabel="Forgot password?"
                      style={styles.forgotLinkWrap}
                    >
                      <Text style={styles.forgotLinkText}>Forgot password?</Text>
                    </AnimatedLink>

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
                              banner.tone === 'success' ? 'check_circle' : 'info',
                            web:
                              banner.tone === 'success' ? 'check_circle' : 'info',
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
                      label="Sign In"
                      variant="primary"
                      loading={isSubmitting}
                      onPress={handleSignIn}
                      style={styles.submitButton}
                    />
                  </GlassCard>
                </Animated.View>
              </View>

              {/* Footer Link */}
              <Animated.View
                entering={FadeInUp.duration(520)
                  .delay(260)
                  .easing(Easing.out(Easing.cubic))}
                style={styles.footer}
              >
                <AnimatedLink
                  onPress={() => router.push('/signup')}
                  accessibilityLabel="Don't have an account? Create one"
                >
                  <Text style={styles.footerText}>
                    Don&apos;t have an account?{' '}
                    <Text style={styles.footerAccent}>Create one</Text>
                  </Text>
                </AnimatedLink>
              </Animated.View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
