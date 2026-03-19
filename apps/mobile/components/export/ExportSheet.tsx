import React, { useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Share,
  Linking,
} from 'react-native';
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import { Ionicons } from '@expo/vector-icons';
import type { ExportFormat } from '@resumeapp/shared-types';
import { useExportPolling } from '../../hooks/useExportPolling';
import { Colors, Spacing, Radius, Typography } from '../../constants/theme';
import { Button } from '../ui/Button';

interface ExportSheetProps {
  resumeId: string;
  resumeName: string;
  onClose: () => void;
}

export function ExportSheet({ resumeId, resumeName, onClose }: ExportSheetProps) {
  const { job, isPolling, startExport, reset } = useExportPolling();
  const bottomSheetRef = useRef<BottomSheet>(null);

  const handleExport = useCallback(
    async (format: ExportFormat) => {
      reset();
      await startExport(resumeId, format);
    },
    [resumeId, startExport, reset],
  );

  const handleShare = useCallback(async () => {
    if (!job?.fileUrl) return;
    try {
      await Share.share({
        message: `Check out my resume: ${job.fileUrl}`,
        url: job.fileUrl,
        title: job.fileName ?? `${resumeName} Resume`,
      });
    } catch {
      // User cancelled
    }
  }, [job, resumeName]);

  const handleOpen = useCallback(() => {
    if (job?.fileUrl) Linking.openURL(job.fileUrl);
  }, [job]);

  const isLoading = isPolling || job?.status === 'pending' || job?.status === 'processing';
  const isComplete = job?.status === 'complete';
  const isFailed = job?.status === 'failed';

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={0}
      snapPoints={['45%']}
      onClose={onClose}
      enablePanDownToClose
      handleIndicatorStyle={styles.handle}
      backgroundStyle={styles.sheetBg}
    >
      <BottomSheetView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Export Resume</Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={22} color={Colors.text.secondary} />
          </TouchableOpacity>
        </View>

        {!job && !isLoading && (
          <>
            <Text style={styles.subtitle}>
              Choose a format to export <Text style={styles.bold}>{resumeName}</Text>
            </Text>

            <View style={styles.formatRow}>
              <TouchableOpacity
                style={styles.formatCard}
                onPress={() => handleExport('pdf')}
                activeOpacity={0.8}
              >
                <View style={[styles.formatIcon, { backgroundColor: Colors.error.light }]}>
                  <Ionicons name="document-text" size={28} color={Colors.error.DEFAULT} />
                </View>
                <Text style={styles.formatTitle}>PDF</Text>
                <Text style={styles.formatDesc}>Best for applications</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.formatCard}
                onPress={() => handleExport('png')}
                activeOpacity={0.8}
              >
                <View style={[styles.formatIcon, { backgroundColor: Colors.info.light }]}>
                  <Ionicons name="image" size={28} color={Colors.info.DEFAULT} />
                </View>
                <Text style={styles.formatTitle}>PNG Image</Text>
                <Text style={styles.formatDesc}>Share on social media</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {isLoading && (
          <View style={styles.stateContainer}>
            <ActivityIndicator size="large" color={Colors.primary[600]} />
            <Text style={styles.stateTitle}>Generating your resume…</Text>
            <Text style={styles.stateSubtitle}>This usually takes 5–10 seconds</Text>
          </View>
        )}

        {isComplete && (
          <View style={styles.stateContainer}>
            <View style={styles.successIcon}>
              <Ionicons name="checkmark-circle" size={56} color={Colors.success.DEFAULT} />
            </View>
            <Text style={styles.stateTitle}>Ready to share!</Text>
            <Text style={styles.stateSubtitle}>{job?.fileName}</Text>

            <View style={styles.actionRow}>
              <Button
                title="Open"
                variant="secondary"
                leftIcon={<Ionicons name="open-outline" size={18} color={Colors.text.primary} />}
                onPress={handleOpen}
                style={styles.actionBtn}
              />
              <Button
                title="Share"
                leftIcon={<Ionicons name="share-outline" size={18} color={Colors.text.inverse} />}
                onPress={handleShare}
                style={styles.actionBtn}
              />
            </View>

            <TouchableOpacity onPress={reset} style={styles.exportAgainBtn}>
              <Text style={styles.exportAgainText}>Export in another format</Text>
            </TouchableOpacity>
          </View>
        )}

        {isFailed && (
          <View style={styles.stateContainer}>
            <View style={styles.errorIcon}>
              <Ionicons name="warning" size={48} color={Colors.error.DEFAULT} />
            </View>
            <Text style={styles.stateTitle}>Export failed</Text>
            <Text style={styles.stateSubtitle}>
              {job?.errorMessage ?? 'Something went wrong. Please try again.'}
            </Text>
            <Button
              title="Try Again"
              onPress={reset}
              style={{ marginTop: Spacing.lg }}
            />
          </View>
        )}
      </BottomSheetView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheetBg: { backgroundColor: Colors.surface.DEFAULT },
  handle: { backgroundColor: Colors.border.strong, width: 36 },
  container: { flex: 1, padding: Spacing.base },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  title: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.lg,
    color: Colors.text.primary,
  },
  subtitle: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.base,
    color: Colors.text.secondary,
    marginBottom: Spacing.lg,
  },
  bold: { fontFamily: Typography.fontFamily.semiBold, color: Colors.text.primary },
  formatRow: {
    flexDirection: 'row',
    gap: Spacing.base,
  },
  formatCard: {
    flex: 1,
    backgroundColor: Colors.surface.secondary,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border.DEFAULT,
  },
  formatIcon: {
    width: 56,
    height: 56,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  formatTitle: {
    fontFamily: Typography.fontFamily.semiBold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    marginBottom: 2,
  },
  formatDesc: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
    textAlign: 'center',
  },
  stateContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing['2xl'],
  },
  successIcon: { marginBottom: Spacing.base },
  errorIcon:   { marginBottom: Spacing.base },
  stateTitle: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.xl,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  stateSubtitle: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    width: '100%',
  },
  actionBtn: { flex: 1 },
  exportAgainBtn: { marginTop: Spacing.md },
  exportAgainText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    color: Colors.primary[600],
  },
});
