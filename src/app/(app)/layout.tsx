import { ClerkProvider, Show, SignInButton, UserButton } from "@clerk/nextjs";
import Link from "next/link";

// App shell for the landing page, sign-in/up, and signed-in pages. ClerkProvider lives here, not in
// the root layout, so public profile pages don't ship Clerk's JavaScript.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <ClerkProvider appearance={{ variables: { colorPrimary: "#b4532a", colorBackground: "#ffffff", borderRadius: "10px" } }}>
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 sm:px-8">
        <header className="app-header flex items-center justify-between gap-4 py-5">
          <Link href="/" className="app-logo font-serif text-2xl font-semibold tracking-tight">
            BRANDIT
          </Link>
          <nav className="app-nav flex items-center gap-5 text-[15px] sm:gap-7">
            <Link href="/#work" className="hidden text-muted hover:text-ink sm:inline">
              Work
            </Link>
            <Link href="/#about" className="hidden text-muted hover:text-ink sm:inline">
              About
            </Link>
            <Show when="signed-in">
              <Link href="/portal" className="text-muted hover:text-ink">
                My project
              </Link>
              <UserButton />
            </Show>
            <Link href="/#contact" className="rounded-full bg-ink px-5 py-2.5 font-semibold text-bg hover:bg-gold hover:text-white">
              Let&apos;s talk
            </Link>
          </nav>
        </header>
        <main className="flex-1 py-8">{children}</main>
        <footer className="app-footer flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line py-6 text-sm text-muted">
          <span className="font-serif text-ink">BRANDIT</span>
          <span>
            Built and looked after by Kaeden Wellman, in partnership with{" "}
            <a href="https://obmedia.pro/" target="_blank" rel="noopener" className="underline underline-offset-4 hover:text-ink">
              OBmedia
            </a>
          </span>
          <span className="flex-1" />
          <Link href="/terms" className="hover:text-ink">
            Terms
          </Link>
          <Link href="/privacy" className="hover:text-ink">
            Privacy
          </Link>
          <Show when="signed-out">
            <SignInButton forceRedirectUrl="/portal">
              <button className="hover:text-ink">Client login</button>
            </SignInButton>
          </Show>
        </footer>
      </div>
    </ClerkProvider>
  );
}
