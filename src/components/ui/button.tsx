import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "./utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default: "bg-neutral-800 text-white border border-gray-600 hover:bg-neutral-700 focus-visible:ring-neutral-500/50",
        destructive:
          "bg-red-600 text-white border border-red-600 hover:bg-red-700 focus-visible:ring-red-500/50",
        outline:
          "border border-gray-600 bg-neutral-800 text-white hover:bg-neutral-700 hover:text-white focus-visible:ring-neutral-500/50",
        secondary:
          "bg-neutral-700 text-white border border-gray-600 hover:bg-neutral-600 focus-visible:ring-neutral-400/50",
        ghost:
          "text-white hover:bg-neutral-800 hover:text-white border border-transparent hover:border-gray-600 focus-visible:ring-neutral-500/50",
        link: "text-white underline-offset-4 hover:underline border-none",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9 rounded-md",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant || "default"}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };