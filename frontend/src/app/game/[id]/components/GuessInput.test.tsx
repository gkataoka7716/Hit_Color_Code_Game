import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import GuessInput from "./GuessInput";

describe("GuessInput", () => {
  it.each([
    "g",
    "!",
  ])("無効な文字 %s は入力欄に反映しない", async (character) => {
    const onChange = jest.fn();
    render(
      <GuessInput digits={["", "", "", "", "", ""]} onChange={onChange} disabled={false} />,
    );

    await userEvent.type(screen.getByRole("textbox", { name: "1桁目" }), character);

    expect(screen.getByRole("textbox", { name: "1桁目" })).toHaveValue("");
  });

  it("英小文字を大文字に正規化する", async () => {
    const onChange = jest.fn();
    render(
      <GuessInput digits={["", "", "", "", "", ""]} onChange={onChange} disabled={false} />,
    );

    await userEvent.type(screen.getByRole("textbox", { name: "1桁目" }), "a");

    expect(onChange).toHaveBeenCalledWith(["A", "", "", "", "", ""]);
  });

  it("#付きのカラーコードを貼り付ける", async () => {
    const onChange = jest.fn();
    render(
      <GuessInput digits={["", "", "", "", "", ""]} onChange={onChange} disabled={false} />,
    );

    await userEvent.click(screen.getByRole("textbox", { name: "1桁目" }));
    await userEvent.paste("#a1b2c3");

    expect(onChange).toHaveBeenCalledWith(["A", "1", "B", "2", "C", "3"]);
  });
});
