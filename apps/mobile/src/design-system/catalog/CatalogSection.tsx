import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/design-system/components/AppText';
import { spacing } from '@/design-system/tokens';

export function CatalogSection({ title, children }: PropsWithChildren<{ title: string }>) {
  return <View style={styles.section}><AppText variant="title2">{title}</AppText>{children}</View>;
}

const styles = StyleSheet.create({ section: { gap: spacing.md } });
