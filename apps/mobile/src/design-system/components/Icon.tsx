import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { colors, sizing } from '../theme';

export const iconNames = {
  add: 'add',
  back: 'chevron-back',
  chart: 'bar-chart-outline',
  check: 'checkmark',
  chevronForward: 'chevron-forward',
  close: 'close',
  home: 'home-outline',
  list: 'list-outline',
  menu: 'menu',
  notifications: 'notifications-outline',
  person: 'person-outline',
  plus: 'add',
  shield: 'shield-outline',
  sparkles: 'sparkles-outline',
  time: 'time-outline',
  medical: 'medkit-outline',
  warning: 'warning-outline',
} as const satisfies Record<string, keyof typeof Ionicons.glyphMap>;

export type IconName = keyof typeof iconNames;
type IoniconProps = ComponentProps<typeof Ionicons>;

type IconProps = Omit<IoniconProps, 'name' | 'color' | 'size'> & {
  name: IconName;
  size?: number;
  color?: string;
  accessibilityLabel?: string;
};

export function Icon({ name, size = sizing.iconMedium, color = colors.text, accessibilityLabel, ...props }: IconProps) {
  return (
    <Ionicons
      {...props}
      name={iconNames[name]}
      size={size}
      color={color}
      accessible={Boolean(accessibilityLabel)}
      accessibilityLabel={accessibilityLabel}
    />
  );
}
