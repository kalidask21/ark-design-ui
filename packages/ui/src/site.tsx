import * as React from "react";
import { Sheet } from "@kalidask/ark-headless";
import { Header, AnnouncementBar, NavigationMenu, MobileNav, Footer, useSubscribeForm, SkipLink } from "@kalidask/ark-layout";
import { cx } from "./cx";
import { IconButton } from "./button";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon, SearchIcon } from "./icons";

export interface NavLink {
  label: string;
  href: string;
}
export interface NavColumn {
  title: string;
  links: NavLink[];
}
export interface NavEntry {
  label: string;
  /** Plain link when there's no menu. */
  href?: string;
  /** Mega menu columns. */
  columns?: NavColumn[];
  /** Image or promo at the end of the mega menu. */
  feature?: React.ReactNode;
}

export interface SiteHeaderProps {
  logo: React.ReactNode;
  homeHref?: string;
  nav: NavEntry[];
  /** Rotating messages above the header. */
  announcements?: React.ReactNode[];
  /** Icons on the right: favourites, account, <CartDrawer />. */
  actions?: React.ReactNode;
  /** Shows a search field (desktop) and button (phones). */
  onSearch?: (query: string) => void;
  /** Hide on scroll down. Default true. */
  hideOnScroll?: boolean;
  /** id of <main>, for the skip link. Default "main". */
  mainId?: string;
  className?: string;
}

/**
 * The retail site header: skip link, rotating announcement bar, logo, centred
 * mega menu (hover intent, keyboard, Escape), search, icons; a drill-down drawer on phones.
 * It slides away on scroll down and returns on scroll up.
 */
export function SiteHeader({ logo, homeHref = "/", nav, announcements, actions, onSearch, hideOnScroll = true, mainId = "main", className }: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = React.useState("");
  return (
    <div className={cx("ark-site-header", className)}>
      <SkipLink targetId={mainId} className="ark-skip">Skip to main content</SkipLink>
      {announcements?.length ? (
        <AnnouncementBar.Root count={announcements.length} interval={6000} className="ark-announce" aria-label="Offers">
          <AnnouncementBar.Prev className="ark-announce__nav">
            <ChevronLeftIcon size={16} />
          </AnnouncementBar.Prev>
          <div className="ark-announce__items">
            {announcements.map((a, i) => (
              <AnnouncementBar.Item key={i} index={i} className="ark-announce__item">
                {a}
              </AnnouncementBar.Item>
            ))}
          </div>
          <AnnouncementBar.Next className="ark-announce__nav">
            <ChevronRightIcon size={16} />
          </AnnouncementBar.Next>
        </AnnouncementBar.Root>
      ) : null}
      <Header.Root className="ark-header" hideOnScroll={hideOnScroll} pinned={!!menuOpen}>
        <div className="ark-header__bar">
          <div className="ark-header__start">
            <MobileNavDrawer nav={nav} />
            <a href={homeHref} className="ark-header__logo">
              {logo}
            </a>
          </div>
          <NavigationMenu.Root className="ark-mega" value={menuOpen} onValueChange={setMenuOpen}>
            <NavigationMenu.List className="ark-mega__list">
              {nav.map((entry) =>
                entry.columns ? (
                  <NavigationMenu.Item key={entry.label} value={entry.label}>
                    <NavigationMenu.Trigger className="ark-mega__trigger">{entry.label}</NavigationMenu.Trigger>
                    <NavigationMenu.Content className="ark-mega__panel">
                      <div className="ark-mega__inner">
                        {entry.columns.map((col) => (
                          <div key={col.title} className="ark-mega__col">
                            <p className="ark-mega__heading">{col.title}</p>
                            <ul>
                              {col.links.map((l) => (
                                <li key={l.href}>
                                  <NavigationMenu.Link href={l.href} className="ark-mega__link">
                                    {l.label}
                                  </NavigationMenu.Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                        {entry.feature ? <div className="ark-mega__feature">{entry.feature}</div> : null}
                      </div>
                    </NavigationMenu.Content>
                  </NavigationMenu.Item>
                ) : (
                  <li key={entry.label}>
                    <a href={entry.href} className="ark-mega__trigger">
                      {entry.label}
                    </a>
                  </li>
                ),
              )}
            </NavigationMenu.List>
          </NavigationMenu.Root>
          <div className="ark-header__end">
            {onSearch ? <SearchBox onSearch={onSearch} /> : null}
            {actions}
          </div>
        </div>
      </Header.Root>
    </div>
  );
}

function SearchBox({ onSearch }: { onSearch: (q: string) => void }) {
  const [q, setQ] = React.useState("");
  const id = React.useId();
  return (
    <form
      role="search"
      className="ark-search"
      onSubmit={(e) => {
        e.preventDefault();
        if (q.trim()) onSearch(q.trim());
      }}
    >
      <label htmlFor={id} className="ark-sr-only">
        Search
      </label>
      <button type="submit" className="ark-search__btn" aria-label="Search">
        <SearchIcon size={20} />
      </button>
      <input id={id} type="search" className="ark-search__input" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" />
    </form>
  );
}

function MobileNavDrawer({ nav }: { nav: NavEntry[] }) {
  return (
    <MobileNav.Root>
      <Sheet.Trigger asChild>
        <IconButton label="Menu" className="ark-header__menu">
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </IconButton>
      </Sheet.Trigger>
      <Sheet.Portal>
        <Sheet.Overlay className="ark-overlay" />
        <Sheet.Content side="left" className="ark-drawer ark-drawer--left ark-mnav">
          <div className="ark-drawer__head">
            <Sheet.Title className="ark-sr-only">Menu</Sheet.Title>
            <span />
            <Sheet.Close asChild>
              <IconButton label="Close menu">
                <CloseIcon />
              </IconButton>
            </Sheet.Close>
          </div>
          <div className="ark-mnav__panels">
            <MobileNav.Panel id="root" label="Menu" className="ark-mnav__panel">
              <ul>
                {nav.map((entry) => (
                  <li key={entry.label}>
                    {entry.columns ? (
                      <MobileNav.SubmenuTrigger to={entry.label} className="ark-mnav__row">
                        {entry.label}
                        <ChevronRightIcon size={20} />
                      </MobileNav.SubmenuTrigger>
                    ) : (
                      <MobileNav.Link href={entry.href} className="ark-mnav__row">
                        {entry.label}
                      </MobileNav.Link>
                    )}
                  </li>
                ))}
              </ul>
            </MobileNav.Panel>
            {nav
              .filter((e) => e.columns)
              .map((entry) => (
                <MobileNav.Panel key={entry.label} id={entry.label} label={entry.label} className="ark-mnav__panel">
                  <MobileNav.Back className="ark-mnav__back">
                    <ChevronLeftIcon size={20} />
                    All
                  </MobileNav.Back>
                  <p className="ark-mnav__title">{entry.label}</p>
                  {entry.columns!.map((col) => (
                    <div key={col.title} className="ark-mnav__group">
                      <p className="ark-mnav__heading">{col.title}</p>
                      <ul>
                        {col.links.map((l) => (
                          <li key={l.href}>
                            <MobileNav.Link href={l.href} className="ark-mnav__link">
                              {l.label}
                            </MobileNav.Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </MobileNav.Panel>
              ))}
          </div>
        </Sheet.Content>
      </Sheet.Portal>
    </MobileNav.Root>
  );
}

export interface SiteFooterProps {
  columns: NavColumn[];
  /** Shows a sign-up form. Throw an Error to show its message. */
  onSubscribe?: (email: string) => Promise<void> | void;
  newsletterTitle?: React.ReactNode;
  newsletterBody?: React.ReactNode;
  /** Copyright, legal links. */
  legal?: React.ReactNode;
  className?: string;
}

/** Link columns that collapse to accordions on phones, a newsletter sign-up, and the legal row. */
export function SiteFooter({ columns, onSubscribe, newsletterTitle = "Get first access", newsletterBody = "New drops, restocks and member events. No more than one email a week.", legal, className }: SiteFooterProps) {
  return (
    <Footer.Root className={cx("ark-footer", className)}>
      <div className="ark-footer__top">
        {onSubscribe ? <Newsletter onSubscribe={onSubscribe} title={newsletterTitle} body={newsletterBody} /> : null}
        <div className="ark-footer__cols">
          {columns.map((col) => (
            <Footer.Section key={col.title} value={col.title} className="ark-footer__section">
              <Footer.SectionTrigger className="ark-footer__trigger">{col.title}</Footer.SectionTrigger>
              <Footer.SectionContent className="ark-footer__links">
                <ul>
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <a href={l.href}>{l.label}</a>
                    </li>
                  ))}
                </ul>
              </Footer.SectionContent>
            </Footer.Section>
          ))}
        </div>
      </div>
      {legal ? <div className="ark-footer__legal">{legal}</div> : null}
    </Footer.Root>
  );
}

function Newsletter({ onSubscribe, title, body }: { onSubscribe: (email: string) => Promise<void> | void; title: React.ReactNode; body: React.ReactNode }) {
  const form = useSubscribeForm({ onSubscribe });
  const input = form.getInputProps();
  return (
    <div className="ark-newsletter">
      <h2 className="ark-newsletter__title">{title}</h2>
      <p className="ark-newsletter__body">{body}</p>
      {form.status === "success" ? (
        <p className="ark-newsletter__done" {...form.getMessageProps()}>
          You're on the list. Check your inbox to confirm.
        </p>
      ) : (
        <form className="ark-newsletter__form" {...form.getFormProps()}>
          <label htmlFor={input.id} className="ark-sr-only">
            Email address
          </label>
          <input className="ark-newsletter__input" placeholder="Email address" {...input} />
          <button className="ark-btn ark-btn--primary ark-btn--md" {...form.getButtonProps()}>
            <span className="ark-btn__label">Sign up</span>
          </button>
          <p className="ark-newsletter__error" {...form.getMessageProps()}>
            {form.error}
          </p>
        </form>
      )}
    </div>
  );
}
