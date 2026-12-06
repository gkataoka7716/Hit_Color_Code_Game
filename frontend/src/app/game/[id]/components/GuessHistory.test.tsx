import { render, screen } from "@testing-library/react";
import GuessHistory from "./GuessHistory";

describe("GuessHistory", () => {
  it("回答履歴がない場合は案内を表示する", () => {
    render(<GuessHistory guesses={[]} />);

    expect(
      screen.getByText("回答すると、ここに履歴が表示されます。"),
    ).toBeInTheDocument();
  });

  it("回答履歴を新しい順に表示する", () => {
    render(
      <GuessHistory
        guesses={[
          {
            colorCode: "#A1B2C3",
            result: "MISS",
            hitPositions: [],
            blowPositions: [],
          },
          {
            colorCode: "#FFFFFF",
            result: "BLOW",
            hitPositions: [0],
            blowPositions: [1],
          },
        ]}
      />,
    );

    const rows = screen.getAllByRole("listitem");

    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent("#FFFFFF");
    expect(rows[0]).toHaveTextContent("HIT 1 / BLOW 1");
    expect(rows[0]).toHaveTextContent("2回目");
    expect(rows[1]).toHaveTextContent("#A1B2C3");
  });
});
