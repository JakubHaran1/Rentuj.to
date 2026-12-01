import type React from "react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Button from "../common/forms/Button";
import { useUserContext } from "../context/UserContext";
import AccountMenu from "./AccountMenu";
import SignInForm from "./SignInForm";
import SignUpForm from "./SignUpForm";
import useOnClickOutside from "../../hooks/useOnClickOutside";

type HeaderProps = {
  isDarkMode: boolean;
  setIsDarkMode: React.Dispatch<React.SetStateAction<boolean>>;
};

const disabledLinkClassName = "pointer-events-none opacity-50";

const navigationItems = [
  { label: "My listings", to: "/my-listings", disabled: false },
  { label: "Saved", to: "/saved", disabled: false },
  { label: "Messages", to: "#messages", disabled: true },
  { label: "Reviews", to: "#reviews", disabled: true },
  { label: "Disputes", to: "#disputes", disabled: true },
  { label: "Agreements", to: "#agreements", disabled: true },
] as const;

function Header({ isDarkMode, setIsDarkMode }: HeaderProps) {
  const { user } = useUserContext();

  const [loginPrompt, setLoginPrompt] = useState<"listing" | "property" | null>(
    null,
  );
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  const { subMenu, openMenu, setOpenMenu } = useOnClickOutside();

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        event.target instanceof Node &&
        !mobileMenuRef.current?.contains(event.target)
      ) {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [isMobileMenuOpen]);

  return (
    <header className="border-b border-[#c2c9d2] bg-[#e9edf2] dark:border-slate-800 dark:bg-slate-900">
      <div
        className="mx-auto block min-[430px]:flex w-[min(90%,1440px)] flex-wrap items-center justify-between gap-x-4 gap-y-3 py-4 md:gap-x-8 ml-auto"
        ref={subMenu}
      >
        <div>
          <Link
            className="shrink-0 text-xl font-bold tracking-tight text-[#16324f] dark:text-white"
            to="/"
            aria-label="Rentuj.to.pl home"
          >
            Rentuj<span className="text-[#2f80ed]">.to</span>
          </Link>
          {!user && (
            <Link
              className="whitespace-nowrap text-[#16324f] hover:text-[#2f80ed] dark:text-white ms-5 text-sm"
              key="all-listigs"
              to="/listings"
            >
              Show all listings
            </Link>
          )}
        </div>

        <nav
          className="hidden order-3 w-full items-center gap-6 overflow-x-auto pb-1 text-sm font-medium text-[#6b7280] md:order-none md:flex md:w-auto md:pb-0"
          aria-label="Main navigation"
        >
          {user &&
            navigationItems.map(({ label, to, disabled }) => (
              <Link
                aria-disabled={disabled}
                className={`whitespace-nowrap text-[#16324f] hover:text-[#2f80ed] dark:text-white ${disabled ? disabledLinkClassName : ""}`}
                key={to}
                tabIndex={disabled ? -1 : undefined}
                to={to}
              >
                {label}
              </Link>
            ))}
        </nav>

        <div className="flex max-w-full  flex-wrap items-center justify-end gap-2 sm:gap-3 md:flex-nowrap">
          {user && (
            <div className="relative md:hidden" ref={mobileMenuRef}>
              <button
                aria-expanded={isMobileMenuOpen}
                aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
                className="rounded-lg border border-[#c2c9d2] p-2.5 text-[#16324f] transition hover:bg-[#dfe3e9] dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800"
                onClick={() => setIsMobileMenuOpen((isOpen) => !isOpen)}
                type="button"
              >
                <svg
                  aria-hidden="true"
                  className="size-5"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  {isMobileMenuOpen ? (
                    <path d="m6 6 12 12M18 6 6 18" />
                  ) : (
                    <path d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>
              {isMobileMenuOpen && (
                <nav
                  aria-label="Main navigation"
                  className="absolute  top-full z-30 mt-2 flex w-56 max-w-[calc(100vw-2rem)] max-h-[calc(100dvh-6rem)] flex-col gap-1 overflow-y-auto rounded-xl border border-[#c2c9d2] bg-[#e9edf2] p-2 shadow-lg dark:border-slate-700 dark:bg-slate-900"
                >
                  {navigationItems.map(({ label, to, disabled }) => (
                    <Link
                      aria-disabled={disabled}
                      className={`rounded-lg px-3 py-2 text-sm text-[#16324f] hover:bg-[#dfe3e9] hover:text-[#2f80ed] dark:text-white dark:hover:bg-slate-800 ${disabled ? disabledLinkClassName : ""}`}
                      key={to}
                      onClick={() => setIsMobileMenuOpen(false)}
                      tabIndex={disabled ? -1 : undefined}
                      to={to}
                    >
                      {label}
                    </Link>
                  ))}
                </nav>
              )}
            </div>
          )}
          <button
            aria-label={`Switch to ${isDarkMode ? "light" : "dark"} mode`}
            aria-pressed={isDarkMode}
            className="rounded-lg border border-[#c2c9d2] p-2.5 text-[#16324f] transition hover:bg-[#dfe3e9] dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800"
            onClick={() => setIsDarkMode((current) => !current)}
            type="button"
          >
            {isDarkMode ? (
              <svg
                aria-hidden="true"
                className="size-5"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                className="size-5"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <path d="M20.2 15.3A8.5 8.5 0 0 1 8.7 3.8 8.5 8.5 0 1 0 20.2 15.3Z" />
              </svg>
            )}
          </button>
          {user ? (
            <Button
              className="rounded-lg px-4 py-2.5"
              to="/listing-create"
              variant="primary"
            >
              Add a listing
            </Button>
          ) : (
            <Button
              className="rounded-lg px-4 py-2.5"
              onClick={() => {
                const shouldOpenSignIn = openMenu !== "signin";
                setLoginPrompt(shouldOpenSignIn ? "listing" : null);
                setOpenMenu(shouldOpenSignIn ? "signin" : null);
              }}
              type="button"
              variant="primary"
            >
              Add a listing
            </Button>
          )}
          {user ? (
            <AccountMenu openMenu={openMenu} setOpenMenu={setOpenMenu} />
          ) : (
            <>
              <SignInForm
                isOpen={openMenu === "signin"}
                onToggle={() => {
                  setLoginPrompt(null);
                  setOpenMenu((current) =>
                    current === "signin" ? null : "signin",
                  );
                }}
                onSuccess={() => {
                  setOpenMenu(null);
                  setLoginPrompt(null);
                }}
                loginPrompt={loginPrompt}
              />
              <SignUpForm
                isOpen={openMenu === "signup"}
                onToggle={() => {
                  setLoginPrompt(null);
                  setOpenMenu((current) =>
                    current === "signup" ? null : "signup",
                  );
                }}
              />
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
