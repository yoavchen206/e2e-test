import React from 'react';
import { View, StyleSheet, type ViewProps } from 'react-native';
import { Colors, Radius, Shadow } from '../../constants/theme';

interface CardProps extends ViewProps {
  elevated?: boolean;
  noPadding?: boolean;
}

export function Card({ elevated = false, noPadding = false, style, children, ...rest }: CardProps) {
  return (
    <View
      style={[
        styles.card,
        !noPadding && styles.padding,
        elevated && Shadow.md,
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface.DEFAULT,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border.DEFAULT,
  },
  padding: {
    padding: 16,
  },
});
