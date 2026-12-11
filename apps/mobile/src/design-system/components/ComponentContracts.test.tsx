import * as React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { Text as NativeText } from 'react-native';
import { AppText } from './AppText';
import { Avatar } from './Avatar';
import { Badge } from './Badge';
import { IconButton } from './IconButton';
import { Icon } from './Icon';
import { ListRow } from './ListRow';
import { LoadingSkeleton } from './LoadingSkeleton';
import { SegmentedControl } from './SegmentedControl';
import { SelectTile } from './SelectTile';
import { Switch } from './Switch';
import { TabBar } from './TabBar';
import { TextField } from './TextField';
import { TopBar } from './TopBar';
import { StateView } from './StateView';
import { Surface } from './Surface';
import { KeyboardForm, ScreenContainer, ScreenScroll } from '../layouts/Screen';

const mockReact = React;
const mockNativeText = NativeText;
type MockIconProps = React.ComponentProps<typeof NativeText> & { name: string };

jest.mock('@expo/vector-icons', () => {
  return { Ionicons: (props: MockIconProps) => mockReact.createElement(mockNativeText, props, props.name) };
});

describe('Design System component contracts', () => {
  it('renders decorative and meaningful icons with their accessibility contract', () => {
    const { getByTestId } = render(<><Icon name="add" testID="decorative" /><Icon name="medical" accessibilityLabel="Emergency" testID="meaningful" /></>);
    expect(getByTestId('meaningful').props.accessible).toBe(true);
    expect(getByTestId('meaningful').props.accessibilityLabel).toBe('Emergency');
    expect(getByTestId('decorative').props.accessible).toBe(false);
  });

  it('covers avatar sizes and list row composition branches', () => {
    const { getByText } = render(<>
      <Avatar initials="SM" size="sm" /><Avatar initials="LG" size="lg" />
      <ListRow label="With details" description="Description" trailing={<AppText>Action</AppText>} />
      <ListRow label="Without details" />
    </>);
    expect(getByText('SM')).toBeTruthy();
    expect(getByText('LG')).toBeTruthy();
    expect(getByText('Description')).toBeTruthy();
    expect(getByText('Action')).toBeTruthy();
  });

  it('emits selection changes from controls', () => {
    const onSegment = jest.fn();
    const onSelect = jest.fn();
    const onToggle = jest.fn();
    const { getByRole, getByText } = render(<>
      <SegmentedControl options={['One', 'Two']} value="One" onChange={onSegment} />
      <SelectTile label="Choice" onPress={onSelect} />
      <SelectTile label="Selected choice" selected />
      <Switch checked={false} accessibilityLabel="Notifications" onChange={onToggle} />
      <Switch checked tone="ok" disabled accessibilityLabel="Disabled notifications" onChange={onToggle} />
    </>);

    fireEvent.press(getByRole('tab', { name: 'Two' }));
    fireEvent.press(getByText('Choice'));
    fireEvent.press(getByRole('switch', { name: 'Notifications' }));

    expect(onSegment).toHaveBeenCalledWith('Two');
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onToggle).toHaveBeenCalledWith(true);
  });

  it('supports text field customization and accessible error communication', () => {
    const { getByLabelText, getByRole } = render(<TextField label="Email" placeholder="Email" placeholderTextColor="#123456" style={{ opacity: 0.8 }} error="Invalid email" />);
    const input = getByLabelText('Email');

    expect(input.props.placeholderTextColor).toBe('#123456');
    expect(input.props.style).toEqual(expect.arrayContaining([{ opacity: 0.8 }]));
    expect(getByRole('alert').props.children).toBe('Invalid email');
  });

  it('renders hint, large, and disabled text field states', () => {
    const { getByLabelText, getByText } = render(<TextField label="Notes" hint="Optional" large editable={false} />);
    expect(getByLabelText('Notes').props.accessibilityState).toEqual({ disabled: true });
    expect(getByText('Optional')).toBeTruthy();
  });

  it('renders neutral feedback and composition primitives', () => {
    const onPress = jest.fn();
    const { getByLabelText, getByText } = render(<>
      <Avatar initials="MA" />
      <Badge label="Brand" tone="brand" /><Badge label="SOS" tone="sos" /><Badge label="Warn" tone="warn" /><Badge label="OK" tone="ok" /><Badge label="Ink" />
      <IconButton accessibilityLabel="Close" onPress={onPress}><Icon name="close" /></IconButton>
      <Surface><AppText>Surface content</AppText></Surface>
      <StateView title="Error" description="Try again" tone="error" primary={{ label: 'Retry', onPress }} secondary={{ label: 'Cancel', onPress }} />
      <StateView title="Success" tone="success" primary={{ label: 'Continue', onPress }} />
    </>);

    fireEvent.press(getByLabelText('Close'));
    fireEvent.press(getByText('Retry'));
    expect(onPress).toHaveBeenCalledTimes(2);
    expect(getByLabelText('Avatar MA')).toBeTruthy();
    expect(getByText('Surface content')).toBeTruthy();
  });

  it('provides reusable screen layout boundaries', () => {
    const { getByText } = render(<ScreenContainer><ScreenScroll contentContainerStyle={{ padding: 4 }}><KeyboardForm><AppText>Form</AppText></KeyboardForm></ScreenScroll></ScreenContainer>);
    expect(getByText('Form')).toBeTruthy();
  });

  it('avoids announcing decorative skeletons and supports an explicit loading label', () => {
    const { queryByRole, getByLabelText } = render(<><LoadingSkeleton /><LoadingSkeleton accessible accessibilityLabel="Loading profile" /></>);
    expect(queryByRole('progressbar')).toBeTruthy();
    expect(getByLabelText('Loading profile')).toBeTruthy();
  });

  it('uses stable ids for tab navigation and accepts long top bar titles', () => {
    const onSelect = jest.fn();
    const { getByRole, getByText } = render(<>
      <TabBar items={[{ id: 'home', label: 'Inicio', icon: 'home' }, { id: 'profile', label: 'Perfil', icon: 'person' }]} selectedId="home" onSelect={onSelect} />
      <TopBar title="A very long title that should wrap safely" onBack={jest.fn()} backAccessibilityLabel="Back" />
      <ListRow label="Records" onPress={jest.fn()} />
      <TopBar title="Short" large right={<Icon name="close" />} />
      <AppText>Content</AppText>
    </>);

    fireEvent.press(getByRole('tab', { name: 'Perfil' }));
    fireEvent.press(getByRole('button', { name: 'Back' }));
    fireEvent.press(getByRole('button', { name: 'Records' }));

    expect(onSelect).toHaveBeenCalledWith('profile');
    expect(getByText('A very long title that should wrap safely')).toBeTruthy();
  });
});
