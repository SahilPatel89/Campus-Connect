/**
 * Restrained Midnight Aurora ambient gradient backdrop.
 * Avoids heavy neon saturation in favor of soft atmospheric depth.
 */
export function AuroraBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#101522]"
    >
      {/* Subtle architectural grid */}
      <div className="aurora-grid-bg absolute inset-0 opacity-65 [mask-image:radial-gradient(ellipse_75%_55%_at_50%_15%,#000_35%,transparent_100%)]" />

      {/* Top-left soft violet aurora */}
      <div
        className="absolute -top-44 left-1/4 h-[460px] w-[620px] -translate-x-1/2 rounded-full blur-[130px]"
        style={{
          background:
            'radial-gradient(circle, rgba(139, 124, 246, 0.16) 0%, rgba(139, 124, 246, 0) 70%)',
        }}
      />

      {/* Top-right muted cyan aurora */}
      <div
        className="absolute -top-28 right-[-8%] h-[420px] w-[520px] rounded-full blur-[130px]"
        style={{
          background:
            'radial-gradient(circle, rgba(85, 184, 201, 0.12) 0%, rgba(85, 184, 201, 0) 72%)',
        }}
      />

      {/* Subtle lower dusty-pink warmth */}
      <div
        className="absolute bottom-[-18%] left-1/2 h-[340px] w-[560px] -translate-x-1/2 rounded-full blur-[140px]"
        style={{
          background:
            'radial-gradient(circle, rgba(210, 139, 185, 0.06) 0%, rgba(210, 139, 185, 0) 72%)',
        }}
      />
    </div>
  )
}
