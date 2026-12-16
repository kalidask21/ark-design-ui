import * as React from "react";
import { Primitive, type PrimitivePropsWithRef, useMediaQuery, composeEventHandlers } from "@kalidask/ark-headless";

/**
 * Footer — link columns that are accordions on phones and open columns on
 * desktop, from one markup. Plus `useSubscribeForm` for the newsletter box.
 * Styling: [data-layout="stacked|columns"], [data-part="section|section-trigger|section-content"], [data-state].
 */
interface FooterCtx {
  stacked: boolean;
  isOpen: (v: string) => boolean;
  toggle: (v: string) => void;
  baseId: string;
}
const Ctx = React.createContext<FooterCtx | null>(null);
const SectionCtx = React.createContext<{ value: string } | null>(null);
const useFooter = (part: string) => {
  const ctx = React.useContext(Ctx);
  if (!ctx) throw new Error(`<Footer.${part}> must be inside <Footer.Root>`);
  return ctx;
};

export interface FooterRootProps extends PrimitivePropsWithRef<"footer"> {
  /** Media query at which columns are always open. Default "(min-width: 768px)". */
  columnsQuery?: string;
  /** Allow several open sections on phones. Default false (one at a time). */
  multiple?: boolean;
}

export const FooterRoot = React.forwardRef<HTMLElement, FooterRootProps>(function FooterRoot({ columnsQuery = "(min-width: 768px)", multiple = false, ...props }, ref) {
  const columns = useMediaQuery(columnsQuery, true);
  const [open, setOpen] = React.useState<string[]>([]);
  const baseId = React.useId();
  const ctx = React.useMemo<FooterCtx>(
    () => ({
      stacked: !columns,
      isOpen: (v) => columns || open.includes(v),
      toggle: (v) => setOpen((o) => (o.includes(v) ? o.filter((x) => x !== v) : multiple ? [...o, v] : [v])),
      baseId,
    }),
    [columns, open, multiple, baseId],
  );
  return (
    <Ctx.Provider value={ctx}>
      <Primitive.footer data-part="footer" data-layout={columns ? "columns" : "stacked"} {...props} ref={ref} />
    </Ctx.Provider>
  );
});

export const FooterSection = React.forwardRef<HTMLDivElement, PrimitivePropsWithRef<"div"> & { value: string }>(function FooterSection({ value, ...props }, ref) {
  const footer = useFooter("Section");
  return (
    <SectionCtx.Provider value={{ value }}>
      <Primitive.div data-part="section" data-state={footer.isOpen(value) ? "open" : "closed"} {...props} ref={ref} />
    </SectionCtx.Provider>
  );
});

/**
 * The column heading. On phones it's a button (aria-expanded) inside the heading;
 * on desktop it's just the heading text.
 */
export const FooterSectionTrigger = React.forwardRef<HTMLButtonElement, PrimitivePropsWithRef<"button"> & { headingLevel?: 2 | 3 | 4 }>(function FooterSectionTrigger({ headingLevel = 2, children, ...props }, ref) {
  const footer = useFooter("SectionTrigger");
  const section = React.useContext(SectionCtx)!;
  const open = footer.isOpen(section.value);
  const H = `h${headingLevel}` as "h2";
  const id = `${footer.baseId}-t-${section.value}`;
  if (!footer.stacked) {
    return <H data-part="section-heading" id={id}>{children}</H>;
  }
  return (
    <H data-part="section-heading">
      <Primitive.button
        type="button"
        id={id}
        aria-expanded={open}
        aria-controls={`${footer.baseId}-c-${section.value}`}
        data-part="section-trigger"
        data-state={open ? "open" : "closed"}
        {...props}
        ref={ref}
        onClick={composeEventHandlers(props.onClick, () => footer.toggle(section.value))}
      >
        {children}
      </Primitive.button>
    </H>
  );
});

export const FooterSectionContent = React.forwardRef<HTMLDivElement, PrimitivePropsWithRef<"div">>(function FooterSectionContent(props, ref) {
  const footer = useFooter("SectionContent");
  const section = React.useContext(SectionCtx)!;
  const open = footer.isOpen(section.value);
  return (
    <Primitive.div
      id={`${footer.baseId}-c-${section.value}`}
      role={footer.stacked ? "region" : undefined}
      aria-labelledby={`${footer.baseId}-t-${section.value}`}
      hidden={!open}
      data-part="section-content"
      data-state={open ? "open" : "closed"}
      {...props}
      ref={ref}
    />
  );
});

export const Footer = { Root: FooterRoot, Section: FooterSection, SectionTrigger: FooterSectionTrigger, SectionContent: FooterSectionContent };

/* ------------------------------------------------------------ newsletter form */

export type SubscribeStatus = "idle" | "submitting" | "success" | "error";

export interface UseSubscribeFormOptions {
  onSubscribe: (email: string) => Promise<void> | void;
  /** Override validation; return an error message or null. */
  validate?: (email: string) => string | null;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Newsletter sign-up: validation, submitting/success/error states, and the
 * ARIA wiring (aria-invalid, aria-describedby, live status) for any markup.
 */
export function useSubscribeForm({ onSubscribe, validate }: UseSubscribeFormOptions) {
  const [email, setEmail] = React.useState("");
  const [status, setStatus] = React.useState<SubscribeStatus>("idle");
  const [error, setError] = React.useState<string | null>(null);
  const id = React.useId();
  const check = (v: string) => (validate ? validate(v) : v.trim() === "" ? "Enter your email address." : EMAIL.test(v.trim()) ? null : "Enter a valid email address.");

  const submit = async (event?: React.FormEvent) => {
    event?.preventDefault();
    const problem = check(email);
    setError(problem);
    if (problem) {
      setStatus("error");
      return;
    }
    setStatus("submitting");
    try {
      await onSubscribe(email.trim());
      setStatus("success");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Try again.");
      setStatus("error");
    }
  };

  return {
    email,
    status,
    error,
    reset: () => {
      setEmail("");
      setStatus("idle");
      setError(null);
    },
    getFormProps: () => ({ onSubmit: submit, noValidate: true, "data-state": status }),
    getInputProps: () => ({
      id: `${id}-email`,
      type: "email",
      name: "email",
      autoComplete: "email",
      value: email,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
        setEmail(e.target.value);
        if (status === "error") {
          setStatus("idle");
          setError(null);
        }
      },
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? `${id}-msg` : undefined,
      disabled: status === "submitting",
    }),
    getButtonProps: () => ({ type: "submit" as const, disabled: status === "submitting", "aria-busy": status === "submitting" || undefined }),
    getMessageProps: () => ({ id: `${id}-msg`, role: status === "error" ? "alert" : "status", "aria-live": "polite" as const }),
  };
}
