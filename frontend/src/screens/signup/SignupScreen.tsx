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
  FadeOut,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AnimatedBackground,
  AnimatedButton,
  GlassCard,
  GlassInput,
} from '@/components/common';
import { colors, radii } from '@/theme';
import {
  type PasswordStrengthResult,
  validatePasswordStrength,
  validateSignupForm,
} from '@/utils/validators';

import { styles, webPointerStyle } from './SignupScreen.styles';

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

function PasswordStrengthBar({ strength }: { strength: PasswordStrengthResult }) {
  const scoreValue = useSharedValue(strength.score);

  useEffect(() => {
    scoreValue.value = withTiming(strength.score, {
      duration: 240,
      easing: Easing.out(Easing.cubic),
    });
  }, [scoreValue, strength.score]);

  const fillAnimatedStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      scoreValue.value,
      [0, 1, 2, 3],
      [
        colors.strengthTrack,
        colors.strengthWeak,
        colors.strengthGood,
        colors.strengthStrong,
      ],
    );

    return {
      width: `${(scoreValue.value / 3) * 100}%`,
      backgroundColor,
    };
  });

  const labelStyle =
    strength.level === 'strong'
      ? styles.strengthStrongText
      : strength.level === 'good'
        ? styles.strengthGoodText
        : styles.strengthWeakText;

  return (
    <Animated.View
      entering={FadeInDown.duration(180).easing(Easing.out(Easing.cubic))}
      exiting={FadeOut.duration(140)}
      style={styles.strengthContainer}
    >
      <View style={styles.strengthTrack}>
        <Animated.View style={[styles.strengthFill, fillAnimatedStyle]} />
      </View>
      <View style={styles.strengthMetaRow}>
        <Text style={styles.strengthHintText}>
          8+ chars with uppercase, numbers &amp; symbols
        </Text>
        <Text style={[styles.strengthLabelText, labelStyle]}>
          {strength.label}
        </Text>
      </View>
    </Animated.View>
  );
}

export function SignupScreen() {
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [fullNameError, setFullNameError] = useState<string | undefined>();
  const [usernameError, setUsernameError] = useState<string | undefined>();
  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [confirmPasswordError, setConfirmPasswordError] = useState<
    string | undefined
  >();

  const [errorAttempt, setErrorAttempt] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const usernameInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const emailInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const passwordInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const confirmPasswordInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const submitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
    };
  }, []);

  const passwordStrength = validatePasswordStrength(password);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  const handleCreateAccount = () => {
    if (isSubmitting) return;
    Keyboard.dismiss();

    const validation = validateSignupForm({
      fullName,
      username,
      email,
      password,
      confirmPassword,
    });

    setFullNameError(validation.fullNameError);
    setUsernameError(validation.usernameError);
    setEmailError(validation.emailError);
    setPasswordError(validation.passwordError);
    setConfirmPasswordError(validation.confirmPasswordError);

    if (!validation.isValid) {
      setErrorAttempt((prev) => prev + 1);
      return;
    }

    const trimmedEmail = email.trim();
    setIsSubmitting(true);

    if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
    submitTimerRef.current = setTimeout(() => {
      setIsSubmitting(false);
      router.push({
        pathname: '/verify-email',
        params: { email: trimmedEmail },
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

                  <Text style={styles.title}>Create your account</Text>
                  <Text style={styles.subtitle}>
                    Join AttriChat for real-time chat, video calls &amp; AI
                    summaries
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
                      label="Full Name"
                      value={fullName}
                      onChangeText={(text) => {
                        setFullName(text);
                        if (fullNameError) setFullNameError(undefined);
                      }}
                      placeholder="Alex Mercer"
                      autoCapitalize="words"
                      autoComplete="name"
                      textContentType="name"
                      returnKeyType="next"
                      onSubmitEditing={() => usernameInputRef.current?.focus()}
                      editable={!isSubmitting}
                      error={fullNameError}
                      errorKey={errorAttempt}
                      leftIcon={({ color }) => (
                        <SymbolView
                          name={{
                            ios: 'person',
                            android: 'person',
                            web: 'person',
                          }}
                          size={18}
                          tintColor={color}
                          weight="medium"
                        />
                      )}
                    />

                    <GlassInput
                      ref={usernameInputRef}
                      label="Username"
                      value={username}
                      onChangeText={(text) => {
                        setUsername(text);
                        if (usernameError) setUsernameError(undefined);
                      }}
                      placeholder="alex_mercer"
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="username"
                      textContentType="username"
                      returnKeyType="next"
                      onSubmitEditing={() => emailInputRef.current?.focus()}
                      editable={!isSubmitting}
                      error={usernameError}
                      errorKey={errorAttempt}
                      leftIcon={({ color }) => (
                        <SymbolView
                          name={{
                            ios: 'at',
                            android: 'alternate_email',
                            web: 'alternate_email',
                          }}
                          size={18}
                          tintColor={color}
                          weight="medium"
                        />
                      )}
                    />

                    <GlassInput
                      ref={emailInputRef}
                      label="Email"
                      value={email}
                      onChangeText={(text) => {
                        setEmail(text);
                        if (emailError) setEmailError(undefined);
                      }}
                      placeholder="you@example.com"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="email"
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

                    <View style={styles.passwordBlock}>
                      <GlassInput
                        ref={passwordInputRef}
                        label="Password"
                        value={password}
                        onChangeText={(text) => {
                          setPassword(text);
                          if (passwordError) setPasswordError(undefined);
                          if (confirmPasswordError) {
                            setConfirmPasswordError(undefined);
                          }
                        }}
                        placeholder="Create a strong password"
                        secureTextEntry
                        autoCapitalize="none"
                        autoCorrect={false}
                        autoComplete="new-password"
                        textContentType="newPassword"
                        returnKeyType="next"
                        onSubmitEditing={() =>
                          confirmPasswordInputRef.current?.focus()
                        }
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

                      {password.length > 0 ? (
                        <PasswordStrengthBar strength={passwordStrength} />
                      ) : null}
                    </View>

                    <GlassInput
                      ref={confirmPasswordInputRef}
                      label="Confirm Password"
                      value={confirmPassword}
                      onChangeText={(text) => {
                        setConfirmPassword(text);
                        if (confirmPasswordError) {
                          setConfirmPasswordError(undefined);
                        }
                      }}
                      placeholder="Re-enter your password"
                      secureTextEntry
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="new-password"
                      textContentType="newPassword"
                      returnKeyType="done"
                      onSubmitEditing={handleCreateAccount}
                      editable={!isSubmitting}
                      error={confirmPasswordError}
                      errorKey={errorAttempt}
                      leftIcon={({ color }) => (
                        <SymbolView
                          name={{
                            ios: 'checkmark.shield',
                            android: 'verified_user',
                            web: 'verified_user',
                          }}
                          size={18}
                          tintColor={color}
                          weight="medium"
                        />
                      )}
                    />

                    <AnimatedButton
                      label="Create Account"
                      variant="primary"
                      loading={isSubmitting}
                      onPress={handleCreateAccount}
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
                  onPress={() => router.push('/login')}
                  accessibilityLabel="Already have an account? Sign In"
                >
                  <Text style={styles.footerText}>
                    Already have an account?{' '}
                    <Text style={styles.footerAccent}>Sign In</Text>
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
