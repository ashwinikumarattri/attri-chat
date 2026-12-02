import { Platform, StyleSheet, type ViewStyle } from 'react-native';

import { colors, fontSizes, layout, lineHeights, radii, spacing } from '@/theme';

export const webPointerStyle: ViewStyle | undefined =
  Platform.OS === 'web'
    ? ({ cursor: 'pointer', userSelect: 'none' } as unknown as ViewStyle)
    : undefined;

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.tight,
    backgroundColor: colors.glassFallbackBg,
    borderWidth: 1,
    borderColor: colors.glassFallbackBorder,
    borderRadius: radii.full,
    paddingVertical: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.backX,
    shadowColor: colors.shadowSlate,
    shadowOffset: { width: 0, height: spacing.xs },
    shadowOpacity: 0.05,
    shadowRadius: spacing.snug,
    elevation: 2,
  },
  backButtonText: {
    fontSize: fontSizes.md,
    fontWeight: '600',
    color: colors.textPrimary,
    letterSpacing: -0.1,
  },
  mainContent: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: spacing.airy,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  brandIconWrap: {
    width: 70,
    height: 70,
    borderRadius: radii.card,
    backgroundColor: colors.brandHalo,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  brandIcon: {
    width: 54,
    height: 54,
    borderRadius: radii.brandSm,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: spacing.sm },
    shadowOpacity: 0.25,
    shadowRadius: radii.lg,
    elevation: 5,
  },
  brandIconGloss: {
    position: 'absolute',
    top: -spacing.cozy,
    left: -spacing.snug,
    right: -spacing.snug,
    height: 28,
    borderRadius: radii.brandLg,
    backgroundColor: colors.brandGloss,
  },
  title: {
    fontSize: fontSizes.xxl,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.7,
    textAlign: 'center',
    marginBottom: spacing.tight,
  },
  subtitle: {
    fontSize: fontSizes.base,
    lineHeight: lineHeights.base,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  cardWrapper: {
    width: '100%',
  },
  formCard: {
    padding: spacing.relaxed,
    gap: spacing.lg,
  },
  forgotLinkWrap: {
    alignSelf: 'flex-end',
    marginTop: -spacing.xs,
  },
  forgotLinkText: {
    fontSize: fontSizes.smPlus,
    fontWeight: '600',
    color: colors.accent,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.bannerGap,
    borderRadius: radii.lg,
    borderWidth: 1,
    paddingVertical: spacing.fieldY,
    paddingHorizontal: spacing.pillX,
  },
  bannerInfo: {
    backgroundColor: colors.infoBg,
    borderColor: colors.infoBorder,
  },
  bannerSuccess: {
    backgroundColor: colors.successBg,
    borderColor: colors.successBorder,
  },
  bannerText: {
    flex: 1,
    fontSize: fontSizes.sm,
    fontWeight: '500',
    lineHeight: lineHeights.banner,
  },
  bannerInfoText: {
    color: colors.accentPressed,
  },
  bannerSuccessText: {
    color: colors.successTint,
  },
  submitButton: {
    marginTop: spacing.xs,
  },
  footer: {
    alignItems: 'center',
    paddingTop: spacing.md,
  },
  footerText: {
    fontSize: fontSizes.mdPlus,
    fontWeight: '500',
    color: colors.textSecondary,
    textAlign: 'center',
  },
  footerAccent: {
    fontWeight: '700',
    color: colors.accent,
  },
});
