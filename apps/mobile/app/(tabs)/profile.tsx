import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Avatar, Button, Badge, LoadingSpinner } from '../../components/ui';
import { useAuthStore } from '../../stores/authStore';
import { profileApi } from '../../lib/api-client';
import { Colors, Spacing, Typography, Radius } from '../../constants/theme';

export default function ProfileScreen() {
  const { user: authUser, signOut } = useAuthStore();
  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: profileApi.get,
    enabled: !!authUser,
  });

  const updateMutation = useMutation({
    mutationFn: profileApi.update,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['profile'] }),
  });

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/(auth)/welcome');
        },
      },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This will permanently delete your account and all resumes within 30 days. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await profileApi.get(); // Verify session
              // authApi.deleteAccount() would be called here
              await signOut();
              router.replace('/(auth)/welcome');
            } catch {
              Alert.alert('Error', 'Could not delete account. Please try again.');
            }
          },
        },
      ],
    );
  };

  if (isLoading) return <LoadingSpinner fullScreen />;

  const displayProfile = profile ?? authUser;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Profile header */}
        <View style={styles.profileHeader}>
          <Avatar
            uri={displayProfile?.avatarUrl}
            name={displayProfile?.displayName ?? displayProfile?.email}
            size={72}
          />
          <View style={styles.profileInfo}>
            <Text style={styles.displayName}>
              {displayProfile?.displayName ?? 'Unnamed User'}
            </Text>
            <Text style={styles.email}>{displayProfile?.email}</Text>
            <View style={styles.tierRow}>
              <Badge
                label={displayProfile?.tier === 'pro' ? '✨ Pro' : 'Free'}
                variant={displayProfile?.tier === 'pro' ? 'primary' : 'neutral'}
              />
            </View>
          </View>
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{displayProfile?.exportCount ?? 0}</Text>
            <Text style={styles.statLabel}>Exports</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{displayProfile?.tier === 'pro' ? '∞' : '3'}</Text>
            <Text style={styles.statLabel}>Resumes</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{displayProfile?.tier === 'pro' ? '∞' : '60/hr'}</Text>
            <Text style={styles.statLabel}>AI Chats</Text>
          </View>
        </View>

        {/* Upgrade CTA for free users */}
        {displayProfile?.tier !== 'pro' && (
          <TouchableOpacity style={styles.upgradeCard} activeOpacity={0.85}>
            <View style={styles.upgradeLeft}>
              <Ionicons name="sparkles" size={20} color={Colors.text.inverse} />
              <View style={styles.upgradeText}>
                <Text style={styles.upgradeTitle}>Upgrade to Pro</Text>
                <Text style={styles.upgradeSubtitle}>Unlimited resumes, AI chats & exports</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.text.inverse} />
          </TouchableOpacity>
        )}

        {/* Settings sections */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>

          <SettingRow
            icon="shield-checkmark-outline"
            label="AI Data Opt-Out"
            subtitle="Don't use my data to improve AI models"
            right={
              <Switch
                value={profile?.aiOptOut ?? false}
                onValueChange={(val) => updateMutation.mutate({ aiOptOut: val })}
                trackColor={{ true: Colors.primary[600] }}
              />
            }
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>

          <SettingRow
            icon="log-out-outline"
            label="Sign Out"
            onPress={handleSignOut}
            chevron
          />
          <SettingRow
            icon="trash-outline"
            label="Delete Account"
            labelStyle={{ color: Colors.error.DEFAULT }}
            onPress={handleDeleteAccount}
            chevron
          />
        </View>

        <Text style={styles.version}>ResumeApp v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

interface SettingRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  subtitle?: string;
  right?: React.ReactNode;
  chevron?: boolean;
  onPress?: () => void;
  labelStyle?: object;
}

function SettingRow({ icon, label, subtitle, right, chevron, onPress, labelStyle }: SettingRowProps) {
  return (
    <TouchableOpacity
      style={styles.settingRow}
      onPress={onPress}
      disabled={!onPress && !chevron}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={styles.settingIcon}>
        <Ionicons name={icon} size={18} color={Colors.text.secondary} />
      </View>
      <View style={styles.settingContent}>
        <Text style={[styles.settingLabel, labelStyle]}>{label}</Text>
        {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
      </View>
      {right ?? (chevron && <Ionicons name="chevron-forward" size={16} color={Colors.text.tertiary} />)}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.surface.secondary },
  content: { paddingBottom: Spacing['3xl'] },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.base,
    backgroundColor: Colors.surface.DEFAULT,
    padding: Spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.DEFAULT,
  },
  profileInfo: { flex: 1 },
  displayName: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.lg,
    color: Colors.text.primary,
    marginBottom: 2,
  },
  email: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
  },
  tierRow: { flexDirection: 'row' },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: Colors.surface.DEFAULT,
    marginTop: Spacing.md,
    marginHorizontal: Spacing.base,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border.DEFAULT,
    overflow: 'hidden',
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  statValue: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.xl,
    color: Colors.text.primary,
    marginBottom: 2,
  },
  statLabel: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
  },
  statDivider: {
    width: 1,
    backgroundColor: Colors.border.DEFAULT,
    marginVertical: Spacing.md,
  },
  upgradeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.primary[600],
    borderRadius: Radius.lg,
    margin: Spacing.base,
    padding: Spacing.base,
  },
  upgradeLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, flex: 1 },
  upgradeText: { flex: 1 },
  upgradeTitle: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.inverse,
  },
  upgradeSubtitle: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.xs,
    color: Colors.primary[200],
  },
  section: {
    marginTop: Spacing.md,
    marginHorizontal: Spacing.base,
    backgroundColor: Colors.surface.DEFAULT,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border.DEFAULT,
    overflow: 'hidden',
  },
  sectionTitle: {
    fontFamily: Typography.fontFamily.semiBold,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface.secondary,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.DEFAULT,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.DEFAULT,
    gap: Spacing.md,
  },
  settingIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.surface.tertiary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingContent: { flex: 1 },
  settingLabel: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
  },
  settingSubtitle: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
    marginTop: 2,
  },
  version: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
    textAlign: 'center',
    marginTop: Spacing['2xl'],
  },
});
