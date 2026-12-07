import Link from "next/link";
import Icon from "./Icon";
import Magnetic from "./Magnetic";
import styles from "./Button.module.css";

const VARIANTS = new Set(["primary", "secondary", "soft", "white", "glass", "text"]);
const SIZES = new Set(["l", "m", "s"]);
// Variants on a dark surface (or dark themselves): their accessories are
// white. The rest sit on light surfaces and get modra accessories.
const DARK = new Set(["primary", "glass"]);
const ICON_SIZE = { l: 20, m: 18, s: 16 };

/**
 * The site's one button (STYLEGUIDE §6 "Gumbi"). Renders a Next <Link> for
 * internal hrefs, <a> for external ones, <button> otherwise, and a <span>
 * with as="span" — the look of a button inside a card that is itself the
 * link (it reacts to that link's hover).
 *
 * - variant:
 *   primary   — modra, the most important action; one per screen
 *   secondary — 1px line, next to a primary
 *   soft      — tint, quiet actions in cards and tools
 *   white     — on modra (footer, modra sections)
 *   glass     — over a photo or video (hero)
 *   text      — a link in text and under sections ("Sve novosti →")
 * - size: l 64px (hero, CTA sections) · m 52px (content, default) ·
 *   s 44px (cards, tools)
 * - arrow: the circle on the right that turns −45° on hover, for a button
 *   that leads to a new page. On text, a plain arrow.
 * - icon: an Icon name before the label; without children the button is
 *   icon-only (round) and needs an aria-label.
 * - loading: spinner, disabled and aria-busy (load more, form submit).
 * - accessory: a smart extra on the right (ButtonThumbs, ButtonBadge,
 *   ButtonFaces, ButtonCodes), hidden from assistive tech, in the button's
 *   colours (white on primary / glass, modra on the rest). It takes the
 *   arrow's place. When it carries information, pass the same as text in
 *   accessoryLabel so it is part of the accessible name.
 * - magnetic: follows the pointer on hover devices (§8).
 */
export default function Button({
  href,
  as,
  variant = "primary",
  size = "m",
  arrow = false,
  icon,
  loading = false,
  accessory,
  accessoryLabel,
  magnetic = false,
  disabled,
  className,
  children,
  ...rest
}) {
  const kind = VARIANTS.has(variant) ? variant : "primary";
  const scale = SIZES.has(size) ? size : "m";
  const iconOnly = Boolean(icon) && (children === undefined || children === null || children === false);
  const showArrow = arrow && !accessory && !iconOnly;

  const classes = [
    styles.button,
    styles[kind],
    styles[scale],
    iconOnly ? styles.iconOnly : null,
    showArrow ? styles.withArrow : null,
    accessory ? styles.withAccessory : null,
    loading ? styles.loading : null,
    as === "span" ? styles.decorative : null,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      {loading ? (
        <span className={styles.spinner} aria-hidden="true" />
      ) : (
        icon && <Icon name={icon} size={ICON_SIZE[scale]} className={styles.icon} />
      )}
      {!iconOnly && (
        <span className={styles.label}>
          {children}
          {accessory && accessoryLabel && <span className="visually-hidden">{` (${accessoryLabel})`}</span>}
        </span>
      )}
      {accessory && (
        <span className={styles.accessory} aria-hidden="true">
          {accessory}
        </span>
      )}
      {showArrow && (
        <span className={styles.arrow} aria-hidden="true">
          <Icon name="arrow" size={kind === "text" ? 16 : ICON_SIZE[scale] - 3} />
        </span>
      )}
    </>
  );

  // The accessory components take their colours from this attribute.
  const tone = DARK.has(kind) ? "dark" : "light";
  const attributes = { "data-button-tone": tone, ...rest };

  let element;
  if (as === "span") {
    element = (
      <span className={classes} data-button-tone={tone} {...rest}>
        {content}
      </span>
    );
  } else if (href) {
    const external = /^(https?:)?\/\//.test(href) || href.startsWith("mailto:");
    element = external ? (
      <a href={href} className={classes} {...attributes}>
        {content}
      </a>
    ) : (
      <Link href={href} className={classes} {...attributes}>
        {content}
      </Link>
    );
  } else {
    element = (
      <button
        type="button"
        className={classes}
        disabled={disabled || loading}
        {...(loading ? { "aria-busy": true } : null)}
        {...attributes}
      >
        {content}
      </button>
    );
  }

  return magnetic ? <Magnetic>{element}</Magnetic> : element;
}
