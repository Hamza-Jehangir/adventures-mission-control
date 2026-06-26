export function Logo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const heights = { sm: 'h-9', md: 'h-[44px]', lg: 'h-[54px]' }
  // The provided dark asset has more visual padding, so it needs a larger
  // rendered image inside the same logo slot to match the light logo presence.
  const darkHeights = { sm: 'h-[54px]', md: 'h-[66px]', lg: 'h-[82px]' }

  return (
    <div className={`${heights[size]} flex items-center select-none leading-none overflow-visible`} aria-label="AdVentures Mission Control">
      <img
        src="/adventures-logo.png"
        alt="AdVentures Mission Control"
        className={`${heights[size]} w-auto object-contain object-left dark:hidden`}
        draggable={false}
        decoding="async"
      />
      <img
        src="/adventures-logo-dark.png"
        alt="AdVentures Mission Control"
        className={`${darkHeights[size]} hidden w-auto object-contain object-left dark:block`}
        draggable={false}
        decoding="async"
      />
    </div>
  )
}

export function LogoMark({ size = 44, className = '' }: { size?: number; className?: string }) {
  return (
    <span className={`inline-block overflow-hidden align-middle ${className}`} style={{ width: size, height: size }}>
      <img
        src="/adventures-logo.png"
        alt=""
        aria-hidden="true"
        className="h-full w-auto max-w-none object-contain object-left dark:hidden"
        draggable={false}
        decoding="async"
      />
      <img
        src="/adventures-logo-dark.png"
        alt=""
        aria-hidden="true"
        className="hidden h-full w-auto max-w-none object-contain object-left dark:block"
        draggable={false}
        decoding="async"
      />
    </span>
  )
}
