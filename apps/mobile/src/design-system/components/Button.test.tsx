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
});
