import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Typography } from '../../constants/theme';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface SectionAccordionProps {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  isComplete?: boolean;
  children: React.ReactNode;
  defaultExpanded?: boolean;
}

export function SectionAccordion({
  title,
  icon,
  isComplete = false,
  children,
  defaultExpanded = false,
}: SectionAccordionProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const rotateAnim = useRef(new Animated.Value(defaultExpanded ? 1 : 0)).current;

  const toggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    Animated.spring(rotateAnim, {
      toValue: expanded ? 0 : 1,
      useNativeDriver: true,
      tension: 80,
      friction: 12,
    }).start();
    setExpanded((prev) => !prev);
  };

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  return (
    <View style={styles.container}>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={toggle}
        style={styles.header}
      >
        <View style={styles.headerLeft}>
          <View style={[styles.iconBg, isComplete && styles.iconBgComplete]}>
            <Ionicons
              name={icon}
              size={18}
              color={isComplete ? Colors.success.DEFAULT : Colors.primary[600]}
            />
          </View>
          <Text style={styles.title}>{title}</Text>
        </View>

        <View style={styles.headerRight}>
          {isComplete && (
            <Ionicons
              name="checkmark-circle"
              size={16}
              color={Colors.success.DEFAULT}
              style={{ marginRight: 6 }}
            />
          )}
          <Animated.View style={{ transform: [{ rotate }] }}>
            <Ionicons name="chevron-down" size={18} color={Colors.text.secondary} />
          </Animated.View>
        </View>
      </TouchableOpacity>

      {expanded && <View style={styles.content}>{children}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface.DEFAULT,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border.DEFAULT,
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.base,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBg: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    backgroundColor: Colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  iconBgComplete: {
    backgroundColor: Colors.success.light,
  },
  title: {
    fontFamily: Typography.fontFamily.semiBold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
  },
  content: {
    padding: Spacing.base,
    paddingTop: 0,
    borderTopWidth: 1,
    borderTopColor: Colors.border.DEFAULT,
    paddingVertical: Spacing.base,
  },
});
