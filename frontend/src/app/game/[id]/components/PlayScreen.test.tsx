import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ImgHTMLAttributes } from "react";
import PlayScreen from "./PlayScreen";
import { submitGuess } from "@/services/gameService";
import { readSavedGame, saveGame } from "@/services/gameStorage";

const push = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

jest.mock("next/image", () => ({
  __esModule: true,
  default: ({ alt, src, ...props }: ImgHTMLAttributes) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} src={typeof src === "string" ? src : undefined} />
  ),
}));

jest.mock("@/services/gameService", () => ({
  createGame: jest.fn(),
  submitGuess: jest.fn(),
}));

jest.mock("@/services/gameStorage", () => ({
  readSavedGame: jest.fn(),
  saveGame: jest.fn(),
}));

describe("PlayScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (readSavedGame as jest.Mock).mockReturnValue(null);
  });

  it("回答を送信して履歴と結果を表示する", async () => {
    (submitGuess as jest.Mock).mockResolvedValue({
      guess: {
        colorCode: "#A1B2C3",
        result: "BLOW",
        hitPositions: [0, 2, 3, 4],
        blowPositions: [1, 5],
      },
      remainingAnswers: 9,
      isCorrect: false,
      answer: undefined,
    });

    render(<PlayScreen gameId="game-123" />);

    for (let index = 0; index < 6; index += 1) {
      await userEvent.type(
        screen.getByRole("textbox", { name: `${index + 1}桁目` }),
        "#A1B2C3"[index + 1],
      );
    }
    await userEvent.click(screen.getByRole("button", { name: /回答する/ }));

    expect(submitGuess).toHaveBeenCalledWith(
      "game-123",
      1,
      "#A1B2C3",
    );
    expect(await screen.findByRole("dialog", { name: "あなたが送った回答" })).toBeInTheDocument();
    expect(saveGame).toHaveBeenCalled();
  });

  it("保存されたゲームを復元する", () => {
    (readSavedGame as jest.Mock).mockReturnValue({
      gameId: "game-123",
      guesses: [
        {
          colorCode: "#FFFFFF",
          result: "MISS",
          hitPositions: [],
          blowPositions: [],
        },
      ],
      remainingAnswers: 9,
      isCorrect: false,
    });

    render(<PlayScreen gameId="game-123" />);

    expect(screen.getByText("#FFFFFF")).toBeInTheDocument();
  });
});
