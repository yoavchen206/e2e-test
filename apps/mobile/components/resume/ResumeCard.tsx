import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ResumeListItem } from '@resumeapp/shared-types';
import { Colors, Spacing, Radius, Typography, Shadow } from '../../constants/theme';

interface ResumeCardProps {
  resume: ResumeListItem;
  onPress: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onRename: (id: string, currentName: string) => void;
}

export function ResumeCard({
  resume,
  onPress,
  onDuplicate,
  onDelete,
  onRename,
}: ResumeCardProps) {
  const updatedAt = new Date(resume.updatedAt);
  const timeAgo = getTimeAgo(updatedAt);

  const handleMorePress = () => {
    Alert.alert(resume.name, 'What would you like to do?', [
      { text: 'Rename', onPress: () => onRename(resume.id, resume.name) },
      { text: 'Duplicate', onPress: () => onDuplicate(resume.id) },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          Alert.alert('Delete Resume?', 'This can be recovered within 7 days.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: () => onDelete(resume.id) },
          ]),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      style={styles.card}
      onPress={() => onPress(resume.id)}
    >
      {/* Template preview placeholder */}
      <View style={styles.preview}>
        <View style={styles.previewLine} />
        <View style={[styles.previewLine, { width: '65%' }]} />
        <View style={styles.previewDivider} />
        {[0, 1, 2].map((i) => (
          <View key={i} style={[styles.previewLine, { width: `${85 - i * 15}%`, marginTop: 4 }]} />
        ))}
      </View>

      <View style={styles.info}>
        <View style={styles.infoMain}>
          <Text style={styles.name} numberOfLines={1}>{resume.name}</Text>
          <Text style={styles.meta}>Updated {timeAgo}</Text>
        </View>
        <TouchableOpacity onPress={handleMorePress} hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}>
          <Ionicons name="ellipsis-horizontal" size={20} color={Colors.text.tertiary} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

function getTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60_000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface.DEFAULT,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border.DEFAULT,
    overflow: 'hidden',
    ...Shadow.sm,
  },
  preview: {
    backgroundColor: Colors.surface.secondary,
    padding: Spacing.base,
    paddingBottom: Spacing.lg,
    minHeight: 100,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.DEFAULT,
  },
  previewLine: {
    height: 6,
    width: '80%',
    backgroundColor: Colors.border.strong,
    borderRadius: 3,
    marginBottom: 6,
  },
  previewDivider: {
    height: 1,
    backgroundColor: Colors.border.DEFAULT,
    marginVertical: 8,
  },
  info: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
  },
  infoMain: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  name: {
    fontFamily: Typography.fontFamily.semiBold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    marginBottom: 2,
  },
  meta: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
  },
});
