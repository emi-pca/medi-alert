import { render } from '@testing-library/react-native';
import { AppText } from './AppText';

describe('AppText', () => {
  it('applies the selected typography variant and semantic tone', () => {
    const { getByText } = render(<AppText variant="headline" tone="textMuted">Aviso</AppText>);
    const text = getByText('Aviso');

    expect(text.props.style).toEqual(expect.arrayContaining([
      expect.objectContaining({ fontSize: 17, fontWeight: '600' }),
      expect.objectContaining({ color: '#617285' }),
    ]));
  });
});
