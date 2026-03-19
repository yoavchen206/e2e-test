import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import type { SummaryContent } from '@resumeapp/shared-types';
import { Colors, Spacing, Radius, Typography } from '../../constants/theme';

interface SummarySectionProps {
  value: SummaryContent;
  onChange: (content: SummaryContent) => void;
}

export function SummarySection({ value, onChange }: SummarySectionProps) {
  const charCount = value.text?.length ?? 0;
  const MAX_CHARS = 600;

  return (
    <View>
      <Text style={styles.label}>Professional Summary</Text>
      <TextInput
        style={styles.textArea}
        value={value.text ?? ''}
        onChangeText={(text) => onChange({ text })}
        placeholder="Write 2–4 sentences about your professional background, key skills, and career goals..."
        placeholderTextColor={Colors.text.tertiary}
        multiline
        numberOfLines={5}
        textAlignVertical="top"
        maxLength={MAX_CHARS}
      />
      <Text style={[styles.counter, charCount > MAX_CHARS * 0.9 && styles.counterWarning]}>
        {charCount} / {MAX_CHARS}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
  },
  textArea: {
    borderWidth: 1,
    borderColor: Colors.border.DEFAULT,
    borderRadius: Radius.md,
    padding: Spacing.base,
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    minHeight: 120,
    backgroundColor: Colors.surface.DEFAULT,
  },
  counter: {
    marginTop: Spacing.xs,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
    textAlign: 'right',
    fontFamily: Typography.fontFamily.regular,
  },
  counterWarning: {
    color: Colors.warning.DEFAULT,
  },
});
