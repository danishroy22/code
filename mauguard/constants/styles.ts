// Typography Styles based on Figma Design System

export const typography = {
  // Onboarding Titles
  onboardingTitle: {
    fontFamily: 'Figtree-SemiBold',
    fontSize: 36,
    fontWeight: '600' as const,
    color: '#111111',
    letterSpacing: -1.08,
    textAlign: 'center' as const,
  },
  
  // Onboarding Description
  onboardingDescription: {
    fontFamily: 'Figtree-Medium',
    fontSize: 16,
    fontWeight: '500' as const,
    color: '#595959',
    letterSpacing: -0.48,
    textAlign: 'center' as const,
  },
  
  // Primary Button Text
  buttonPrimary: {
    fontFamily: 'Figtree-SemiBold',
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
    letterSpacing: -0.48,
    textAlign: 'center' as const,
  },
  
  // Secondary Button Text
  buttonSecondary: {
    fontFamily: 'Figtree-SemiBold',
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#2B3150',
    letterSpacing: -0.48,
    textAlign: 'center' as const,
  },
  
  // Nav Bar Labels
  navLabel: {
    fontFamily: 'Figtree-Bold',
    fontSize: 10,
    fontWeight: '700' as const,
    letterSpacing: -0.2,
    textAlign: 'center' as const,
  },
};

// Color Palette
export const colors = {
  primary: '#2B3150',
  secondary: '#111111',
  textPrimary: '#111111',
  textSecondary: '#595959',
  white: '#FFFFFF',
  navActive: '#2B3150',
  navInactive: '#111111',
  border: '#E5E5E5',
  background: '#F6F7FB',
  darkBlue: '#2B3150',
};

// Button Styles
export const buttons = {
  primary: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 10,
    width: 291,
    borderRadius: 99,
    alignItems: 'center' as const,
  },
  secondary: {
    backgroundColor: 'transparent',
    borderColor: colors.primary,
    borderWidth: 1.5,
    paddingVertical: 12,
    paddingHorizontal: 10,
    width: 291,
    borderRadius: 99,
    alignItems: 'center' as const,
  },
};

// Spacing
export const spacing = {
  onboardingHorizontal: 24,
  buttonHorizontal: 10,
  navBarHorizontal: 16,
};
