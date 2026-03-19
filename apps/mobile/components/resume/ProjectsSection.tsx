import React from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ProjectsContent, ProjectEntry } from '@resumeapp/shared-types';
import { Colors, Spacing, Radius, Typography } from '../../constants/theme';
import { Button } from '../ui/Button';

const newId = () => `proj-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

interface ProjectsSectionProps {
  value: ProjectsContent;
  onChange: (content: ProjectsContent) => void;
}

export function ProjectsSection({ value, onChange }: ProjectsSectionProps) {
  const entries = value.entries ?? [];

  const addEntry = () => {
    const newEntry: ProjectEntry = {
      id: newId(),
      name: '',
      description: '',
      url: '',
      date: '',
      order: entries.length,
    };
    onChange({ entries: [...entries, newEntry] });
  };

  const updateEntry = (id: string, updates: Partial<ProjectEntry>) => {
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
            <Text style={styles.cardTitle}>Project {index + 1}</Text>
            <TouchableOpacity onPress={() => removeEntry(entry.id)}>
              <Ionicons name="trash-outline" size={18} color={Colors.error.DEFAULT} />
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Project Name</Text>
          <TextInput
            style={styles.input}
            value={entry.name ?? ''}
            onChangeText={(t) => updateEntry(entry.id, { name: t })}
            placeholder="e.g. Portfolio Website"
            placeholderTextColor={Colors.text.tertiary}
          />

          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={entry.description ?? ''}
            onChangeText={(t) => updateEntry(entry.id, { description: t })}
            placeholder="Describe the project, your role, and impact..."
            placeholderTextColor={Colors.text.tertiary}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />

          <View style={styles.row}>
            <View style={styles.half}>
              <Text style={styles.label}>URL (optional)</Text>
              <TextInput
                style={styles.input}
                value={entry.url ?? ''}
                onChangeText={(t) => updateEntry(entry.id, { url: t })}
                placeholder="https://..."
                keyboardType="url"
                placeholderTextColor={Colors.text.tertiary}
              />
            </View>
            <View style={styles.half}>
              <Text style={styles.label}>Date (optional)</Text>
              <TextInput
                style={styles.input}
                value={entry.date ?? ''}
                onChangeText={(t) => updateEntry(entry.id, { date: t })}
                placeholder="YYYY-MM"
                placeholderTextColor={Colors.text.tertiary}
              />
            </View>
          </View>
        </View>
      ))}

      <Button
        title="Add Project"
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
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
    paddingTop: Spacing.sm,
  },
  row: { flexDirection: 'row', gap: Spacing.md },
  half: { flex: 1 },
});
