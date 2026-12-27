import type { Ref } from 'vue'

export interface RevealOptions {
  y?: number
  duration?: number
  stagger?: number
  ease?: string
  start?: string
  delay?: number
}

/**
 * Centralized, calm, editorial GSAP + ScrollTrigger helper for AMORFATI.
 * - Strictly honors `(prefers-reduced-motion: reduce)` via `gsap.matchMedia()`.
 * - Scopes all tweens & triggers inside `gsap.context()` and reverts on unmount.
 * - Clears inline `transform` and `opacity` after completion so CSS hover transitions
 *   (e.g. `translateY`) never conflict with GSAP.
 */
export function useChronicleMotion(
  rootRef: Ref<HTMLElement | null>,
  setup?: (helpers: {
    gsap: any
    ScrollTrigger: any
    revealOnLoad: (selectorOrEls: string | Element | Element[], opts?: RevealOptions) => void
    revealOnScroll: (
      trigger: string | Element,
      targets: string | Element | Element[],
      opts?: RevealOptions
    ) => void
  }) => void
) {
  let ctx: { revert: () => void } | null = null
  let mm: { revert: () => void } | null = null

  onMounted(async () => {
    if (!import.meta.client || !rootRef.value) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const [{ gsap }, { ScrollTrigger }] = await Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger')
    ])
    gsap.registerPlugin(ScrollTrigger)

    mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      ctx = gsap.context(() => {
        const revealOnLoad = (
          selectorOrEls: string | Element | Element[],
          opts: RevealOptions = {}
        ) => {
          const targets =
            typeof selectorOrEls === 'string'
              ? gsap.utils.toArray(selectorOrEls, rootRef.value)
              : selectorOrEls
          if (!targets || (Array.isArray(targets) && !targets.length)) return
          gsap.from(targets, {
            opacity: 0,
            y: opts.y ?? 16,
            duration: opts.duration ?? 0.58,
            stagger: opts.stagger ?? 0.06,
            delay: opts.delay ?? 0,
            ease: opts.ease ?? 'power3.out',
            clearProps: 'transform,opacity'
          })
        }

        const revealOnScroll = (
          trigger: string | Element,
          targets: string | Element | Element[],
          opts: RevealOptions = {}
        ) => {
          const triggerEl =
            typeof trigger === 'string'
              ? rootRef.value?.querySelector(trigger)
              : trigger
          const targetEls =
            typeof targets === 'string'
              ? gsap.utils.toArray(targets, rootRef.value)
              : targets
          if (!triggerEl || !targetEls || (Array.isArray(targetEls) && !targetEls.length)) {
            return
          }
          gsap.from(targetEls, {
            opacity: 0,
            y: opts.y ?? 18,
            duration: opts.duration ?? 0.6,
            stagger: opts.stagger ?? 0.06,
            ease: opts.ease ?? 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: triggerEl,
              start: opts.start ?? 'top 86%',
              once: true
            }
          })
        }

        // Default gentle entrance for subpage headers if present
        if (rootRef.value?.querySelector('.subpage-header')) {
          revealOnLoad('.subpage-header .relative > *', {
            y: 14,
            duration: 0.55,
            stagger: 0.06
          })
        }

        // Optional per-page choreography
        if (setup) {
          setup({ gsap, ScrollTrigger, revealOnLoad, revealOnScroll })
        }
      }, rootRef.value)

      return () => {
        ctx?.revert()
        ctx = null
      }
    })
  })

  onUnmounted(() => {
    mm?.revert()
    mm = null
    ctx?.revert()
    ctx = null
  })
}
