import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { ResumeListItem } from '@resumeapp/shared-types';
import { resumesApi } from '../../lib/api-client';
import { ResumeCard } from '../../components/resume';
import { EmptyState, Button, LoadingSpinner } from '../../components/ui';
import { useAuthStore } from '../../stores/authStore';
import { Colors, Spacing, Typography } from '../../constants/theme';
import { TEMPLATE_IDS } from '@resumeapp/shared-types';

export default function HomeScreen() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [renameModal, setRenameModal] = useState<{ id: string; name: string } | null>(null);
  const [newName, setNewName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const {
    data,
    isLoading,
    isRefetching,
    refetch,
    error,
  } = useQuery({
    queryKey: ['resumes'],
    queryFn: () => resumesApi.list(),
    enabled: !!user,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => resumesApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['resumes'] }),
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => resumesApi.duplicate(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['resumes'] }),
  });

  const renameMutation = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      resumesApi.update(id, { name }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['resumes'] }),
  });

  const handleCreate = useCallback(async () => {
    setIsCreating(true);
    try {
      const resume = await resumesApi.create({
        name: 'My Resume',
        templateId: TEMPLATE_IDS.MINIMAL_CLASSIC,
      });
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      router.push(`/editor/${resume.id}`);
    } catch {
      Alert.alert('Error', 'Could not create resume. Please try again.');
    } finally {
      setIsCreating(false);
    }
  }, [queryClient]);

  const handlePress = (id: string) => router.push(`/editor/${id}`);

  const handleRename = (id: string, name: string) => {
    setNewName(name);
    setRenameModal({ id, name });
  };

  const submitRename = () => {
    if (!renameModal || !newName.trim()) return;
    renameMutation.mutate({ id: renameModal.id, name: newName.trim() });
    setRenameModal(null);
  };

  const resumes: ResumeListItem[] = data?.items ?? [];

  if (isLoading) return <LoadingSpinner fullScreen />;

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>
            {getGreeting()}, {user?.displayName?.split(' ')[0] ?? 'there'} 👋
          </Text>
          <Text style={styles.subtitle}>
            {resumes.length === 0 ? 'Create your first resume' : `${resumes.length} resume${resumes.length === 1 ? '' : 's'}`}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.createBtn}
          onPress={handleCreate}
          disabled={isCreating}
        >
          <Ionicons name="add" size={24} color={Colors.text.inverse} />
        </TouchableOpacity>
      </View>

      {/* Resume list */}
      <FlatList
        data={resumes}
        keyExtractor={(r) => r.id}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={Colors.primary[600]}
          />
        }
        renderItem={({ item }) => (
          <View style={styles.cardWrapper}>
            <ResumeCard
              resume={item}
              onPress={handlePress}
              onDuplicate={(id) => duplicateMutation.mutate(id)}
              onDelete={(id) => deleteMutation.mutate(id)}
              onRename={handleRename}
            />
          </View>
        )}
        ListEmptyComponent={
          <EmptyState
            icon="document-text-outline"
            title="No resumes yet"
            subtitle="Create your first resume and start building your career story."
            actionLabel="Create Resume"
            onAction={handleCreate}
          />
        }
      />

      {/* Rename modal */}
      <Modal
        visible={!!renameModal}
        transparent
        animationType="fade"
        onRequestClose={() => setRenameModal(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Rename Resume</Text>
            <TextInput
              style={styles.modalInput}
              value={newName}
              onChangeText={setNewName}
              autoFocus
              placeholder="Resume name..."
              placeholderTextColor={Colors.text.tertiary}
            />
            <View style={styles.modalActions}>
              <Button title="Cancel" variant="ghost" onPress={() => setRenameModal(null)} />
              <Button title="Save" onPress={submitRename} />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

const styles = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: Colors.surface.secondary },
  header:  {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.md,
    backgroundColor: Colors.surface.DEFAULT,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.DEFAULT,
  },
  greeting: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.xl,
    color: Colors.text.primary,
  },
  subtitle: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  createBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.primary[600],
    alignItems: 'center', justifyContent: 'center',
  },
  listContent: {
    padding: Spacing.base,
    flexGrow: 1,
  },
  columnWrapper: {
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  cardWrapper: { flex: 1 },
  // Modal
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center', justifyContent: 'center',
  },
  modalCard: {
    width: '80%',
    backgroundColor: Colors.surface.DEFAULT,
    borderRadius: 16,
    padding: Spacing['2xl'],
  },
  modalTitle: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.lg,
    color: Colors.text.primary,
    marginBottom: Spacing.base,
  },
  modalInput: {
    borderWidth: 1, borderColor: Colors.border.DEFAULT,
    borderRadius: 10, paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    marginBottom: Spacing.base,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.sm,
  },
});
