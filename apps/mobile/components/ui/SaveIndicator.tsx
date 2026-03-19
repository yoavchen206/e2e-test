import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography } from '../../constants/theme';
import type { SaveStatus } from '../../stores/resumeStore';

interface SaveIndicatorProps {
  status: SaveStatus;
}

export function SaveIndicator({ status }: SaveIndicatorProps) {
  if (status === 'idle') return null;

  return (
    <View style={styles.container}>
      {status === 'saving' && (
        <>
          <ActivityIndicator size="small" color={Colors.text.tertiary} style={styles.icon} />
          <Text style={styles.text}>Saving…</Text>
        </>
      )}
      {status === 'saved' && (
        <>
          <Ionicons name="checkmark-circle" size={14} color={Colors.success.DEFAULT} style={styles.icon} />
          <Text style={[styles.text, styles.saved]}>Saved</Text>
        </>
      )}
      {status === 'pending-offline' && (
        <>
          <Ionicons name="cloud-offline-outline" size={14} color={Colors.warning.DEFAULT} style={styles.icon} />
          <Text style={[styles.text, styles.offline]}>Offline</Text>
        </>
      )}
      {status === 'error' && (
        <>
          <Ionicons name="warning-outline" size={14} color={Colors.error.DEFAULT} style={styles.icon} />
          <Text style={[styles.text, styles.error]}>Conflict</Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: { marginRight: 4 },
  text: {
    fontSize: Typography.fontSize.xs,
    fontFamily: Typography.fontFamily.regular,
    color: Colors.text.tertiary,
  },
  saved:   { color: Colors.success.DEFAULT },
  offline: { color: Colors.warning.DEFAULT },
  error:   { color: Colors.error.DEFAULT },
});
