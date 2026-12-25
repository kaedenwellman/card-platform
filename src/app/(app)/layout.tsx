import { ClerkProvider, Show, SignInButton, UserButton } from "@clerk/nextjs";
import Link from "next/link";

// App shell for the landing page, sign-in/up, and signed-in pages. ClerkProvider lives here, not in
// the root layout, so public profile pages don't ship Clerk's JavaScript.

// The login button at the top: big, filled and plain so clients can't miss it.
const topButton =
  "inline-flex min-h-12 items-center justify-center whitespace-nowrap rounded-full bg-gold px-6 text-base font-semibold text-white shadow-[0_10px_22px_-14px_#6e2f15] transition-colors hover:bg-ink sm:min-h-[52px] sm:px-7 sm:text-[17px]";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <ClerkProvider appearance={{ variables: { colorPrimary: "#b4532a", colorBackground: "#ffffff", borderRadius: "10px" } }}>
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 sm:px-8">
        {/* Phones: name and the login button on top, the three links in a row under them.
            Wider screens: one row, login button on the right. */}
        <header className="app-header flex flex-wrap items-center gap-x-7 gap-y-3 py-5">
          <Link href="/" className="app-logo font-serif text-2xl font-semibold tracking-tight">
            BRANDIT
          </Link>
          <nav className="app-nav order-3 flex w-full items-center gap-6 text-[15px] sm:order-2 sm:ml-auto sm:w-auto sm:gap-7">
            <Link href="/#work" className="text-muted hover:text-ink">
              Work
            </Link>
            <Link href="/#about" className="text-muted hover:text-ink">
              About
            </Link>
            <Link href="/#contact" className="text-muted hover:text-ink">
              Contact
            </Link>
          </nav>
          <div className="order-2 ml-auto flex items-center gap-3 sm:order-3 sm:ml-0">
            <Show when="signed-out">
              <SignInButton forceRedirectUrl="/portal">
                <button className={topButton}>Client login</button>
              </SignInButton>
            </Show>
            <Show when="signed-in">
              <Link href="/portal" className={topButton}>
                My project
              </Link>
              <UserButton />
            </Show>
          </div>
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
