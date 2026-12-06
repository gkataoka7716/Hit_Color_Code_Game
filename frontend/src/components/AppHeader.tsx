import { Home, Palette } from "lucide-react";
import Link from "next/link";

export default function AppHeader({ showHomeLink = false }: { showHomeLink?: boolean }) {
  return (
    <header className="app-header">
      <Link className="brand" href="/home" aria-label="Color Guess ホーム">
        <Palette aria-hidden="true" />
        <span>Color Guess</span>
      </Link>
      {showHomeLink && (
        <Link className="home-link" href="/home">
          <Home aria-hidden="true" size={17} />
          <span>ホームに戻る</span>
        </Link>
      )}
    </header>
  );
}