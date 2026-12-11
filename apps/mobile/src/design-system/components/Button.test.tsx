import { fireEvent, render } from "@testing-library/react-native";
import { Button } from "./Button";

describe("Button", () => {
  it("renders its label and invokes onPress", () => {
    const onPress = jest.fn();
    const { getByText } = render(
      <Button label="Continuar" onPress={onPress} />,
    );

    fireEvent.press(getByText("Continuar"));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("does not invoke onPress while disabled", () => {
    const onPress = jest.fn();
    const { getByText } = render(
      <Button label="Continuar" disabled onPress={onPress} />,
    );

    fireEvent.press(getByText("Continuar"));

    expect(onPress).not.toHaveBeenCalled();
  });

  it("supports semantic variants, full width, and loading state", () => {
    const { getByRole, queryByText } = render(
      <Button label="Eliminar" variant="danger" size="sm" fullWidth loading />,
    );

    expect(getByRole("button").props.accessibilityState).toEqual({ disabled: true, busy: true });
    expect(queryByText("Eliminar")).toBeNull();
    expect(getByRole("button")).toBeTruthy();
    const primaryLoading = render(<Button label="Saving" loading />).getByRole("button");
    expect(primaryLoading.props.accessibilityState.busy).toBe(true);
    expect(render(<Button label="Secondary" variant="secondary" />).getByText("Secondary")).toBeTruthy();
    expect(render(<Button label="Danger" variant="danger" />).getByText("Danger")).toBeTruthy();
  });

  it("composes custom styles, accessibility state, and focus handlers", () => {
    const onFocus = jest.fn();
    const onBlur = jest.fn();
    const { getByRole } = render(
      <Button
        label="Continuar"
        fullWidth
        accessibilityState={{ selected: true }}
        onFocus={onFocus}
        onBlur={onBlur}
        style={({ pressed }) => ({ opacity: pressed ? 0.8 : 0.9 })}
      />,
    );
    const button = getByRole("button");

    expect(button.props.accessibilityState).toEqual({ selected: true, disabled: false, busy: false });
    expect(button.props.style).toEqual(expect.arrayContaining([{ opacity: 0.9 }]));
    fireEvent(button, 'focus');
    fireEvent(button, 'blur');
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  it("preserves consumer hitSlop while enforcing the small-button minimum", () => {
    expect(render(<Button label="Default small" size="sm" />).getByRole("button").props.hitSlop).toBe(2);
    expect(render(<Button label="Numeric small" size="sm" hitSlop={5} />).getByRole("button").props.hitSlop).toBe(5);
    const { getByRole: getSmallButton } = render(<Button label="Small" size="sm" hitSlop={{ top: 8, left: 1 }} />);
    expect(getSmallButton("button").props.hitSlop).toEqual({ top: 8, right: 2, bottom: 2, left: 2 });

    const { getByRole: getLargeButton } = render(<Button label="Large" hitSlop={12} />);
    expect(getLargeButton("button").props.hitSlop).toBe(12);
  });
});
