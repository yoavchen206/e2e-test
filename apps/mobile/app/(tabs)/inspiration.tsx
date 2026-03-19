import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  Modal,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { InspirationItem, InspirationCategory } from '@resumeapp/shared-types';
import { inspirationApi } from '../../lib/api-client';
import { InspirationCard, CategoryFilter } from '../../components/inspiration';
import { LoadingSpinner, EmptyState, Button } from '../../components/ui';
import { Colors, Spacing, Typography } from '../../constants/theme';

export default function InspirationScreen() {
  const queryClient = useQueryClient();
  const [selectedCategory, setSelectedCategory] = useState<InspirationCategory | null>(null);
  const [selectedItem, setSelectedItem] = useState<InspirationItem | null>(null);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    refetch,
    isRefetching,
  } = useInfiniteQuery({
    queryKey: ['inspiration', selectedCategory],
    queryFn: ({ pageParam = 1 }) =>
      inspirationApi.list({ category: selectedCategory ?? undefined, page: pageParam as number, limit: 20 }),
    getNextPageParam: (last) =>
      last.pagination.hasNextPage ? last.pagination.page + 1 : undefined,
    initialPageParam: 1,
  });

  const bookmarkMutation = useMutation({
    mutationFn: ({ id, isSaved }: { id: string; isSaved: boolean }) =>
      isSaved ? inspirationApi.unsave(id) : inspirationApi.save(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inspiration'] });
    },
  });

  const allItems: InspirationItem[] = data?.pages.flatMap((p) => p.items) ?? [];

  const handleBookmark = useCallback(
    (id: string, isSaved: boolean) => {
      bookmarkMutation.mutate({ id, isSaved });
    },
    [bookmarkMutation],
  );

  const handleCategoryChange = (cat: InspirationCategory | null) => {
    setSelectedCategory(cat);
  };

  const renderItem = ({ item, index }: { item: InspirationItem; index: number }) => (
    <View style={[styles.cardWrapper, index % 2 === 0 ? styles.cardLeft : styles.cardRight]}>
      <InspirationCard
        item={item}
        onPress={setSelectedItem}
        onBookmark={handleBookmark}
      />
    </View>
  );

  if (isLoading) return <LoadingSpinner fullScreen />;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Inspiration</Text>
        <Text style={styles.subtitle}>Browse real-world resume examples</Text>
      </View>

      <CategoryFilter selected={selectedCategory} onSelect={handleCategoryChange} />

      <FlatList
        data={allItems}
        keyExtractor={(item) => item.id}
        numColumns={2}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={Colors.primary[600]}
          />
        }
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) fetchNextPage();
        }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          isFetchingNextPage ? (
            <ActivityIndicator color={Colors.primary[600]} style={styles.footer} />
          ) : null
        }
        ListEmptyComponent={
          <EmptyState
            icon="images-outline"
            title="No items found"
            subtitle="Try a different category or check back later."
          />
        }
      />

      {/* Detail Modal */}
      {selectedItem && (
        <Modal
          visible
          animationType="slide"
          onRequestClose={() => setSelectedItem(null)}
        >
          <SafeAreaView style={styles.modalSafe}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setSelectedItem(null)}>
                <Ionicons name="close" size={24} color={Colors.text.primary} />
              </TouchableOpacity>
              <Text style={styles.modalTitle} numberOfLines={1}>
                {selectedItem.title ?? 'Inspiration'}
              </Text>
              <TouchableOpacity
                onPress={() => handleBookmark(selectedItem.id, selectedItem.isSaved)}
              >
                <Ionicons
                  name={selectedItem.isSaved ? 'bookmark' : 'bookmark-outline'}
                  size={22}
                  color={selectedItem.isSaved ? Colors.primary[600] : Colors.text.secondary}
                />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Image
                source={{ uri: selectedItem.imageUrl }}
                style={styles.detailImage}
                contentFit="contain"
              />

              <View style={styles.detailMeta}>
                {selectedItem.description && (
                  <Text style={styles.detailDesc}>{selectedItem.description}</Text>
                )}

                <View style={styles.tags}>
                  {selectedItem.tags.map((tag) => (
                    <View key={tag} style={styles.tag}>
                      <Text style={styles.tagText}>{tag}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </ScrollView>
          </SafeAreaView>
        </Modal>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:      { flex: 1, backgroundColor: Colors.surface.secondary },
  header:    {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.sm,
    backgroundColor: Colors.surface.DEFAULT,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.DEFAULT,
  },
  title: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.xl,
    color: Colors.text.primary,
  },
  subtitle: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  listContent: {
    padding: Spacing.sm,
    flexGrow: 1,
  },
  cardWrapper: {
    width: '50%',
    padding: Spacing.xs,
  },
  cardLeft:  {},
  cardRight: {},
  footer:    { padding: Spacing.lg },
  // Detail modal
  modalSafe: { flex: 1, backgroundColor: Colors.surface.DEFAULT },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.DEFAULT,
  },
  modalTitle: {
    flex: 1,
    fontFamily: Typography.fontFamily.semiBold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    marginHorizontal: Spacing.md,
  },
  detailImage: {
    width: '100%',
    height: 500,
    backgroundColor: Colors.surface.tertiary,
  },
  detailMeta: {
    padding: Spacing.base,
  },
  detailDesc: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.base,
    color: Colors.text.secondary,
    lineHeight: 22,
    marginBottom: Spacing.base,
  },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  tag: {
    backgroundColor: Colors.surface.tertiary,
    borderRadius: 20,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
  },
  tagText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    fontFamily: Typography.fontFamily.medium,
  },
});
