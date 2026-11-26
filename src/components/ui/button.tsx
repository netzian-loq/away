import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-300 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-gradient-to-br from-[var(--electric-fill)] to-[var(--electric-deep)] text-[var(--on-electric)] shadow-glow inset-shadow-[0_1px_0_rgb(255_255_255/0.14)] hover:-translate-y-0.5 hover:shadow-glow-lg",
        outline:
          "glass border border-white/15 text-foreground hover:border-electric/50 hover:bg-white/5",
      },
      /**
       * `min-h` plus padding, not a fixed `h`. A single-line label renders at
       * exactly the same 44px / 48px as before, but a label that has to wrap —
       * "Pay 128.50€ by card" in a narrow checkout column, a translated
       * string, a long package name — grows the button instead of being
       * clipped by it.
       */
      size: {
        default: "min-h-11 px-6 py-2.5 text-sm",
        lg: "min-h-12 px-7 py-3 text-base",
      },
    },
    defaultVariants: { variant: "primary", size: "default" },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
