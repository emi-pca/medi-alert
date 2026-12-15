import type { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, type ScrollViewProps, type ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, layout, spacing } from '../theme';

export function ScreenContainer({ children, style, ...props }: PropsWithChildren<ViewProps>) {
  return <SafeAreaView {...props} style={[styles.safe, style]}>{children}</SafeAreaView>;
}

export function ScreenScroll({ children, contentContainerStyle, ...props }: PropsWithChildren<ScrollViewProps>) {
  return <ScrollView {...props} contentContainerStyle={[styles.content, contentContainerStyle]}>{children}</ScrollView>;
}

export function KeyboardForm({ children, style, ...props }: PropsWithChildren<ViewProps>) {
  return <KeyboardAvoidingView {...props} behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[styles.keyboard, style]}>{children}</KeyboardAvoidingView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: layout.screenPadding, paddingBottom: spacing.xxl },
  keyboard: { flex: 1 },
});
