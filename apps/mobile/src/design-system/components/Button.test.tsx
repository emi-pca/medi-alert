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
  });
});
