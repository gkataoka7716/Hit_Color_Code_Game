import { render, screen } from "@testing-library/react";
import AppHeader from "./AppHeader";

describe("AppHeader", () => {
  it("ブランド名を表示する", () => {
    render(<AppHeader />);

    expect(screen.getByLabelText("Color Guess")).toBeInTheDocument();
  });

  it("指定時はホームへのリンクを表示する", () => {
    render(<AppHeader showHomeLink />);

    expect(screen.getByRole("link", { name: "ホームに戻る" })).toHaveAttribute(
      "href",
      "/home",
    );
  });
});
