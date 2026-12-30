import { useId } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { PAGES } from "@/content/pages";
import { cn } from "@/lib/utils";

export type Forms = typeof PAGES.forms;
/** What a form needs from the CMS: its wording, and where to write when sending fails. */
export type Copy = { t: Forms; contact: typeof PAGES.site.contact };

export const Err = ({ id, children }: { id?: string; children?: string }) =>
  children ? (
    <p id={id} role="alert" className="mt-1.5 font-bold text-alert">
      {children}
    </p>
  ) : null;

type Props = {
  label: string;
  name: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  hint?: string;
  long?: boolean;
  className?: string;
} & Pick<
  React.ComponentProps<"input">,
  "type" | "autoComplete" | "inputMode" | "placeholder"
>;
export function Field({
  label,
  name,
  value,
  onChange,
  error,
  hint,
  long,
  className,
  ...rest
}: Props) {
  const id = useId(),
    common = {
      id,
      name,
      value,
      "aria-invalid": !!error,
      "aria-describedby": error || hint ? id + "e" : undefined,
    };
  return (
    <div className={className}>
      <Label htmlFor={id} className="mb-1.5">
        {label}
      </Label>
      {long ? (
        <Textarea
          {...common}
          placeholder={rest.placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <Input
          {...common}
          {...rest}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {error ? (
        <Err id={id + "e"}>{error}</Err>
      ) : (
        hint && (
          <p id={id + "e"} className="mt-1.5">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

type Pick1 = {
  legend: string;
  name: string;
  options: readonly string[];
  error?: string;
  className?: string;
};
export function Many({
  legend,
  name,
  options,
  value,
  onChange,
  error,
  className,
}: Pick1 & { value: string[]; onChange: (v: string[]) => void }) {
  return (
    <fieldset className={className} data-name={name}>
      <legend className="mb-2 font-bold">{legend}</legend>
      <ToggleGroup
        type="multiple"
        variant="outline"
        value={value}
        onValueChange={onChange}
        aria-label={legend}
      >
        {options.map((o) => (
          <ToggleGroupItem key={o} value={o}>
            {o}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Err>{error}</Err>
    </fieldset>
  );
}
export function One({
  legend,
  name,
  options,
  value,
  onChange,
  error,
  className,
}: Pick1 & { value: string; onChange: (v: string) => void }) {
  return (
    <fieldset className={className} data-name={name}>
      <legend className="mb-2 font-bold">{legend}</legend>
      <ToggleGroup
        type="single"
        variant="outline"
        value={value}
        onValueChange={onChange}
        aria-label={legend}
      >
        {options.map((o) => (
          <ToggleGroupItem key={o} value={o}>
            {o}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Err>{error}</Err>
    </fieldset>
  );
}

/** Brings a form's top back under the header when a new step replaces the old one. */
export const toTop = (el: HTMLElement | null) => {
  const y = el?.getBoundingClientRect().top;
  if (y !== undefined && (y < 72 || y > innerHeight * 0.6))
    scrollTo({
      top: scrollY + y - 96,
      behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
        ? "auto"
        : "smooth",
    });
};
/** Puts the cursor on the first thing that needs fixing. */
export const focusFirst = (
  form: HTMLElement,
  errors: Record<string, string>,
) => {
  const k = Object.keys(errors).find((k) => errors[k]);
  if (!k) return false;
  const el = form.querySelector<HTMLElement>(
    `[name="${k}"], [data-name="${k}"] button`,
  );
  el?.focus();
  return true;
};
export function Failed({
  t,
  href,
  className,
}: {
  t: Forms["shared"];
  href: string;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn("border-3 border-ink bg-paper p-5 text-ink", className)}
    >
      <p className="font-bold">{t.failedTitle}</p>
      <p>
        {t.failedText}{" "}
        <a className="font-bold" href={href}>
          {t.failedLink}
        </a>{" "}
        {t.failedEnd}
      </p>
    </div>
  );
}
