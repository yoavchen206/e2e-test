import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import type { InspirationItem } from '@resumeapp/shared-types';
import { Colors, Radius, Typography, Shadow, Spacing } from '../../constants/theme';

interface InspirationCardProps {
  item: InspirationItem;
  onPress: (item: InspirationItem) => void;
  onBookmark: (id: string, isSaved: boolean) => void;
}

export function InspirationCard({ item, onPress, onBookmark }: InspirationCardProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      style={styles.card}
      onPress={() => onPress(item)}
    >
      <View style={styles.imageWrapper}>
        <Image
          source={{ uri: item.thumbnailUrl }}
          style={styles.image}
          contentFit="cover"
          transition={300}
          placeholder="L6PZfSi_.AyE_3t7t7R**0o#DgR4"
        />
        <TouchableOpacity
          style={styles.bookmarkBtn}
          onPress={() => onBookmark(item.id, item.isSaved)}
          hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
        >
          <Ionicons
            name={item.isSaved ? 'bookmark' : 'bookmark-outline'}
            size={20}
            color={item.isSaved ? Colors.primary[600] : Colors.text.inverse}
          />
        </TouchableOpacity>
      </View>

      {item.title && (
        <View style={styles.meta}>
          <Text style={styles.title} numberOfLines={1}>
            {item.title}
          </Text>
          {item.tags.length > 0 && (
            <View style={styles.tags}>
              {item.tags.slice(0, 2).map((tag) => (
                <View key={tag} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface.DEFAULT,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border.DEFAULT,
    ...Shadow.sm,
  },
  imageWrapper: {
    position: 'relative',
  },
  image: {
    width: '100%',
    aspectRatio: 3 / 4,
    backgroundColor: Colors.surface.tertiary,
  },
  bookmarkBtn: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: {
    padding: Spacing.md,
  },
  title: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.primary,
    marginBottom: 4,
  },
  tags: {
    flexDirection: 'row',
    gap: 4,
    flexWrap: 'wrap',
  },
  tag: {
    backgroundColor: Colors.surface.tertiary,
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  tagText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
    fontFamily: Typography.fontFamily.regular,
  },
});
