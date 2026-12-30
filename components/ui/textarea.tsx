import * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-28 w-full px-3.5 pt-2.5 pb-2 border-3 border-ink bg-paper text-ink font-semibold text-[1.15rem] outline-none placeholder:text-dim focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-current disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
