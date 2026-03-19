import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../../components/ui';
import { Colors, Spacing, Typography } from '../../constants/theme';

export default function WelcomeScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Hero */}
        <View style={styles.hero}>
          <View style={styles.logoMark}>
            <Ionicons name="document-text" size={48} color={Colors.text.inverse} />
          </View>
          <Text style={styles.appName}>ResumeApp</Text>
          <Text style={styles.tagline}>Build standout resumes with AI assistance</Text>
        </View>

        {/* Feature bullets */}
        <View style={styles.features}>
          {FEATURES.map((f) => (
            <View key={f.label} style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <Ionicons name={f.icon as any} size={18} color={Colors.primary[600]} />
              </View>
              <View style={styles.featureText}>
                <Text style={styles.featureLabel}>{f.label}</Text>
                <Text style={styles.featureDesc}>{f.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* CTA buttons */}
        <View style={styles.actions}>
          <Button
            title="Get Started — It's Free"
            onPress={() => router.push('/(auth)/sign-up')}
            fullWidth
            size="lg"
          />
          <TouchableOpacity
            style={styles.signInLink}
            onPress={() => router.push('/(auth)/sign-in')}
          >
            <Text style={styles.signInText}>
              Already have an account?{' '}
              <Text style={styles.signInHighlight}>Sign in</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const FEATURES = [
  {
    icon: 'sparkles',
    label: 'AI Writing Assistant',
    desc: 'Get smart suggestions to improve every section',
  },
  {
    icon: 'albums',
    label: '8 Professional Templates',
    desc: 'Choose from clean, modern designs',
  },
  {
    icon: 'images',
    label: 'Inspiration Board',
    desc: 'Browse 50+ real-world resume examples',
  },
  {
    icon: 'cloud-done',
    label: 'Auto-Save & Export',
    desc: 'Never lose work — export as PDF or PNG',
  },
];

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.surface.DEFAULT,
  },
  container: {
    flex: 1,
    paddingHorizontal: Spacing['2xl'],
    paddingTop: Spacing['3xl'],
    paddingBottom: Spacing['2xl'],
    justifyContent: 'space-between',
  },
  hero: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
  },
  logoMark: {
    width: 84,
    height: 84,
    borderRadius: 24,
    backgroundColor: Colors.primary[600],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  appName: {
    fontFamily: Typography.fontFamily.displayBold,
    fontSize: Typography.fontSize['3xl'],
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  tagline: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  features: {
    gap: Spacing.base,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  featureIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: Colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: { flex: 1 },
  featureLabel: {
    fontFamily: Typography.fontFamily.semiBold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    marginBottom: 2,
  },
  featureDesc: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  actions: {
    gap: Spacing.base,
  },
  signInLink: { alignItems: 'center' },
  signInText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.base,
    color: Colors.text.secondary,
  },
  signInHighlight: {
    fontFamily: Typography.fontFamily.semiBold,
    color: Colors.primary[600],
  },
});
