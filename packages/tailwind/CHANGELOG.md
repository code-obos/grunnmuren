# @obosbbl/grunnmuren-tailwind

## 2.15.0

### Minor Changes

- f30e380: Toggletip is now white with a blue border and dark blue text, so it is readable on any background. This changes the look of every toggletip (visual change).

## 2.14.1

### Patch Changes

- 93305a6: `UNSAFE_Drawer` is now built on react-aria-components `Sheet`, so it can be swiped away (on touch, and with a trackpad or mouse wheel on desktop). Requires `react-aria-components` 1.23 (and `react-aria` 3.54, `react-stately` 3.52). If your app also depends on any of them directly, bump them too so you don't end up with two copies (`pnpm why react-aria-components` shows it).
  
  Breaking: `Drawer` now takes Sheet's own props instead of our Modal-style ones. Sheet props like `swipeDirection` and `snapPoints` are passed straight through. Inside a drawer, `Dialog` is now the scroll container.
  
  Migration (beta):
  
  | Before                  | After                                                                                     |
  | ----------------------- | ----------------------------------------------------------------------------------------- |
  | `placement`             | `position`, same values (`right` is still the default), plus `start`/`end` that flip in RTL |
  | `isDismissable={false}` | `preventDismissal` (also blocks swiping)                                                  |
  | `isDismissable={true}`  | remove it, dismissable is the default                                                     |
  | `zIndex`                | unchanged                                                                                 |
  
  ```diff
  - <Drawer placement="left" isDismissable={false}>
  + <Drawer position="left" preventDismissal>
      <Dialog>...</Dialog>
    </Drawer>
  ```

## 2.14.0

### Minor Changes

- febef86: Themes can set font weights (`--gm-font-weight-regular`, `-medium`, `-semibold`, `-bold`, or `font-weight.*` in `grunnmuren-theme`). `font-normal`, `font-medium`, `font-semibold`, `font-bold`, `strong` and prose follow them. The defaults are unchanged.

### Patch Changes

- a6d5a49: The quote mark on `blockquote` is OBOS Text and follows the blockquote's weight (medium), instead of OBOS Display.
- a6d5a49: The step numbers in Stepper and inline `code` in prose are `font-medium` instead of `font-semibold`. OBOS Text has no semibold, so they rendered as a faked bold of Medium.
- a6d5a49: Bold text in prose headings (`h1` to `h4`) uses the same weight token as the matching heading class (`--gm-heading-xl-font-weight` and so on) instead of the bold weight. OBOS Display only has semibold, so it already rendered the same, but now it follows a theme's heading weights.

## 2.13.0

### Minor Changes

- 9fa86bc: `generateRole` takes `{ base: 'light' }` for roles with a light base and dark text on it, like warning. Without it the base is always pulled down to a dark colour with white text, which turns a light amber brown. The default is unchanged. `{ base: 'auto' }` picks between the two from the colour you give, so a yellow primary gets dark text and a dark warning gets white.

## 2.12.0

### Minor Changes

- 0bd152f: `grunnmuren-theme` and `buildTheme` take a theme's fonts as `{ "font-family": { "text": "Assistant, sans-serif", "display": "..." } }`. A value is font names split by commas, and anything else, like a `;` or `url(`, is an `invalid-font-family` error, since it goes straight into the CSS. The `@font-face` rules for the files are still the app's own.
- 4fc37ad: A theme can set its own fonts with `--gm-font-family` and `--gm-font-family-display`. `font-text` and `font-display` read them, and so does text without a font class inside the theme, e.g. `[data-theme='x'] { --gm-font-family: Assistant, sans-serif; }`. The app loads the font files itself. Without a theme the fonts are the same as before.

## 2.11.0

### Minor Changes

- b5cb8fb: Add `--gm-blockquote-*` tokens. `blockquote` reads them and grows smoothly from 19px to 21px with the viewport instead of jumping at lg, with the quote mark and its column in em so they follow the text. A theme can set the tokens too.
- 4307bb1: `heading-s` (and `h4` in `prose`) uses the display font in semibold, like `heading-xl`, `heading-l` and `heading-m`.
- 4352d04: Add `--gm-radius-base`. Every `rounded-*` step is now a multiple of it, so a theme can round or square off the whole scale with one value, e.g. `[data-theme='x'] { --gm-radius-base: 0; }`. A theme can still set a single step like `--gm-radius-lg`. Without a theme every corner is the same as before.
  
  For now that's for themes written in CSS. `grunnmuren-theme` and the theme builder in the docs only do colours, and radius support there comes later.
  
  `<ProgressBar>` uses `rounded-sm` instead of `rounded`, which is the same size but follows the theme.
- 81134dd: `grunnmuren-theme` and `buildTheme` take radius too: `{ "radius": { "base": "0.5rem" } }`, and single steps like `radius.lg`. A value is a length in rem, px or em, or `0`, and anything else is an `invalid-dimension` error. The radius tokens are listed in `tokens/themeable.json`, which is where other kinds of tokens, like fonts, go later.
- b86eae3: A theme can set its own fonts with `--gm-font-family` and `--gm-font-family-display`. `font-text` and `font-display` read them, and so does text without a font class inside the theme, e.g. `[data-theme='x'] { --gm-font-family: Assistant, sans-serif; }`. The app loads the font files itself. Without a theme the fonts are the same as before.
- 81134dd: Add `--gm-opacity-scrim` (0.25) and `--gm-color-scrim`, the neutral base colour at that opacity, with a `bg-scrim` utility. `<Modal>` and `<Drawer>` use it for the dimmed page behind them, which looks exactly as before. A theme can set the opacity, and `grunnmuren-theme` takes it as `{ "opacity": { "scrim": 0.4 } }`.
- f4598cc: Add `--gm-space-base` (0.25rem), which Tailwind's `--spacing` now reads, so a theme tightens or loosens every `p-*`, `m-*`, `gap-*`, `w-*`, `h-*` and so on with one value. The `--gm-space-*` steps are worked out from it too, apart from `--gm-space-px`. Nothing changes without a theme. `grunnmuren-theme` takes it as `{ "spacing": { "base": "0.3125rem" } }`.

### Patch Changes

- 25c5f54: `footnote` is deprecated, use `description` instead. It has no design token and isn't in Figma. It still works as before, and is removed in the next major.
  
  `<FileUpload>` uses `description` for the file extension and size, so that text is 14px instead of 12px.
- b5cb8fb: `description` reads the `--gm-description-*` tokens, so its line height is 21px like in Figma, instead of 22px (23px from lg). It also follows a theme that sets those tokens.
- 96496e0: The touch targets in the components are at least `44px` (`min-h-[44px]` and `min-w-[44px]`) instead of the 11 step. They keep WCAG's minimum even if `--spacing` changes later, and grow with bigger text instead of cutting it off. The text in the secondary Tabs sits 2px higher, centred in the tab.
- f02ed16: - `<VideoLoop>` and `<Carousel>` read the reduced motion preference with `useSyncExternalStore`, so a client-side render gets the right value straight away instead of on the next render.
  - `<Carousel>` numbers its items without changing a variable during render.
- c322108: `paragraph` and paragraphs in `prose` read the `--gm-paragraph-*` tokens, so their line height is now 24px instead of 26px, the same as in Figma. They also follow a theme that sets those tokens.
- ff66218: `prose` reads the `--gm-paragraph-*` tokens on its root too, so its line height is 24px instead of 28px and lists line up with the paragraphs. A theme that changes the paragraph tokens reaches lists and other body text in `prose`, not just paragraphs.

## 2.10.0

### Minor Changes

- 8863ffc: Add `generateRole(color)` to `@obosbbl/grunnmuren-tailwind/theme`. It makes every variant of a role from one colour, with the lightness of Grunnmuren's own roles so the contrast pairs hold. `CONTRAST_PAIRS` and `contrastRatio` are exported too, for checking every pair and not just the ones a theme changes.

## 2.9.0

### Minor Changes

- 764a5af: Tighten the line-height of heading-xl, heading-l and heading-m, use the display font for heading-m, and adjust lead-sm to 20px medium.

## 2.8.0

### Minor Changes

- 39ad0b4: New `grunnmuren-theme` CLI, which builds a theme's colours from a JSON file with Grunnmuren's token names. A typo in a hand-written custom property silently does nothing and nobody checks a theme's contrast, so it fails on unknown tokens, invalid colours and circular references, and warns about contrast below WCAG 2.2 AA, using the same pairs as Grunnmuren's own roles wherever the theme changes a colour. `--strict` fails on contrast too, and then writes no CSS.
  
  ```sh
  npx grunnmuren-theme my-project.json --out my-project.css
  ```
  
  It reads Designsystemet's token paths (`color.primary.base-default`) too.
  
  `data-color` takes every role now, `success`, `danger`, `warning` and `info` too, like it does in Designsystemet.
  
  The same check is exported as `buildTheme` from `@obosbbl/grunnmuren-tailwind/theme`, which is also what the theme guide in the docs runs on. The colour tokens are exported as data from `@obosbbl/grunnmuren-tailwind/colors.json`.

## 2.7.0

### Minor Changes

- 52fb04a: The CSS in the Tailwind package reads the role tokens too, so it follows a `data-theme` like the components: the page text and background, text selection, Pagination, Toggletip, Stepper and `prose`. Nearly all of it computes to the same colours as before.
  
  `prose` no longer reads Tailwind's own grey palette. Captions, code, `kbd`, the `pre` background and the table borders move from Tailwind's cool greys to the OBOS greys. The focus outlines stay as they are on purpose, a theme can't change them.
- abbbfa7: `heading-xl` to `heading-xs`, `lead` and `lead-sm` scale smoothly with the viewport through the `clamp()` tokens, instead of jumping in size at `lg`. The smallest and largest sizes are the same as before, but everything in between changes, so every heading on every page moves a little.
  
  The line height comes from the tokens too, 1.5 on every level. That's looser than today on `heading-xl` (about 1.3) and slightly tighter on the others (about 1.55 to 1.6).

## 2.6.0

> [!WARNING]
> We're in the middle of introducing design tokens. Even though this is a minor release, the token layer, `data-theme` and `data-color` are very experimental. Names, values and which tokens a theme can set may still change in a minor or patch release, so don't build anything critical on top of them yet.

### Minor Changes

- 8a7bd6f: Adds the rest of the role colours from the design team's token set: all 16 roles for `success`, `danger`, `warning` and `info`, each with a utility such as `bg-success-surface-default` or `text-danger-text-subtle`. Also adds size, line height and letter spacing for `--gm-paragraph-medium-*` and `--gm-description-medium-*`, next to the font weight that was already there.
  
  The token CSS is now generated from that token set instead of being ported by hand. Every existing variable keeps its name and value.
- 3371197: Add the semantic token layer from the design team's token set. Every `--gm-*` primitive and role token (`primary`, `accent`, `neutral`, `success`, `danger`, `warning`, `info`) is now available as a CSS custom property, and each role colour gets a utility such as `bg-primary-base-default` or `text-neutral-text-subtle`.
  
  This is purely additive. No existing utility, colour or rule changes, and nothing uses the new tokens yet. Spacing and type tokens are exposed as custom properties only and are not mapped onto Tailwind's own keys. Radius keeps using Tailwind's own scale.
  
  Also adds a `prefers-reduced-motion` block that zeroes the movement durations (`curtain`, `reveal`, `slide`).
- 5c32652: Adds `data-theme` and `data-color`, so an app can theme Grunnmuren itself. A theme is a `[data-theme='…']` rule in the app's own CSS that sets `--gm-*` primitives or role colours, and it works on part of a page too. The README lists which tokens a theme can set. Those are now public API. `data-color` picks which role (`primary`, `accent` or `neutral`) the new short utilities such as `bg-base-default` and `text-text-default` use.
  
  Radius now goes through `--gm-radius-*` so a theme can change it. The values are still Tailwind's, so no `rounded-*` changes. Note that if you override `--radius-*` in your own `@theme` and also use `data-theme`, the override doesn't reach inside the `data-theme`: set `--gm-radius-*` instead.
  
  The reduced-motion durations are now `!important`, so a theme can't turn reduced motion off by setting its own durations.

### Patch Changes

- 4d43ae3: `primary-base-default` is dark blue (`#002169`, blue-900) and `accent-base-default` dark green (`#00524C`, green-900), instead of blue-500 and green-500. Dark blue and dark green are OBOS' colours, so `bg-primary-base-default` and `bg-accent-base-default` now match `bg-blue-dark` and `bg-green-dark`.

## 2.5.0

### Minor Changes

- d7b4898: Add a `lead-sm` typography utility — a smaller, supplementary lead (19px mobile / 22px desktop, regular weight) for the right size contrast against `heading-l`. Works both as a standalone utility and inside `prose`.

## 2.4.12

### Patch Changes

- b24aa9a: Add `UNSAFE_Toggletip` component (beta) and supporting `gm-toggletip` and `gm-toggletip-trigger` utility classes.

## 2.4.11

### Patch Changes

- 1742da7: Add `UNSAFE_Pagination` component (beta) and supporting `pagination` and `pagination-ellipsis` utility classes.

## 2.4.10

### Patch Changes

- ad72164: Fix `layout-subgrid-*` shared styles being dropped in some consumer production builds by inlining `layout-grid-gap-x` and `grid` into each `layout-subgrid-N` utility
- 85e2f69: Prose: reuse `blockquote` utility for `<blockquote>` inside `prose` so both share the same typography

## 2.4.9

### Patch Changes

- 7cda9fc: Add OBOSText-MediumItalic font face for italic + font-weight 500 combination

## 2.4.8

### Patch Changes

- 8609e6a: Blockquote: adjust font-size, line-height and quote mark proportions

## 2.4.7

### Patch Changes

- e4144d7: Fixes issues with the default `.layout-grid` `col-*` styles.

## 2.4.6

### Patch Changes

- 7081a43: Make it easier to override col-span for `layout-grid` items

## 2.4.5

### Patch Changes

- 906311f: Fixes the width of `<UNSAFE_Stepper>` in horizontal orientation (mobile), so that it grows to the full width of it's container.

## 2.4.4

### Patch Changes

- ff64fb1: small changes to LinkList:
  - refactor: use Tailwind utility classes
  - feat: add prop `layout` to `<LinkListContainer>` to select between `grid` and `stack`, defaults to `stack`.
  - refactor: use cloneElement instead of React Context
  - fix: don't overwrite `animateIcon` prop on `<Link>` if specified
- 1a11122: add new (beta) component: `<Stepper>`.

  A stepper can be used to indicate progress through a predefined process.
  It makes it possible for the user to perceive how much is completed, how much that remains and what the current step is.
  It is commononly used as a form wizard.

  ```tsx
  import { UNSAFE_Step as Step, UNSAFE_Stepper as Stepper, UNSAFE_Link as Link } from '@obosbbl/grunnmuren-react';

  const MySteps = () => {
    const [activeStep, setActiveStep] = useState(0);

    return (
      <Stepper activeStep={activeStep} onStepChange={setActiveStep}>
        <Step state="completed">
          <Link href="/skjema-steg-1">Personalia</Link>
        </Step>
        <Step progress={50}>
          <Link>Kontaktinformasjon</Link>
        </Step>
        <Step isDisabled>
          <Link>Fakturainformasjon</Text>
        </Step>
        <Step isDisabled>
          <Link>Oppsummering</Text>
        </Step>
      </Stepper>
    );
  }
  ```

## 2.4.3

### Patch Changes

- 349307f: Export a footnote-utility for 12px font size

## 2.4.2

### Patch Changes

- 6dd0def: The layout-grid classes are moved to the @utility layer, this way the classes work with IntelliSense and has better compatability with other utility classes (especially important for controlling the `display` CSS property)

## 2.4.1

### Patch Changes

- 25b08b0: Fixes incorrect composition of the `layout-gap-x` utility class. The issue caused the wrong gap on on all screen sizes larger than the `sm` breakpoint. This was visible in the `Card` component in `grunnmuren-react` as well.

## 2.4.0

### Minor Changes

- 440543f: ## New classes for layout grids
  You can now use the classes `layout-grid-gap-x`, `layout-grid`, `layout-grid-container` and `layout-subgrid-1`-`layout-subgrid-12` to set up layout grids pages so that all your content aligns.

  ### `layout-grid-gap-x`

  Defines the layout grid column spacing responsively.

  ### `layout-grid`

  Sets up a responsive 14 column grid with `layout-grid-gap-x`.

  ### `layout-grid-container`

  Combines `layout-grid` with the `container` class, which makes up the new page container.

  ### `layout-subgrid-1`-`layout-subgrid-12`

  Until there is better support for `subgrid` in CSS, you can use these classes to set up subgrids that aligns with `layout-grid`.

### Patch Changes

- 1c04f75: Extract styles for the `<LinkList>` components to component classes. This makes them reusable outside React, and makes the implementation and CSS for the component more readable.
- 0f8cd6d: Styles for headings and icons inside link lists.

## 2.3.2

### Patch Changes

- 5bacc38: Removes redundant margin on first-child/last-child elements inside lists in `prose`.
- 9112180: Fix `<h5>` styles in `prose`

## 2.3.1

### Patch Changes

- 0b9df57: Use same styles for links in prose as the `<Link>` component in grunnmuren-react.

## 2.3.0

### Minor Changes

- 709a82a: Add new utility classes for layout x/y gap.

## 2.2.2

### Patch Changes

- 0d0b664: Use `font-weight 500` in prose instead of `600`.

## 2.2.1

### Patch Changes

- d611103: add `prose-white` to override `prose` to use white text, suitable for use on dark blue backgrounds.

  eg: `<div class="bg-blue-dark prose prose-white">...</div>`

## 2.2.0

### Minor Changes

- 841009a: # Carousel

  ## grunnmuren-react

  New `Carousel` component that can be used for any content, all though primarily intended for media such as images and `VideoLoops`.

  ## Usage

  ```tsx
  <Carousel>
    <CarouselItems>
    <CarouselItem>
      <Media>
        <img
          src="https://cdn.sanity.io/media-libraries/mln4u7f3Hc8r/images/410001cfde5211194e0072bf39abd3214befb1c2-1920x1080.jpg?auto=format"
          alt=""
        />
      </Media>
    </CarouselItem>
    <CarouselItem>
      <Media>
        <img
          src="https://cdn.sanity.io/media-libraries/mln4u7f3Hc8r/images/da49bd3a8e2175a547da4c69c9dbce718c077fcb-1920x1280.jpg?auto=format"
          alt=""
        />
        </CarouselI
    </Media>tem>
    <CarouselItem>
      // This image has a portrait aspect ratio
      <Media fit="contain">
        <img
          src="https://cdn.sanity.io/media-libraries/mln4u7f3Hc8r/images/da49bd3a8e2175a547da4c69c9dbce718c077fcb-1920x1280.jpg?auto=format"
          alt=""
        />
      </Media>
    </CarouselItem>
    <CarouselItem>
      <Media>
        <img
          src="https://cdn.sanity.io/media-libraries/mln4u7f3Hc8r/images/da49bd3a8e2175a547da4c69c9dbce718c077fcb-1920x1280.jpg?auto=format"
          alt=""
        />
      </Media>
    </CarouselItem>
    </CarouselItems>
  </Carousel>
  ```

  Use the `fit` prop on the `<Media>` primitive to control the `object-fit` (`cover` | `contain`) behavior of it's children, this is a way to prevent cropping of images in portrait format. This defaults to `cover`, so for portrait images set it to `contain`.

  ### In Hero

  The component can also be used inside the `<Hero>` component:

  ```tsx
  <Hero variant="full-bleed">
    <Content>
      <Heading level={1}>Ulven</Heading>
      <Description>– et nytt nabolag i Oslo</Description>
    </Content>
    <Carousel>
      <CarouselItems>
        <CarouselItem>
          <CarouselItem>
            <Media>
              <VideoLoop
                src="https://res.cloudinary.com/obosit-prd-ch-clry/video/upload/v1732199756/Mellom%20husene/Frysja_Loop2.mp4"
                format="mp4"
                alt="En postbil kjører rundt i det moderne nabolaget på Frysja. Her finnes det fine uteområder, med husker og kafeer."
              />
            </Media>
          </CarouselItem>
        </CarouselItem>
        <CarouselItem>
          <Media>
            <img
              src="https://cdn.sanity.io/media-libraries/mln4u7f3Hc8r/images/da49bd3a8e2175a547da4c69c9dbce718c077fcb-1920x1280.jpg?auto=format"
              alt=""
            />
          </Media>
        </CarouselItem>
        <CarouselItem>
          <Media>
            <img
              src="https://cdn.sanity.io/media-libraries/mln4u7f3Hc8r/images/da49bd3a8e2175a547da4c69c9dbce718c077fcb-1920x1280.jpg?auto=format"
              alt=""
            />
          </Media>
        </CarouselItem>
        <CarouselItem>
          // This image has a portrait aspect ratio
          <Media fit="contain">
            <img
              src="https://cdn.sanity.io/media-libraries/mln4u7f3Hc8r/images/da49bd3a8e2175a547da4c69c9dbce718c077fcb-1920x1280.jpg?auto=format"
              alt=""
            />
          </Media>
        </CarouselItem>
        <CarouselItem>
          <Media>
            <img
              src="https://cdn.sanity.io/media-libraries/mln4u7f3Hc8r/images/da49bd3a8e2175a547da4c69c9dbce718c077fcb-1920x1280.jpg?auto=format"
              alt=""
            />
          </Media>
        </CarouselItem>
      </CarouselItems>
    </Carousel>
  </Hero>
  ```

  ## grunnmuren-tailwind

  A new `scrollbar-hidden` utility class has been added which hides scorllbar visually. This is needed in the `<Carousel>` component, as it uses `snap-scroll`.

## 2.1.0

### Minor Changes

- 387463d: Added new breakpoints for large screens: 3xl (108rem) and 4xl (120rem). This enables better control of elements that spans the entire viewport.

## 2.0.3

### Patch Changes

- 2ef9b6c: Fix the `line-height` of the `heading-s` class. The correct `line-height` is `1.875rem`, but it was set to `1.1875rem` for small screens.

## 2.0.2

### Patch Changes

- 04533db: export font.css and tailwind-typography.css to the bundle
- 190b924: Remove unused tailwind-deps

## 2.0.1

### Major Changes

- 8ad2fcd: V2 canary release
- f63006a: Fix font-weight on strong tags in prose content (use 500 instead of 600)
- 436ea29: # Upgrade to Tailwind 4

  Tailwind is upgraded to v4. The `grunnmuren-tailwind` package is now CSS-first configured. And the previously exposed JS config file is now replaced by a CSS config file.

  The `legacyV1Compatibility` option is removed, so your project has to be fully upgraded to Grunnmuren v2.

  The `includeFontFallback` option is also removed, and a font fallback will automatically be applied to the OBOS fonts by defaullt.

  ## Migration
  1. Upgrade your project to Tailwind 4. You can try the [migration guide](https://tailwindcss.com/docs/upgrade-guide)
     from tailwind.
  2. Add `@import "@obosbbl/grunnmuren-tailwind";` to the top of the main CSS file of your project. This is the new CSS configuration file for Grunnmuren.
  3. If you have a JS/TS `tailwind.config` in your project and would like to keep it. You can include it in the main CSS file (mentioned in step 2), by using the `@config` directive, e.g: `@config '../tailwind.config.ts';`. Read more [here](https://tailwindcss.com/docs/functions-and-directives#compatibility).
  4. Finally, if you would like to get rid of the old `tailwind.config`. You can move all your configuration to the main CSS file of your project. Tailwind 4 has automatic content detection, but if you need to include some excluded source you can use the `@source` directive, e.g: `@source "./node_modules/@obosbbl/grunnmuren-react/dist";`. You can also extend the `@obosbbl/grunnmuren-tailwind` config by using various directives such as `@base` or `@theme`.

  Here is an example of what your main CSS file **might** look like after migration:

  ```CSS
  @import "@obosbbl/grunnmuren-tailwind";

  @source "../../node_modules/@obosbbl/grunnmuren-react/dist";
  @source "../../node_modules/@code-obos/obos-layout/dist"

  @theme {
    --animate-custom: custom-animation 1s ease-in-out infinite;
    @keyframes custom-animation {
      0%,
      100% {
        transform: rotate(-3deg);
      }
      50% {
        transform: rotate(3deg);
      }
    }
  }

  @utility my-custom-util {
    @apply flex flex-col min-h-screen;
  }
  ```

- 5a9534b: BREAKING CHANGE: Update font setup to include new font-family, `OBOSDisplay`.
  - Remove OBOSText-Bold in favor of OBOSDisplay-SemiBold.
  - Change font-family of `heading-xl` and `heading-l` to OBOSDisplay.
  - Change name of font-family `OBOSFont` to `OBOSText` to make the distinction between OBOSDisplay and OBOSText clearer.
  - Remove Tailwind's default `font-sans` utility in favor of `font-display` and `font-text` to change the font family.
    - If you were previously using next/font and extending the font family in your Tailwind configuration to support that, you should remove all this as the preset now includes an in built font-fallback.

- 6482fad: Updated typography design.
  - BREAKING: Deprecate `.h1`, `.h2`, `.h3` and `.h4` classes
  - Add heading classes with "t-shirt sizes": `.heading-xl`, `.heading-l`, `.heading-m`, `.heading-s` and `.heading-xs`
  - Add classes: `.paragraph`, `.lead`, `.blockquote` and `.description`
    New design on `<h1>`-`<h4>` for both utility classes and prose.
  - Update lineheight and fontsize for all typograhpy
  - Update `.prose` class with new typography.

### Minor Changes

- a0bdc73: feat: built in font optimization with a fallback font, in similar vein to next/font. Enabled by default, can be disabled by passing `includeFontFallback: false` to the preset.
- b5c86a5: Exposes custom properties for container width and gutter, along with all custom colors.
- 7621625: add Tailwind animation plugin

### Patch Changes

- f457060: include Tailwind's default `font-mono` utility for setting the font family.

  OBOS doesn't have a monospaced font, so we use Tailwind's default here.

- 06a7fa3: Add back missing `.page-layout` and `.page-layout-main` classes that were removed by mistake in v2.
  This should fix layouts where the main page content isn't tall enough to push the footer down to the bottom
  of the screen.
- 066c74f: Increases breakpoint from `md` to `lg` for mobile font styles on typography
- ab9d08a: Add custom styling to `<code>` in prose content
- 8fe9e00: fix: use correct font-family for headings in v1 compatibility mode
- f096065: Standardizes focus styles.
- 585e6da: Fixes the custom colors so they work with tailwinds [opacity modifier](https://tailwindcss.com/docs/text-color#changing-the-opacity)
- 6b2f461: Fixes styling on lists in prose.
- 7a62218: Set tailwindcss 3.4.0 as the minimum peer dep
- 7190630: minor adjustment of heading sizes

## 2.0.0-canary.12

### Patch Changes

- ab9d08a: Add custom styling to `<code>` in prose content

## 2.0.0-canary.11

### Major Changes

- f63006a: Fix font-weight on strong tags in prose content (use 500 instead of 600)

## 2.0.0-canary.10

### Patch Changes

- 585e6da: Fixes the custom colors so they work with tailwinds [opacity modifier](https://tailwindcss.com/docs/text-color#changing-the-opacity)

## 2.0.0-canary.9

### Patch Changes

- f457060: include Tailwind's default `font-mono` utility for setting the font family.

  OBOS doesn't have a monospaced font, so we use Tailwind's default here.

## 2.0.0-canary.8

### Patch Changes

- f096065: Standardizes focus styles.

## 2.0.0-canary.7

### Minor Changes

- b5c86a5: Exposes custom properties for container width and gutter, along with all custom colors.

## 2.0.0-canary.6

### Patch Changes

- 066c74f: Increases breakpoint from `md` to `lg` for mobile font styles on typography

## 2.0.0-canary.5

### Patch Changes

- 6b2f461: Fixes styling on lists in prose.

## 2.0.0-canary.4

### Patch Changes

- 8fe9e00: fix: use correct font-family for headings in v1 compatibility mode

## 2.0.0-canary.3

### Major Changes

- 5a9534b: BREAKING CHANGE: Update font setup to include new font-family, `OBOSDisplay`.
  - Remove OBOSText-Bold in favor of OBOSDisplay-SemiBold.
  - Change font-family of `heading-xl` and `heading-l` to OBOSDisplay.
  - Change name of font-family `OBOSFont` to `OBOSText` to make the distinction between OBOSDisplay and OBOSText clearer.
  - Remove Tailwind's default `font-sans` utility in favor of `font-display` and `font-text` to change the font family.
    - If you were previously using next/font and extending the font family in your Tailwind configuration to support that, you should remove all this as the preset now includes an in built font-fallback.

- 6482fad: Updated typography design.
  - BREAKING: Deprecate `.h1`, `.h2`, `.h3` and `.h4` classes
  - Add heading classes with "t-shirt sizes": `.heading-xl`, `.heading-l`, `.heading-m`, `.heading-s` and `.heading-xs`
  - Add classes: `.paragraph`, `.lead`, `.blockquote` and `.description`
    New design on `<h1>`-`<h4>` for both utility classes and prose.
  - Update lineheight and fontsize for all typograhpy
  - Update `.prose` class with new typography.

### Minor Changes

- a0bdc73: feat: built in font optimization with a fallback font, in similar vein to next/font. Enabled by default, can be disabled by passing `includeFontFallback: false` to the preset.

### Patch Changes

- 06a7fa3: Add back missing `.page-layout` and `.page-layout-main` classes that were removed by mistake in v2.
  This should fix layouts where the main page content isn't tall enough to push the footer down to the bottom
  of the screen.

## 2.0.0-canary.2

### Minor Changes

- 7621625: add Tailwind animation plugin

### Patch Changes

- 7a62218: Set tailwindcss 3.4.0 as the minimum peer dep

## 2.0.0-canary.1

### Patch Changes

- 7190630: minor adjustment of heading sizes

## 2.0.0-canary.0

### Major Changes

- 237d9cb7: V2 canary release
