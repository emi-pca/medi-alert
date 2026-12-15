import { primitiveColors, semanticColors } from './tokens';

function relativeLuminance(hex: string) {
  const channels = [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255);
  const linear = channels.map((channel) => channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(foreground: string, background: string) {
  const foregroundLuminance = relativeLuminance(foreground);
  const backgroundLuminance = relativeLuminance(background);
  return (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) / (Math.min(foregroundLuminance, backgroundLuminance) + 0.05);
}

describe('accessible semantic color contracts', () => {
  it.each([
    ['primary action text', primitiveColors.white, semanticColors.primaryAction],
    ['secondary text', semanticColors.textSecondary, semanticColors.surface],
    ['placeholder text', semanticColors.placeholder, semanticColors.surface],
    ['inactive tab text', semanticColors.tabInactive, semanticColors.surface],
    ['text on inverse surfaces', semanticColors.textOnInverse, semanticColors.inverseSurface],
    ['secondary text on inverse surfaces', semanticColors.textOnInverseMuted, semanticColors.inverseSurface],
    ['actions on inverse surfaces', semanticColors.actionOnInverse, semanticColors.inverseSurface],
  ])('keeps %s at WCAG AA contrast', (_name, foreground, background) => {
    expect(contrastRatio(foreground, background)).toBeGreaterThanOrEqual(4.5);
  });
});
