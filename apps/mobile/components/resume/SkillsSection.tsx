import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { SkillsContent } from '@resumeapp/shared-types';
import { Colors, Spacing, Radius, Typography } from '../../constants/theme';

interface SkillsSectionProps {
  value: SkillsContent;
  onChange: (content: SkillsContent) => void;
}

export function SkillsSection({ value, onChange }: SkillsSectionProps) {
  const [inputText, setInputText] = useState('');
  const tags = value.tags ?? [];

  const addTag = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || tags.includes(trimmed)) return;
    onChange({ tags: [...tags, trimmed] });
    setInputText('');
  };

  const removeTag = (tag: string) => {
    onChange({ tags: tags.filter((t) => t !== tag) });
  };

  const handleSubmitEditing = () => {
    // Handle comma-separated entries
    const parts = inputText.split(',').map((s) => s.trim()).filter(Boolean);
    const unique = parts.filter((p) => !tags.includes(p));
    if (unique.length > 0) {
      onChange({ tags: [...tags, ...unique] });
    }
    setInputText('');
  };

  return (
    <View>
      <Text style={styles.hint}>
        Add skills and press Enter, or separate with commas
      </Text>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={inputText}
          onChangeText={setInputText}
          placeholder="e.g. TypeScript, React Native, Node.js"
          placeholderTextColor={Colors.text.tertiary}
          onSubmitEditing={handleSubmitEditing}
          returnKeyType="done"
        />
        <TouchableOpacity onPress={() => addTag(inputText)} style={styles.addBtn}>
          <Ionicons name="add" size={22} color={Colors.text.inverse} />
        </TouchableOpacity>
      </View>

      <View style={styles.tagsContainer}>
        {tags.map((tag) => (
          <View key={tag} style={styles.tag}>
            <Text style={styles.tagText}>{tag}</Text>
            <TouchableOpacity
              onPress={() => removeTag(tag)}
              hitSlop={{ top: 6, right: 6, bottom: 6, left: 6 }}
            >
              <Ionicons name="close" size={14} color={Colors.primary[700]} />
            </TouchableOpacity>
          </View>
        ))}
      </View>

      {tags.length === 0 && (
        <Text style={styles.empty}>No skills added yet. Add at least 3–5 key skills.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  hint: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
    marginBottom: Spacing.sm,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.base,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border.DEFAULT,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    backgroundColor: Colors.surface.DEFAULT,
    minHeight: 44,
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.primary[600],
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary[100],
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    gap: 6,
  },
  tagText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    color: Colors.primary[700],
  },
  empty: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    textAlign: 'center',
    marginTop: Spacing.md,
  },
});
