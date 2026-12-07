import Link from "next/link";
import ArrowCircle from "@/components/ui/ArrowCircle";
import Button from "@/components/ui/Button";
import { ButtonBadge, ButtonCodes, ButtonFaces, ButtonThumbs } from "@/components/ui/ButtonAccessories";
import Chip from "@/components/ui/Chip";
import Eyebrow from "@/components/ui/Eyebrow";
import Icon, { ICON_NAMES } from "@/components/ui/Icon";
import Photo from "@/components/ui/Photo";
import Hero from "@/components/layout/Hero";
import BlockRenderer from "@/components/blocks/BlockRenderer";
import styles from "./styleguide.module.css";

import HoverOptions from "./HoverOptions";

export const metadata = {
  title: "Styleguide",
  robots: { index: false, follow: false },
};

// A living check of design/STYLEGUIDE.md against the real components.
// TODO: every text below is placeholder content for this page only —
// obviously fake, per CLAUDE.md.

const COLOURS = [
  ["--pfst-modra", "PFST modra"],
  ["--pfst-plava", "PFST plava"],
  ["--color-bg", "Pozadina"],
  ["--color-surface", "Površina"],
  ["--color-text-muted", "Prigušeni tekst"],
  ["--color-text-on-dark", "Tekst na modroj"],
  ["--color-line", "Linija"],
  ["--color-deep", "Duboka (učitavanje)"],
  ["--tint-plava-1", "Nijansa plava 1"],
  ["--tint-plava-2", "Nijansa plava 2"],
  ["--tint-plava-3", "Nijansa plava 3"],
  ["--tint-modra-1", "Nijansa modra 1"],
  ["--tint-modra-2", "Nijansa modra 2"],
  ["--color-error", "Greška"],
  ["--color-success", "Uspjeh"],
];

const TYPE = [
  ["hero", "Hero — Znanje koje plovi"],
  ["pageTitle", "Naslov stranice"],
  ["h2", "Naslov sekcije"],
  ["statement", "Izjava u dva retka teksta"],
  ["h3", "Velika kartica"],
  ["titleL", "Title L — naslov"],
  ["titleM", "Title M — naslov novosti"],
  ["titleS", "Title S — pločica, redak"],
  ["bodyL", "Body L — uvodni tekst stranice, najviše oko šezdeset znakova u retku."],
  ["body", "Body — osnovni tekst. Čćžšđ ČĆŽŠĐ."],
  ["small", "Small — datumi, opisi, sekundarni tekst"],
  ["label", "Label — oznaka"],
  ["micro", "Micro — sitna oznaka"],
];

// Fake WordPress blocks, shaped like the live payload (CLAUDE.md).
const PROSE_BLOCKS = [
  {
    name: "core/heading",
    attributes: { level: 2, content: "TODO naslov sekcije" },
  },
  {
    name: "core/paragraph",
    attributes: {
      content: 'TODO odlomak teksta s <a href="/styleguide">poveznicom unutar sadržaja</a> i <strong>naglašenim dijelom</strong>.',
    },
  },
  {
    name: "core/list",
    attributes: { ordered: false },
    innerBlocks: [
      { name: "core/list-item", attributes: { content: "TODO prva stavka" } },
      { name: "core/list-item", attributes: { content: "TODO druga stavka" } },
    ],
  },
  { name: "core/heading", attributes: { level: 3, content: "TODO podnaslov" } },
  {
    name: "core/table",
    attributes: {
      headers: ["Ime Prezime", "Zvanje", "E-pošta"],
      rows: [
        ["Ime Prezime", "TODO", '<a href="mailto:todo@example.com">todo@example.com</a>'],
        ["Ime Prezime", "TODO", '<a href="mailto:todo@example.com">todo@example.com</a>'],
      ],
    },
  },
  {
    name: "core/details",
    attributes: { summary: "TODO pitanje harmonike", showContent: false },
    innerBlocks: [{ name: "core/paragraph", attributes: { content: "TODO odgovor." } }],
  },
  {
    name: "core/details",
    attributes: { summary: "TODO otvorena harmonika", showContent: true },
    innerBlocks: [{ name: "core/paragraph", attributes: { content: "TODO sadržaj." } }],
  },
  {
    name: "core/file",
    attributes: {
      href: "/styleguide",
      fileLabel: "TODO dokument.pdf",
      extension: "pdf",
      filesizeHuman: "000 KB",
    },
  },
];

function Section({ title, children }) {
  // aria-labelledby takes a space-separated list, so the id has no spaces.
  const id = `sg-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <section className={styles.section} aria-labelledby={id}>
      <h2 id={id} className={styles.sectionTitle}>
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function StyleguidePage() {
  return (
    <>
      <Hero photo={{ tag: "Foto · TODO styleguide" }} labelledBy="sg-title">
        <div className={styles.header}>
          <Eyebrow tone="dark">Styleguide</Eyebrow>
          <h1 id="sg-title">Primitivi</h1>
        </div>
      </Hero>
      <div className={styles.page}>
        <Section title="Boje">
          <ul className={styles.swatches} role="list">
            {COLOURS.map(([token, label]) => (
              <li key={token} className={styles.swatch}>
                <span className={styles.swatchColour} style={{ "--swatch": `var(${token})` }} />
                <span className={styles.swatchLabel}>{label}</span>
                <code className={styles.swatchToken}>{token}</code>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Tipografija">
          <ul className={styles.typeList} role="list">
            {TYPE.map(([key, sample]) => (
              <li key={key} className={styles.typeRow}>
                <code className={styles.typeKey}>{key}</code>
                <span className={styles[`t_${key}`]}>{sample}</span>
              </li>
            ))}
            <li className={styles.typeRow}>
              <code className={styles.typeKey}>num</code>
              <span className="num">12. 11. 2026. · 2026./2027.</span>
            </li>
          </ul>
        </Section>

        <Section title="Osnovni gumbi">
          <div className={styles.row}>
            <Button href="/styleguide">Glavni</Button>
            <Button href="/styleguide" arrow magnetic>
              Glavni sa strelicom
            </Button>
            <Button href="/styleguide" variant="secondary">
              Sekundarni
            </Button>
            <Button variant="soft">Mekani</Button>
            <Button href="/styleguide" variant="text" arrow>
              Tekstualni
            </Button>
            <Button variant="secondary" icon="share" aria-label="Podijeli" />
          </div>
          <div className={styles.row}>
            <Button disabled>Glavni</Button>
            <Button disabled arrow>
              Glavni sa strelicom
            </Button>
            <Button variant="secondary" disabled>
              Sekundarni
            </Button>
            <Button variant="soft" disabled>
              Mekani
            </Button>
            <Button variant="text" arrow disabled>
              Tekstualni
            </Button>
            <Button variant="secondary" icon="share" aria-label="Podijeli" disabled />
          </div>
          <div className={`${styles.row} ${styles.dark}`}>
            <Button href="/styleguide" variant="white" arrow>
              Bijeli
            </Button>
            <Button href="/styleguide" variant="glass">
              Stakleni
            </Button>
            <Button variant="glass" icon="close" aria-label="Zatvori" />
          </div>
          {["l", "m", "s"].map((size) => (
            <div key={size} className={styles.row}>
              <Button size={size}>Veličina {size.toUpperCase()}</Button>
              <Button size={size} variant="secondary">
                Sekundarni
              </Button>
              <Button size={size} variant="secondary" icon="share" aria-label="Podijeli" />
              <Button size={size} variant="secondary" icon="print">
                S ikonom
              </Button>
            </div>
          ))}
          <div className={styles.row}>
            <Button loading>Učitavanje…</Button>
            <Button variant="secondary" loading>
              Učitavanje…
            </Button>
          </div>
        </Section>

        {/* TODO: every figure, name and date below is placeholder content. */}
        <Section title="Pametni gumbi">
          {["l", "m"].map((size) => (
            <div key={size} className={styles.row}>
              <Button
                href="/styleguide"
                size={size}
                accessory={
                  <ButtonThumbs
                    images={[
                      { src: "/images/trening centar PFST 2.webp", alt: "" },
                      { src: "/images/trening centar cta PFST.webp", alt: "" },
                    ]}
                  />
                }
              >
                Sve novosti
              </Button>
              <Button size={size} variant="secondary" accessory={<ButtonBadge>+00</ButtonBadge>} accessoryLabel="još 00">
                Učitaj još
              </Button>
              <Button href="/styleguide" size={size} variant="soft" accessory={<ButtonBadge dot>0 otvorena</ButtonBadge>} accessoryLabel="0 otvorena">
                Natječaji
              </Button>
              <Button href="/styleguide" size={size} variant="secondary" accessory={<ButtonBadge>0</ButtonBadge>} accessoryLabel="0">
                Svi studiji
              </Button>
              <Button href="/styleguide" size={size} variant="soft" accessory={<ButtonFaces names={["Ime Prezime", "Ime Prezime", "Ime Prezime", "Ime Prezime", "Ime Prezime"]} />}>
                Konzultacije
              </Button>
              <Button href="/styleguide" size={size} accessory={<ButtonCodes codes={["TODO", "000", "000A"]} />}>
                Tečajevi
              </Button>
            </div>
          ))}
          <div className={`${styles.row} ${styles.dark}`}>
            <Button href="/styleguide" variant="white" size="l" accessory={<ButtonBadge>do [ROK]</ButtonBadge>} accessoryLabel="do [ROK]">
              Upiši se
            </Button>
            <Button href="/styleguide" variant="glass" size="l" accessory={<ButtonBadge>do [ROK]</ButtonBadge>} accessoryLabel="do [ROK]">
              Upisi
            </Button>
          </div>
        </Section>

        <Section title="Krug sa strelicom">
          <div className={styles.row}>
            {["light", "white", "primary", "accent"].map((tone) => (
              <Link key={tone} href="/styleguide" className={styles.circleDemo}>
                <ArrowCircle tone={tone} />
                <ArrowCircle tone={tone} size="l" />
                <span>{tone}</span>
              </Link>
            ))}
            <Link href="/styleguide" className={styles.circleDemo}>
              <ArrowCircle direction="back" />
              <span>natrag</span>
            </Link>
          </div>
        </Section>

        <Section title="Oznake">
          <div className={styles.row}>
            <Chip>Natječaji</Chip>
            <Chip>Najave</Chip>
            <Chip href="/styleguide">Poveznica</Chip>
            <span className={styles.onSurface}>
              <Chip>Na bijeloj</Chip>
            </span>
            <Chip tone="white">Bijela na pozadini</Chip>
          </div>
          <div className={styles.row}>
            <Eyebrow>Novosti</Eyebrow>
            <span className={styles.dark}>
              <Eyebrow tone="dark">Studiji</Eyebrow>
            </span>
          </div>
        </Section>

        <Section title="Fotografije">
          <div className={styles.photoGrid}>
            <Link href="/styleguide" className={styles.photoDemo}>
              <Photo ratio="4/3" radius="card" sizes="(max-width: 720px) 100vw, 33vw" tag="Foto · TODO kampus" zoom />
              <span>4:3 · r24 · zoom</span>
            </Link>
            <div className={styles.photoDemo}>
              <Photo ratio="5/4" radius="feature" tone="light" sizes="(max-width: 720px) 100vw, 33vw" tag="Foto · TODO brod" tagPosition="top-left" />
              <span>5:4 · r28 · svijetla</span>
            </div>
            <div className={styles.photoDemo}>
              <Photo ratio="1/1" radius="panel" sizes="(max-width: 720px) 100vw, 33vw" tag="Foto · TODO simulator" />
              <span>1:1 · r20</span>
            </div>
          </div>
        </Section>

        <Section title="Ikone">
          <ul className={styles.icons} role="list">
            {ICON_NAMES.map((name) => (
              <li key={name} className={styles.iconItem}>
                <span className={styles.iconBox}>
                  <Icon name={name} />
                </span>
                <code>{name}</code>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Sadržaj (.prose)">
          <div className={`prose ${styles.prose}`}>
            <BlockRenderer blocks={PROSE_BLOCKS} />
            <blockquote>
              TODO citat koji se ističe u sadržaju stranice.
              <cite>Ime Prezime</cite>
            </blockquote>
          </div>
        </Section>
        <Section title="Kartice">
          <HoverOptions />
        </Section>
      </div>
    </>
  );
}
