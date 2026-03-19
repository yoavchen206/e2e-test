import React from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { EducationContent, EducationEntry } from '@resumeapp/shared-types';
import { Colors, Spacing, Radius, Typography } from '../../constants/theme';
import { Button } from '../ui/Button';

const newId = () => `edu-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

interface EducationSectionProps {
  value: EducationContent;
  onChange: (content: EducationContent) => void;
}

export function EducationSection({ value, onChange }: EducationSectionProps) {
  const entries = value.entries ?? [];

  const addEntry = () => {
    const newEntry: EducationEntry = {
      id: newId(),
      degree: '',
      fieldOfStudy: '',
      institution: '',
      graduationYear: undefined,
      gpa: '',
      honors: '',
      order: entries.length,
    };
    onChange({ entries: [...entries, newEntry] });
  };

  const updateEntry = (id: string, updates: Partial<EducationEntry>) => {
    onChange({ entries: entries.map((e) => (e.id === id ? { ...e, ...updates } : e)) });
  };

  const removeEntry = (id: string) => {
    onChange({
      entries: entries.filter((e) => e.id !== id).map((e, i) => ({ ...e, order: i })),
    });
  };

  return (
    <View>
      {entries.map((entry, index) => (
        <View key={entry.id} style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Education {index + 1}</Text>
            <TouchableOpacity onPress={() => removeEntry(entry.id)}>
              <Ionicons name="trash-outline" size={18} color={Colors.error.DEFAULT} />
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Degree</Text>
          <TextInput
            style={styles.input}
            value={entry.degree ?? ''}
            onChangeText={(t) => updateEntry(entry.id, { degree: t })}
            placeholder="e.g. Bachelor of Science"
            placeholderTextColor={Colors.text.tertiary}
          />

          <Text style={styles.label}>Field of Study</Text>
          <TextInput
            style={styles.input}
            value={entry.fieldOfStudy ?? ''}
            onChangeText={(t) => updateEntry(entry.id, { fieldOfStudy: t })}
            placeholder="e.g. Computer Science"
            placeholderTextColor={Colors.text.tertiary}
          />

          <Text style={styles.label}>Institution</Text>
          <TextInput
            style={styles.input}
            value={entry.institution ?? ''}
            onChangeText={(t) => updateEntry(entry.id, { institution: t })}
            placeholder="e.g. University of California"
            placeholderTextColor={Colors.text.tertiary}
          />

          <View style={styles.row}>
            <View style={styles.half}>
              <Text style={styles.label}>Graduation Year</Text>
              <TextInput
                style={styles.input}
                value={entry.graduationYear ? String(entry.graduationYear) : ''}
                onChangeText={(t) => updateEntry(entry.id, { graduationYear: parseInt(t, 10) || undefined })}
                placeholder="e.g. 2026"
                keyboardType="number-pad"
                placeholderTextColor={Colors.text.tertiary}
              />
            </View>
            <View style={styles.half}>
              <Text style={styles.label}>GPA (optional)</Text>
              <TextInput
                style={styles.input}
                value={entry.gpa ?? ''}
                onChangeText={(t) => updateEntry(entry.id, { gpa: t })}
                placeholder="e.g. 3.8"
                keyboardType="decimal-pad"
                placeholderTextColor={Colors.text.tertiary}
              />
            </View>
          </View>

          <Text style={styles.label}>Honors / Awards (optional)</Text>
          <TextInput
            style={styles.input}
            value={entry.honors ?? ''}
            onChangeText={(t) => updateEntry(entry.id, { honors: t })}
            placeholder="e.g. Magna Cum Laude, Dean's List"
            placeholderTextColor={Colors.text.tertiary}
          />
        </View>
      ))}

      <Button
        title="Add Education"
        variant="secondary"
        leftIcon={<Ionicons name="add" size={18} color={Colors.primary[600]} />}
        onPress={addEntry}
        fullWidth
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface.secondary,
    borderRadius: Radius.md,
    padding: Spacing.base,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.DEFAULT,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  cardTitle: {
    fontFamily: Typography.fontFamily.semiBold,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.primary,
  },
  label: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
    marginBottom: 4,
    marginTop: Spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border.DEFAULT,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    backgroundColor: Colors.surface.DEFAULT,
    minHeight: 44,
  },
  row: { flexDirection: 'row', gap: Spacing.md },
  half: { flex: 1 },
});
