import React from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Switch,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { v4 as uuid } from 'crypto'; // polyfilled via expo-crypto
import type { ExperienceContent, ExperienceEntry } from '@resumeapp/shared-types';
import { Colors, Spacing, Radius, Typography } from '../../constants/theme';
import { Button } from '../ui/Button';

// Simple UUID using Date for React Native compatibility
const newId = () => `exp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

interface ExperienceSectionProps {
  value: ExperienceContent;
  onChange: (content: ExperienceContent) => void;
}

export function ExperienceSection({ value, onChange }: ExperienceSectionProps) {
  const entries = value.entries ?? [];

  const addEntry = () => {
    const newEntry: ExperienceEntry = {
      id: newId(),
      jobTitle: '',
      company: '',
      location: '',
      startDate: '',
      endDate: null,
      isPresent: false,
      description: '',
      order: entries.length,
    };
    onChange({ entries: [...entries, newEntry] });
  };

  const updateEntry = (id: string, updates: Partial<ExperienceEntry>) => {
    onChange({
      entries: entries.map((e) => (e.id === id ? { ...e, ...updates } : e)),
    });
  };

  const removeEntry = (id: string) => {
    onChange({
      entries: entries.filter((e) => e.id !== id).map((e, i) => ({ ...e, order: i })),
    });
  };

  return (
    <View>
      {entries.map((entry, index) => (
        <View key={entry.id} style={styles.entryCard}>
          <View style={styles.entryHeader}>
            <Text style={styles.entryIndex}>Position {index + 1}</Text>
            <TouchableOpacity onPress={() => removeEntry(entry.id)}>
              <Ionicons name="trash-outline" size={18} color={Colors.error.DEFAULT} />
            </TouchableOpacity>
          </View>

          <Text style={styles.fieldLabel}>Job Title</Text>
          <TextInput
            style={styles.input}
            value={entry.jobTitle ?? ''}
            onChangeText={(text) => updateEntry(entry.id, { jobTitle: text })}
            placeholder="e.g. Software Engineering Intern"
            placeholderTextColor={Colors.text.tertiary}
          />

          <Text style={styles.fieldLabel}>Company</Text>
          <TextInput
            style={styles.input}
            value={entry.company ?? ''}
            onChangeText={(text) => updateEntry(entry.id, { company: text })}
            placeholder="e.g. Acme Corp"
            placeholderTextColor={Colors.text.tertiary}
          />

          <Text style={styles.fieldLabel}>Location</Text>
          <TextInput
            style={styles.input}
            value={entry.location ?? ''}
            onChangeText={(text) => updateEntry(entry.id, { location: text })}
            placeholder="e.g. San Francisco, CA"
            placeholderTextColor={Colors.text.tertiary}
          />

          <View style={styles.dateRow}>
            <View style={styles.dateField}>
              <Text style={styles.fieldLabel}>Start Date</Text>
              <TextInput
                style={styles.input}
                value={entry.startDate ?? ''}
                onChangeText={(text) => updateEntry(entry.id, { startDate: text })}
                placeholder="YYYY-MM"
                placeholderTextColor={Colors.text.tertiary}
              />
            </View>
            {!entry.isPresent && (
              <View style={styles.dateField}>
                <Text style={styles.fieldLabel}>End Date</Text>
                <TextInput
                  style={styles.input}
                  value={entry.endDate ?? ''}
                  onChangeText={(text) => updateEntry(entry.id, { endDate: text })}
                  placeholder="YYYY-MM"
                  placeholderTextColor={Colors.text.tertiary}
                />
              </View>
            )}
          </View>

          <View style={styles.presentRow}>
            <Text style={styles.fieldLabel}>Currently working here</Text>
            <Switch
              value={entry.isPresent}
              onValueChange={(val) => updateEntry(entry.id, { isPresent: val, endDate: val ? null : entry.endDate })}
              trackColor={{ true: Colors.primary[600] }}
            />
          </View>

          <Text style={styles.fieldLabel}>Description / Achievements</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={entry.description ?? ''}
            onChangeText={(text) => updateEntry(entry.id, { description: text })}
            placeholder="• Describe your key responsibilities and achievements..."
            placeholderTextColor={Colors.text.tertiary}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>
      ))}

      <Button
        title="Add Experience"
        variant="secondary"
        leftIcon={<Ionicons name="add" size={18} color={Colors.primary[600]} />}
        onPress={addEntry}
        fullWidth
      />
    </View>
  );
}

const styles = StyleSheet.create({
  entryCard: {
    backgroundColor: Colors.surface.secondary,
    borderRadius: Radius.md,
    padding: Spacing.base,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.DEFAULT,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  entryIndex: {
    fontFamily: Typography.fontFamily.semiBold,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.primary,
  },
  fieldLabel: {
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
    minHeight: 96,
    textAlignVertical: 'top',
    paddingTop: Spacing.sm,
  },
  dateRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  dateField: { flex: 1 },
  presentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
  },
});
