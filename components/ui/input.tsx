import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "min-h-13 w-full min-w-0 px-3.5 pt-2 pb-1 border-3 border-ink bg-paper text-ink font-semibold text-[1.15rem] outline-none placeholder:text-dim focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-current disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
