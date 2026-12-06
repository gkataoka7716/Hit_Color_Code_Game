import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import HomeScreen from "./HomeScreen";
import { createGame } from "@/services/gameService";
import { readSavedGame } from "@/services/gameStorage";

const push = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

jest.mock("@/services/gameService", () => ({
  createGame: jest.fn(),
}));

jest.mock("@/services/gameStorage", () => ({
  readSavedGame: jest.fn(),
}));

describe("HomeScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (readSavedGame as jest.Mock).mockReturnValue(null);
  });

  it("ゲーム開始で新しいゲーム画面へ遷移する", async () => {
    (createGame as jest.Mock).mockResolvedValue("game-123");

    render(<HomeScreen />);
    await userEvent.click(screen.getByRole("button", { name: "ゲームスタート" }));

    expect(push).toHaveBeenCalledWith("/game/game-123");
  });

  it("保存された続行可能なゲームを表示する", () => {
    (readSavedGame as jest.Mock).mockReturnValue({
      gameId: "saved-game",
      guesses: [],
      remainingAnswers: 10,
      isCorrect: false,
    });

    render(<HomeScreen />);

    expect(screen.getByRole("button", { name: "続きから遊ぶ" })).toBeInTheDocument();
  });

  it("ゲーム開始に失敗した場合はエラーを表示する", async () => {
    (createGame as jest.Mock).mockRejectedValue(new Error("通信に失敗しました。"));

    render(<HomeScreen />);
    await userEvent.click(screen.getByRole("button", { name: "ゲームスタート" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("通信に失敗しました");
  });
});
