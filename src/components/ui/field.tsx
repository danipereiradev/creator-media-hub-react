import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const Label = ({ children, className }: { children: ReactNode; className?: string }) => (
  <span className={cn("text-xs uppercase tracking-wide text-muted-foreground", className)}>{children}</span>
);

const control = "h-9 rounded-md border bg-card px-2.5 text-sm text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";

export const Select = ({ className, ...p }: SelectHTMLAttributes<HTMLSelectElement>) => <select className={cn(control, className)} {...p} />;
export const Input = ({ className, ...p }: InputHTMLAttributes<HTMLInputElement>) => <input className={cn(control, className)} {...p} />;
export const Slider = ({ className, ...p }: InputHTMLAttributes<HTMLInputElement>) => (
  <input type="range" className={cn("w-full accent-[hsl(var(--primary))]", className)} {...p} />
);
