import React from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { INSPIRATION_CATEGORIES, type InspirationCategory } from '@resumeapp/shared-types';
import { Colors, Spacing, Radius, Typography } from '../../constants/theme';

interface CategoryFilterProps {
  selected: InspirationCategory | null;
  onSelect: (category: InspirationCategory | null) => void;
}

const CATEGORY_LABELS: Record<InspirationCategory, string> = {
  tech:       '💻 Tech',
  design:     '🎨 Design',
  business:   '💼 Business',
  healthcare: '🏥 Healthcare',
  creative:   '✨ Creative',
  finance:    '📊 Finance',
};

export function CategoryFilter({ selected, onSelect }: CategoryFilterProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      <TouchableOpacity
        style={[styles.chip, !selected && styles.chipActive]}
        onPress={() => onSelect(null)}
      >
        <Text style={[styles.chipText, !selected && styles.chipTextActive]}>All</Text>
      </TouchableOpacity>

      {INSPIRATION_CATEGORIES.map((cat) => (
        <TouchableOpacity
          key={cat}
          style={[styles.chip, selected === cat && styles.chipActive]}
          onPress={() => onSelect(selected === cat ? null : cat)}
        >
          <Text style={[styles.chipText, selected === cat && styles.chipTextActive]}>
            {CATEGORY_LABELS[cat]}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
    flexDirection: 'row',
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface.secondary,
    borderWidth: 1,
    borderColor: Colors.border.DEFAULT,
  },
  chipActive: {
    backgroundColor: Colors.primary[600],
    borderColor: Colors.primary[600],
  },
  chipText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  chipTextActive: {
    color: Colors.text.inverse,
  },
});
