# Design System & Interface Constraints (Anti-AI Slop Rules)

> **Core Philosophy:** These rules are constraints, not suggestions. When a rule conflicts with what you were about to generate, the rule wins. The goal is not "avoid a list of things." It is to make a deliberate choice in each place where the default would be decoration. If you remove a banned element and put nothing considered in its place, the result is worse, not better.

---

## 1. Colour Tokens (هوية وألوان شعار شركة كفاءة المعتمدة)

- **Primary Brand Accent (اللون البترولي / الفيروزي العميق للشعار):** 
  - Main Accent: `#248895` (مستوحى من خط كفاءة وأيقونات الشعار)
  - Deep / Hover State: `#1b6b77`
  - Subtle / Light Tint: `#eaf5f7` (خلفيات ناعمة، شارات تفعيل)
- **Secondary Brand Accent (اللون البرونزي / الذهبي المعتّق للنصوص):**
  - Bronze Tone: `#6c5633` (مستوحى من نص "مكتب كفاءة للإستقدام" والأرقام)
  - Dark Bronze / Headings: `#4d3d24`
  - Warm Light Tint: `#f9f7f3`
- **Neutrals (Warm Greys):**
  - Light Background: `#ffffff`
  - Subtle Background: `#fcfbfa` / `#f6f5f3`
  - Borders: `#e2dfda` (1px solid)
  - Dark Mode Background: `#111618` (داكن عميق مستوحى من نغمة البترولي)
  - Dark Mode Surface: `#182023`
  - Dark Mode Border: `#283438`
- **Strict Anti-AI Slop Rules:**
  - Banned: Blue→purple and indigo→violet gradients anywhere. No mesh or blurred blobs.
  - Banned: Gradient text (`background-clip: text`). All headings are solid `#111618` or `#4d3d24`.
  - Accent usage target: under 10% of the visible surface. If the page looks colourful, you have overused it.
  - Functional semantics only: Destructive (`#991b1b`), Success (`#166534`), Warning (`#854d0e`).

---

## 2. Depth and Separation

- **Banned Shadows on Static Elements:** No drop shadows on cards, sections, images, inputs, badges, and static buttons.
- **Permitted Shadows:** Shadows are permitted only on elements that truly overlay: dropdowns, popovers, modals, toasts. Keep them tight and low-opacity: `0 1px 2px rgba(0,0,0,0.06)`, not a 40px purple bloom.
- **Clean Hierarchy of Separation:** Separate blocks with:
  1. A 1px border (`border-step`),
  2. A background step (`bg-subtle`),
  3. Whitespace, in that order of preference. Whitespace is the best separator and costs nothing.
- **No Stacked Shadows:** Do not stack multiple shadows on one element to simulate depth.
- **Single Radius & Border:** Pick one border-radius value and one border colour, and use them everywhere.

---

## 3. Icons and Emoji

- **Banned AI Glyphs:** No sparkle icons: `✨`, `✦`, `✧`, `🪄` or any "AI shimmer" glyph in buttons, badges, logos, nav, headings, or product names. If a feature uses AI, state it clearly in plain words.
- **Banned Emoji in UI:** No emoji in headings, buttons, feature lists, badges, navigation, or empty states. Not `🚀`, not `⚡`, not `🎯`, not `🔥`. Emoji are user content, never interface.
- **Banned Icon Containers:** No tinted rounded square, no circle, no bordered box, no coloured chip behind an icon. The icon sits directly on the background at text size.
- **Icon Set Consistency:** Use one real icon set (Lucide Icons) at one stroke weight (1.5px or 1.75px). Monochrome, inheriting `currentColor`, sized to the text beside it.
- **Self-Explanatory Labels:** If a feature is clear from its label, it does not need an icon at all.

---

## 4. Typography and Copy

- **Banned Hype Buzzwords:** Unleash, supercharge, elevate, transform, revolutionise, empower, seamless, effortless, effortlessly, cutting-edge, game-changing, next-level, unlock, harness, robust, leverage, powerful, delve, paradigm, synergy. If a sentence survives deleting the adjective, delete the adjective.
- **Banned Em Dash (—) in UI Copy:** The em dash is a major AI signature. Write two sentences or use a comma. This applies to headings, body, tooltips, and empty states.
- **Concrete Nouns & Real Numbers:** Say what the product does in concrete terms. "Export to CSV in one click" beats "Seamlessly unlock your data's potential."
- **Typography Scale:** One type family (e.g., Plus Jakarta Sans / IBM Plex Sans Arabic). A real scale: `12 / 14 / 16 / 20 / 24 / 32 / 48`. No sizes between steps.
- **Alignment:** Body text is aligned to reading direction (right-aligned for Arabic RTL, left-aligned for English LTR). Center only short headings (under 3 words). Never center a paragraph over three lines. Cap measure at ~70 characters.
- **Sentence Case:** Sentence case for headings and buttons. No Title Case Everywhere, no ALL-CAPS except tiny labels with letter-spacing.

---

## 5. Motion and Interactions

- **Banned Button Animations:** No arrows inside buttons that slide on hover. No bouncing chevrons or looping idle animations.
- **Banned Hover Glow:** No box-shadow bloom, no coloured halo, no `scale()` above 1.02, no lift on hover for cards or buttons.
- **Standard Transitions:** Hover states change background or border colour only, at `120–160ms ease-out`.
- **Feedback Timing:** Animate opacity and transform only. Duration `120–200ms` for UI feedback, up to `300ms` for modals/drawers entering.
- **No Scroll Bloat:** No scroll-triggered fade-ins on every section. No parallax. No typewriter effect, no counters ticking up, no marquee of logos.
- **Reduced Motion:** Fully honour `prefers-reduced-motion`.

---

## 6. Scale and Proportion

- **Hero Headline:** `40–56px` on desktop, `28–34px` on mobile. Never `72px+`.
- **Text Sizing:** Body text `15–16px`. Secondary text `13–14px`. Nothing below `12px`.
- **Buttons:** `36–44px` tall, padding sized to the label. Never full-width on desktop.
- **Section Padding:** `64–96px` vertical on desktop, `40–56px` on mobile. Not `160px+`.
- **Content Max-Width:** `1100–1280px`. Text columns capped at ~65–70 characters.
- **Inline Icons:** `16–20px`. Standalone icons: `24px`. No `48px+` decorative icons.
- **Hero Viewport:** No section is full viewport tall just for impact. The hero should always show that content continues below it.
- **Spacing Grid:** Every spacing value is a multiple of 4 (4px, 8px, 12px, 16px, 24px, 32px, 48px, 64px).

---

## 7. Layout and Structure

- **Banned Eyebrow Badges:** No pill above the hero reading "Introducing v2.0", "AI-Powered", "New", or "Trusted by developers".
- **Real Content Structure:** Do not reproduce the generic template order (hero → logo strip → 3 features → testimonial → pricing → FAQ → CTA). Build only the sections this product actually needs.
- **Adaptive Grids:** Feature grids do not have to be 3 columns of equal-length cards. Let real content set the shape.
- **Asymmetry:** Not everything is centered. Not everything is a card. Not every corner is fully rounded.
