import { Logo } from "./Logo";
import { DesktopNav } from "./AppNav";
import { SettingsMenu } from "./SettingsMenu";
import { UserMenu } from "./UserMenu";

export function AppHeader({ name, email, shoppingCount = 0 }: { name: string; email: string; shoppingCount?: number }) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-border/70 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex min-h-16 flex-wrap max-w-6xl items-center justify-between gap-4 px-5">
        <Logo href="/recepten" />
        <nav className="flex items-center gap-2 text-[15px] font-medium">
          <DesktopNav shoppingCount={shoppingCount} />
          <SettingsMenu />
          <UserMenu name={name} email={email} />
        </nav>
      </div>
    </header>
  );
}
