"use client";
import { Dialog as D } from "radix-ui";
import { cn } from "@/lib/utils";
export { cn };

export const Btn = ({
  kind = "plain",
  small,
  className,
  ...p
}: React.ComponentProps<"button"> & {
  kind?: "plain" | "main" | "quiet" | "risk";
  small?: boolean;
}) => (
  <button
    type="button"
    {...p}
    className={cn(
      "inline-flex shrink-0 items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap transition-colors disabled:cursor-default disabled:opacity-45",
      small ? "h-8 px-2.5 text-[14px]" : "h-10 px-4 text-[15px]",
      {
        plain: "border border-line bg-white hover:border-ink",
        main: "bg-gold text-ink hover:bg-ink hover:text-white",
        quiet: "text-dim hover:bg-wash hover:text-ink",
        risk: "border border-alert/40 text-alert hover:bg-alert hover:text-white",
      }[kind],
      className,
    )}
  />
);
export const box =
  "w-full rounded-md border border-line bg-white px-3 py-2 text-[15px] leading-snug outline-none placeholder:text-dim/60 focus:border-blue focus:ring-3 focus:ring-blue/15";
export const Pick = ({
  value,
  onChange,
  options,
  className,
  ...p
}: Omit<React.ComponentProps<"select">, "onChange"> & {
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
}) => (
  <select
    {...p}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    className={cn(box, "h-10 pr-8", className)}
  >
    {!options.some(([v]) => v == value) && (
      <option value={value}>{value || "Choose"}</option>
    )}
    {options.map(([v, n]) => (
      <option key={v} value={v}>
        {n}
      </option>
    ))}
  </select>
);
export const Switch = ({
  on,
  set,
  label,
  ...p
}: { on: boolean; set: (v: boolean) => void; label: string } & Record<
  `data-${string}`,
  string
>) => (
  <label className="flex cursor-pointer items-center gap-3 py-1 text-[15px] font-semibold">
    <input
      {...p}
      type="checkbox"
      role="switch"
      checked={on}
      onChange={(e) => set(e.target.checked)}
      className="peer sr-only"
    />
    <i
      aria-hidden="true"
      className="relative h-5.5 w-10 rounded-full bg-line transition-colors peer-checked:bg-ink peer-focus-visible:ring-3 peer-focus-visible:ring-blue/40 after:absolute after:top-0.5 after:left-0.5 after:size-4.5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4.5"
    />
    {label}
  </label>
);
export const Chip = ({
  tone = "grey",
  children,
}: {
  tone?: "grey" | "gold" | "blue" | "red";
  children: React.ReactNode;
}) => (
  <span
    className={cn(
      "inline-block rounded px-1.5 py-0.5 text-[13px] leading-tight font-semibold whitespace-nowrap",
      {
        grey: "bg-wash text-dim",
        gold: "bg-gold/35 text-ink",
        blue: "bg-blue/12 text-[#0b46b4]",
        red: "bg-alert/10 text-alert",
      }[tone],
    )}
  >
    {children}
  </span>
);
export function Modal({
  title,
  text,
  close,
  wide,
  children,
  foot,
}: {
  title: string;
  text?: string;
  close: () => void;
  wide?: boolean;
  children: React.ReactNode;
  foot?: React.ReactNode;
}) {
  return (
    <D.Root
      open
      onOpenChange={(o) => {
        if (!o) close();
      }}
    >
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-40 bg-ink/45" />
        <D.Content
          aria-describedby={undefined}
          className={cn(
            "fixed top-1/2 left-1/2 z-50 flex max-h-[min(88dvh,900px)] w-[calc(100vw-24px)] -translate-x-1/2 -translate-y-1/2 flex-col rounded-lg bg-white shadow-2xl outline-none",
            wide ? "max-w-[1100px]" : "max-w-[600px]",
          )}
        >
          <header className="flex items-start justify-between gap-6 border-b border-line px-6 pt-5 pb-4">
            <div>
              <D.Title className="text-[22px] leading-tight font-bold">
                {title}
              </D.Title>
              {text && <p className="mt-1 text-[15px] text-dim">{text}</p>}
            </div>
            <D.Close asChild>
              <Btn kind="quiet" small className="-mr-2">
                Close
              </Btn>
            </D.Close>
          </header>
          <div className="min-h-0 grow overflow-y-auto px-6 py-5">
            {children}
          </div>
          {foot && (
            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-6 py-4">
              {foot}
            </footer>
          )}
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
export const Oops = ({ children }: { children?: string }) =>
  children ? (
    <p
      role="alert"
      className="rounded-md bg-alert/10 px-3 py-2 text-[15px] font-semibold text-alert"
    >
      {children}
    </p>
  ) : null;
