import { Palette } from "lucide-react";
import Link from "next/link";

export default function AppHeader({ remaining }: { remaining?: number }) {
  return (
    <header className="app-header">
      <Link className="brand" href="/" aria-label="Color Guess ホーム">
        <Palette aria-hidden="true" />
        <span>Color Guess</span>
      </Link>
      {remaining !== undefined && (
        <span className="remaining-count">残り回数: {remaining}</span>
      )}
    </header>
  );
}