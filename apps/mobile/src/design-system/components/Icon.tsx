import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { colors, sizing } from '../theme';

export const iconNames = {
  add: 'add',
  back: 'chevron-back',
  chart: 'bar-chart-outline',
  check: 'checkmark',
  checkmark: 'checkmark',
  chevronForward: 'chevron-forward',
  chevronDown: 'chevron-down',
  close: 'close',
  home: 'home-outline',
  list: 'list-outline',
  lockClosed: 'lock-closed-outline',
  lockOpen: 'lock-open-outline',
  eye: 'eye-outline',
  eyeOff: 'eye-off-outline',
  mail: 'mail-outline',
  menu: 'menu',
  notifications: 'notifications-outline',
  person: 'person-outline',
  plus: 'add',
  shield: 'shield-outline',
  shieldCheck: 'shield-checkmark-outline',
  personAdd: 'person-add-outline',
  scan: 'scan-outline',
  sparkles: 'sparkles-outline',
  time: 'time-outline',
  medical: 'medkit-outline',
  warning: 'warning-outline',
} as const satisfies Record<string, keyof typeof Ionicons.glyphMap>;

export type IconName = keyof typeof iconNames;
type IoniconProps = ComponentProps<typeof Ionicons>;

export type IconProps = Omit<IoniconProps, 'name' | 'color' | 'size' | 'accessible' | 'accessibilityLabel'> & {
  name: IconName;
  size?: number;
  color?: string;
  accessibilityLabel?: string;
  accessible?: boolean;
};

export function Icon({ name, size = sizing.iconMedium, color = colors.text, accessibilityLabel, accessible, ...props }: IconProps) {
  return (
    <Ionicons
      {...props}
      name={iconNames[name]}
      size={size}
      color={color}
      accessible={accessible ?? Boolean(accessibilityLabel)}
      accessibilityLabel={accessibilityLabel}
    />
  );
}
