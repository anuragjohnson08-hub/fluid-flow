import * as React from "react"

export const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className = "", ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card"
      className={`[--card-spacing:1.5rem] relative flex flex-col gap-5 overflow-hidden rounded-2xl border border-[#3b1646]/85 bg-[#0a0510]/88 py-(--card-spacing) text-[#f6e2e8] backdrop-blur-2xl shadow-[0_28px_80px_-16px_rgba(5,3,9,0.94),0_0_52px_-16px_rgba(255,31,90,0.34)] black:border-white/15 black:bg-[#09090b]/94 black:text-neutral-100 black:shadow-[0_28px_80px_-16px_rgba(0,0,0,0.96)] ${className}`.trim()}
      {...props}
    />
  ),
)
Card.displayName = "Card"

export const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className = "", ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card-header"
      className={`relative z-10 flex flex-col gap-2 px-(--card-spacing) text-left ${className}`.trim()}
      {...props}
    />
  ),
)
CardHeader.displayName = "CardHeader"

export const CardTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className = "", ...props }, ref) => (
    <h3
      ref={ref}
      data-slot="card-title"
      className={`text-base font-bold leading-snug tracking-tight text-white ${className}`.trim()}
      {...props}
    />
  ),
)
CardTitle.displayName = "CardTitle"

export const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className = "", ...props }, ref) => (
  <p
    ref={ref}
    data-slot="card-description"
    className={`text-xs leading-relaxed text-neutral-300 ${className}`.trim()}
    {...props}
  />
))
CardDescription.displayName = "CardDescription"

export const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className = "", ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card-content"
      className={`relative z-10 px-(--card-spacing) text-left ${className}`.trim()}
      {...props}
    />
  ),
)
CardContent.displayName = "CardContent"

export const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className = "", ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card-footer"
      className={`relative z-10 flex items-center border-t border-white/10 px-(--card-spacing) pt-4 ${className}`.trim()}
      {...props}
    />
  ),
)
CardFooter.displayName = "CardFooter"
