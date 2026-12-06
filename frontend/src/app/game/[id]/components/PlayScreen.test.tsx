import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ImgHTMLAttributes } from "react";
import PlayScreen from "./PlayScreen";
import { createGame, submitGuess } from "@/services/gameService";
import { readSavedGame, saveGame } from "@/services/gameStorage";

const push = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

jest.mock("next/image", () => ({
  __esModule: true,
  default: ({ alt, src }: ImgHTMLAttributes<HTMLImageElement>) => (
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
        hitCount: 4,
        blowCount: 2,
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

    expect(submitGuess).toHaveBeenCalledWith("game-123", 1, "#A1B2C3");
    const resultDialog = await screen.findByRole("dialog", { name: "あなたが送った回答" });
    expect(resultDialog).toBeInTheDocument();
    expect(within(resultDialog).getByText("4")).toBeInTheDocument();
    expect(within(resultDialog).getByText("2")).toBeInTheDocument();
    expect(saveGame).toHaveBeenCalled();
  });

  it("正解となる回答でも結果件数を表示してから正解画面に進む", async () => {
    (submitGuess as jest.Mock).mockResolvedValue({
      guess: {
        colorCode: "#A1B2C3",
        result: "HIT",
        hitCount: 6,
        blowCount: 0,
      },
      remainingAnswers: 9,
      isCorrect: true,
      answer: "#A1B2C3",
    });

    render(<PlayScreen gameId="game-123" />);

    for (let index = 0; index < 6; index += 1) {
      await userEvent.type(
        screen.getByRole("textbox", { name: `${index + 1}桁目` }),
        "#A1B2C3"[index + 1],
      );
    }
    await userEvent.click(screen.getByRole("button", { name: /回答する/ }));

    const resultDialog = await screen.findByRole("dialog", { name: "あなたが送った回答" });
    expect(within(resultDialog).getByText("6")).toBeInTheDocument();
    expect(within(resultDialog).getByText("0")).toBeInTheDocument();

    await userEvent.click(within(resultDialog).getByRole("button", { name: "続ける" }));
    expect(await screen.findByRole("dialog", { name: "正解！" })).toBeInTheDocument();
  });

  it("回答送信に失敗した場合はエラーを表示して再送信できる", async () => {
    (submitGuess as jest.Mock).mockRejectedValue(new Error("回答を送信できませんでした。"));

    render(<PlayScreen gameId="game-123" />);

    for (let index = 0; index < 6; index += 1) {
      await userEvent.type(
        screen.getByRole("textbox", { name: `${index + 1}桁目` }),
        "#A1B2C3"[index + 1],
      );
    }
    await userEvent.click(screen.getByRole("button", { name: /回答する/ }));

    expect(await screen.findByRole("alert")).toHaveTextContent("回答を送信できませんでした。");
    expect(screen.getByRole("button", { name: /回答する/ })).toBeEnabled();
    expect(screen.queryByRole("dialog", { name: "あなたが送った回答" })).toBeNull();
  });

  it("10回目の不正解後にゲーム終了と正解を表示する", async () => {
    (submitGuess as jest.Mock).mockResolvedValue({
      guess: {
        colorCode: "#FFFFFF",
        result: "MISS",
        hitCount: 0,
        blowCount: 0,
      },
      remainingAnswers: 0,
      isCorrect: false,
      answer: "#A1B2C3",
    });
    (readSavedGame as jest.Mock).mockReturnValue({
      gameId: "game-123",
      guesses: Array.from({ length: 9 }, () => ({
        colorCode: "#FFFFFF",
        result: "MISS",
        hitCount: 0,
        blowCount: 0,
      })),
      remainingAnswers: 1,
      isCorrect: false,
    });

    render(<PlayScreen gameId="game-123" />);

    for (let index = 0; index < 6; index += 1) {
      await userEvent.type(
        screen.getByRole("textbox", { name: `${index + 1}桁目` }),
        "FFFFFF"[index],
      );
    }
    await userEvent.click(screen.getByRole("button", { name: /回答する/ }));

    const resultDialog = await screen.findByRole("dialog", { name: "あなたが送った回答" });
    await userEvent.click(within(resultDialog).getByRole("button", { name: "続ける" }));

    const gameOverDialog = await screen.findByRole("dialog", { name: "ゲーム終了" });
    expect(within(gameOverDialog).getByText("#A1B2C3")).toBeInTheDocument();
  });

  it("ゲーム終了後に新しいゲームを開始する", async () => {
    (createGame as jest.Mock).mockResolvedValue("game-456");
    (readSavedGame as jest.Mock).mockReturnValue({
      gameId: "game-123",
      guesses: [],
      answer: "#A1B2C3",
      remainingAnswers: 0,
      isCorrect: false,
    });

    render(<PlayScreen gameId="game-123" />);

    const gameOverDialog = await screen.findByRole("dialog", { name: "ゲーム終了" });
    await userEvent.click(within(gameOverDialog).getByRole("button", { name: "新しいゲーム" }));

    expect(createGame).toHaveBeenCalled();
    expect(push).toHaveBeenCalledWith("/game/game-456");
  });

  it("新しいゲームの開始に失敗した場合はエラーを表示する", async () => {
    (createGame as jest.Mock).mockRejectedValue(new Error("ゲームを開始できませんでした。"));
    (readSavedGame as jest.Mock).mockReturnValue({
      gameId: "game-123",
      guesses: [],
      answer: "#A1B2C3",
      remainingAnswers: 0,
      isCorrect: false,
    });

    render(<PlayScreen gameId="game-123" />);

    const gameOverDialog = await screen.findByRole("dialog", { name: "ゲーム終了" });
    const newGameButton = within(gameOverDialog).getByRole("button", {
      name: "新しいゲーム",
    });
    await userEvent.click(newGameButton);

    expect(await screen.findByRole("alert")).toHaveTextContent("ゲームを開始できませんでした。");
    expect(newGameButton).toBeEnabled();
  });

  it("保存されたゲームを復元する", () => {
    (readSavedGame as jest.Mock).mockReturnValue({
      gameId: "game-123",
      guesses: [
        {
          colorCode: "#FFFFFF",
          result: "MISS",
          hitCount: 0,
          blowCount: 0,
        },
      ],
      remainingAnswers: 9,
      isCorrect: false,
    });

    render(<PlayScreen gameId="game-123" />);

    expect(screen.getByText("#FFFFFF")).toBeInTheDocument();
  });
});
