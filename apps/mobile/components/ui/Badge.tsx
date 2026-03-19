import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography } from '../../constants/theme';

type BadgeVariant = 'primary' | 'success' | 'warning' | 'error' | 'neutral';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
}

export function Badge({ label, variant = 'neutral' }: BadgeProps) {
  return (
    <View style={[styles.base, styles[variant]]}>
      <Text style={[styles.label, styles[`label_${variant}`]]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  primary: { backgroundColor: Colors.primary[100] },
  success: { backgroundColor: Colors.success.light },
  warning: { backgroundColor: Colors.warning.light },
  error:   { backgroundColor: Colors.error.light },
  neutral: { backgroundColor: Colors.surface.tertiary },

  label: {
    fontSize: Typography.fontSize.xs,
    fontFamily: Typography.fontFamily.medium,
  },
  label_primary: { color: Colors.primary[700] },
  label_success: { color: Colors.success.DEFAULT },
  label_warning: { color: Colors.warning.DEFAULT },
  label_error:   { color: Colors.error.DEFAULT },
  label_neutral: { color: Colors.text.secondary },
});
