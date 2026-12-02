import { router } from 'expo-router';
import { SymbolView, type AndroidSymbol, type SFSymbol } from 'expo-symbols';
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import Animated, { Easing, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AnimatedBackground,
  AnimatedButton,
  GlassCard,
} from '@/components/common';
import { colors, radii } from '@/theme';

import { styles } from './LaunchScreen.styles';

type FeatureBadge = {
  id: string;
  label: string;
  iosIcon: SFSymbol;
  materialIcon: AndroidSymbol;
  tintColor: string;
  badgeBg: string;
};

const FEATURES: FeatureBadge[] = [
  {
    id: 'chat',
    label: 'Live Chat & Typing',
    iosIcon: 'message.fill',
    materialIcon: 'chat_bubble',
    tintColor: colors.badgeChatTint,
    badgeBg: colors.badgeChatBg,
  },
  {
    id: 'video',
    label: 'Crystal Video Calls',
    iosIcon: 'video.fill',
    materialIcon: 'videocam',
    tintColor: colors.badgeVideoTint,
    badgeBg: colors.badgeVideoBg,
  },
  {
    id: 'ai',
    label: 'AI Day Summary',
    iosIcon: 'sparkles',
    materialIcon: 'auto_awesome',
    tintColor: colors.badgeAiTint,
    badgeBg: colors.badgeAiBg,
  },
];

export function LaunchScreen() {
  return (
    <View style={styles.root}>
      <AnimatedBackground />

      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          bounces={false}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.container}>
            {/* Top / Center Hero */}
            <View style={styles.heroSection}>
              <Animated.View
                entering={FadeInDown.duration(560)
                  .delay(60)
                  .easing(Easing.out(Easing.cubic))}
                style={styles.brandMarkHalo}
              >
                <View style={styles.brandMark}>
                  <View style={styles.brandMarkGloss} />
                  <SymbolView
                    name={{
                      ios: 'bubble.left.and.bubble.right.fill',
                      android: 'forum',
                      web: 'forum',
                    }}
                    size={30}
                    tintColor={colors.surfaceWhite}
                    weight="semibold"
                    fallback={<Text style={styles.brandFallback}>A</Text>}
                  />
                </View>
                <View style={styles.onlineIndicator} />
              </Animated.View>

              <Animated.View
                entering={FadeInDown.duration(560)
                  .delay(150)
                  .easing(Easing.out(Easing.cubic))}
              >
                <Text style={styles.title}>AttriChat</Text>
              </Animated.View>

              <Animated.View
                entering={FadeInDown.duration(560)
                  .delay(230)
                  .easing(Easing.out(Easing.cubic))}
              >
                <Text style={styles.subtitle}>
                  Real-time messaging, HD video calls, and AI daily summaries —
                  built for calm, effortless connection.
                </Text>
              </Animated.View>

              {/* Feature Pills inside Liquid Glass Card */}
              <Animated.View
                entering={FadeInUp.duration(580)
                  .delay(310)
                  .easing(Easing.out(Easing.cubic))}
                style={styles.cardWrapper}
              >
                <GlassCard
                  borderRadius={radii.card}
                  contentStyle={styles.featuresCard}
                >
                  <View style={styles.pillsContainer}>
                    {FEATURES.map((feature) => (
                      <View key={feature.id} style={styles.featurePill}>
                        <View
                          style={[
                            styles.featureIconBadge,
                            { backgroundColor: feature.badgeBg },
                          ]}
                        >
                          <SymbolView
                            name={{
                              ios: feature.iosIcon,
                              android: feature.materialIcon,
                              web: feature.materialIcon,
                            }}
                            size={14}
                            tintColor={feature.tintColor}
                            weight="semibold"
                          />
                        </View>
                        <Text style={styles.featurePillText}>{feature.label}</Text>
                      </View>
                    ))}
                  </View>
                </GlassCard>
              </Animated.View>
            </View>

            {/* Bottom CTA Stack */}
            <Animated.View
              entering={FadeInUp.duration(580)
                .delay(390)
                .easing(Easing.out(Easing.cubic))}
              style={styles.ctaStack}
            >
              <AnimatedButton
                label="Get Started"
                variant="primary"
                onPress={() => router.push('/signup')}
                rightIcon={
                  <SymbolView
                    name={{
                      ios: 'arrow.right',
                      android: 'arrow_forward',
                      web: 'arrow_forward',
                    }}
                    size={17}
                    tintColor={colors.surfaceWhite}
                    weight="semibold"
                  />
                }
              />

              <AnimatedButton
                label="I already have an account"
                variant="secondary"
                onPress={() => router.push('/login')}
              />

              <Text style={styles.footerCaption}>
                Seamless across iOS, Android & Web
              </Text>
            </Animated.View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
