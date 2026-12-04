import * as React from "react"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost"
  size?: "default" | "sm" | "lg"
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = "", variant = "default", size = "default", type = "button", ...props }, ref) => {
    const baseClasses =
      "terms-btn-sheen relative inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap shrink-0 rounded-xl text-xs font-semibold transition-[transform,box-shadow,background-color,border-color,color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[#ff1f5a] black:focus-visible:outline-white focus-visible:outline-offset-2"

    const variantClasses =
      variant === "outline"
        ? "border border-[#3b1646]/80 bg-[#140920]/70 text-[#f6e2e8] hover:-translate-y-0.5 hover:border-[#ff1f5a]/60 hover:bg-[#220d2e]/85 hover:text-white hover:shadow-[0_0_20px_-6px_rgba(255,31,90,0.42)] black:border-white/16 black:bg-[#111114]/90 black:text-neutral-200 black:hover:border-white/40 black:hover:bg-white/10 black:hover:shadow-none"
        : variant === "ghost"
          ? "bg-transparent text-[#c4b1be] black:text-neutral-400 hover:bg-white/[0.08] hover:text-white"
          : "border border-[#ff5c8a]/45 bg-gradient-to-r from-[#c01245] via-[#ff1f5a] to-[#ff5c8a] text-white font-bold shadow-[0_0_24px_-4px_rgba(255,31,90,0.58)] hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_0_34px_-2px_rgba(255,31,90,0.78)] black:border-emerald-400/40 black:from-emerald-600 black:via-emerald-500 black:to-emerald-400 black:text-black black:shadow-[0_0_24px_-4px_rgba(16,185,129,0.48)] black:hover:shadow-[0_0_32px_-2px_rgba(52,211,153,0.62)]"

    const sizeClasses =
      size === "sm"
        ? "h-8 px-3.5 py-1.5"
        : size === "lg"
          ? "h-11 px-6 py-2.5 text-sm"
          : "h-10 px-5 py-2"

    return (
      <button
        ref={ref}
        type={type}
        className={`${baseClasses} ${variantClasses} ${sizeClasses} ${className}`.trim()}
        {...props}
      />
    )
  },
)
Button.displayName = "Button"
