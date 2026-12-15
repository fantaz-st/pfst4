import { wpFetch } from "@/lib/wp/wp";
import { NEWS_POSTS } from "@/lib/wp/queries";
import { getFeaturedCategorySlug } from "@/lib/wp/news";
import { toLanguageCodeEnum } from "@/lib/i18n/language";
import SiteChrome from "@/components/layout/SiteChrome";
import HomeHeroVideo from "./HomeHeroVideo";
import QuickLinks from "./QuickLinks";
import Statement from "./Statement";
import StudyProgrammes from "./StudyProgrammes";
import HomeNews from "./HomeNews";
import CallsToAction from "./CallsToAction";
import { TIMETABLE_SAMPLE } from "./timetableSample";
import { getQuickStats } from "./quickStats";
import FeaturedNews from "./FeaturedNews";

const EMPTY_POSTS = { nodes: [] };
// Featured posts to fetch: the slider shows the first six with a photo.
const FEATURED_COUNT = 15;
// Recent posts for "Ostale novosti". Featured posts are dropped from it
// (they are in the slider), so fetch more than the list shows at first.
const RECENT_COUNT = 40;

const COPY = {
  hr: {
    heroTitle: "Obrazovanje. Znanost. Pomorstvo.",
    heroVideoPause: "Zaustavi video",
    heroVideoPlay: "Pokreni video",
    heroLead:
      "Visoko obrazovanje, znanstveno-istraživački rad i suradnja s pomorskim gospodarstvom. Više od 65 godina iskustva i aktivna uloga u međunarodnoj pomorskoj zajednici.",
    exploreStudies: "Istraži studije",
    admissions: "Upisi",
    newLabel: "Novo",
    quickTitle: "Najposjećenije stranice",
    quickLead: "Raspored, ispitni rokovi, konzultacije i ostalo što studenti i nastavnici najčešće traže.",
    training: "Trening centar",
    // itemDescription: "[OPIS — DOPUNITI]",
    highlightsTitle: "Istaknute novosti",
    allNews: "Sve novosti",
    newsPrev: "Prethodne novosti",
    newsNext: "Sljedeće novosti",
    noHighlights: "Trenutačno nema istaknutih novosti.",
    // Statement with pills: text pieces and pills in reading order. A pill
    // sits right after the word before it (never alone at a line start).
    // { src } = photo pill (src: null → placeholder until the photo exists),
    // { pattern: "flags" } = signal-flag pill, hideOnMobile drops it ≤720px.
    // TODO: add the photos to public/images/ and fill in src.
    statement: [
      "Za zapovjednim mostom",
      { src: "/images/statement/bridge.webp", alt: "zapovjedni most" },
      " u strojarnici",
      { src: "/images/statement/engine room.webp", alt: "simulator" },
      " ili u luci ",
      { src: "/images/statement/port.webp", alt: "studenti", hideOnMobile: true },
      " naši studenti uče posao koji pokreće svjetsko more",
      { pattern: "flags" },
      ".",
    ],
    about: "O fakultetu",
    studyTitle: "Studiji",
    studyLead: "Studiji usklađeni s međunarodnim pomorskim standardima.",
    studyPrograms: [
      {
        title: "Pomorska nautika",
        abbr: "PN",
        href: "/nastava/studiji/prijediplomski-studiji/pomorska-nautika",
        photo: "[FOTO: BRODSKI MOST]",
        description: "Za buduće časnike palube i zapovjednike broda - navigacija, upravljanje brodom i sigurnost plovidbe.",
        src: "/images/studies-banners/bridge.webp",
      },
      {
        title: "Brodostrojarstvo",
        abbr: "BS",
        href: "/nastava/studiji/prijediplomski-studiji/brodostrojarstvo",
        photo: "[FOTO: STROJARNICA]",
        description: "Za buduće časnike i upravitelje stroja - brodski pogonski sustavi, energetika i održavanje.",
        src: "/images/studies-banners/engine-room.webp",
      },
      {
        title: "Pomorske elektrotehničke i informatičke tehnologije",
        abbr: "PEIT",
        short: "Elektrotehnika i IT",
        href: "/nastava/studiji/prijediplomski-studiji/pomorske-elektrotehnicke-i-informaticke-tehnologije",
        photo: "[FOTO: LABORATORIJ]",
        description: "Elektrotehnika, automatizacija i informacijski sustavi za suvremene brodove i luke.",
        src: "/images/studies-banners/electrical.webp",
      },
      {
        title: "Pomorski menadžment",
        abbr: "PM",
        href: "/nastava/studiji/prijediplomski-studiji/pomorski-menadzment",
        photo: "[FOTO: LUKA]",
        description: "Upravljanje lukama, brodarskim tvrtkama i logistikom - poslovna znanja za pomorsko gospodarstvo.",
        src: "/images/studies-banners/luka split PFST.webp",
      },
      {
        // TODO: confirm the page URI in WordPress.
        title: "Pomorske tehnologije jahta i marina",
        abbr: "PTJM",
        short: "Jahte i marine",
        href: "/nastava/studiji/prijediplomski-studiji/pomorske-tehnologije-jahta-i-marina",
        photo: "[FOTO: MARINA]",
        description: "Za buduće zapovjednike jahti i stručnjake nautičkog turizma - rekreacijska plovidba, upravljanje marinama i mala brodogradnja.",
        src: "/images/studies-banners/marina.webp",
      },
    ],
    otherTitle: "Ostale novosti",
    otherLead: "Službene obavijesti, natječaji i najave događanja.",
    newsFilters: "Filtriraj novosti",
    all: "Sve",
    emptyNews: "Trenutačno nema novosti.",
    showMore: "Prikaži još obavijesti",
    fewer: "Prikaži manje",
    ctaTitle: "Upiši Pomorski!",
    ctaLead: "Zanima te more, brodovi ili tehnologija koja ih pokreće? Ovdje su studijski programi, uvjeti upisa, važni datumi i upute za prijavu, bez traženja po cijelom webu.",
    allAdmissions: "Sve o upisima",
    trainingLead: "Osposobljavanje i obnova svjedodžbi pomoraca.",
    trainingHeadline: "Edukacija pomoraca",
    trainingPhoto: "[FOTO: TRENING CENTAR]",
    trainingPhotoSrc: "/images/trening centar PFST 2.webp",
    ctaSectionLabel: "Upisi i Trening centar",
    categoryFallback: "Obavijesti",
    timetableDays: ["PON", "UTO", "SRI", "ČET", "PET"],
  },
  en: {
    heroTitle: "[TITLE]",
    heroVideoPause: "Pause video",
    heroVideoPlay: "Play video",
    heroLead: "[FACULTY INTRODUCTION — TO BE PROVIDED]",
    exploreStudies: "Explore studies",
    admissions: "Admissions",
    newLabel: "New",
    quickTitle: "Frequently visited pages",
    quickLead: "[QUICK ACCESS INTRODUCTION — TO BE PROVIDED]",
    training: "Training centre",
    // itemDescription: "[DESCRIPTION — TO BE PROVIDED]",
    highlightsTitle: "News from the Faculty",
    allNews: "All news",
    newsPrev: "Previous news",
    newsNext: "Next news",
    noHighlights: "There are no featured news items at this time.",
    statement: "[FACULTY STATEMENT — TO BE PROVIDED]",
    about: "About the Faculty",
    studyTitle: "Study programmes",
    studyLead: "Study programmes aligned with international maritime standards.",
    studyPrograms: [
      {
        title: "Nautical Studies",
        abbr: "NS",
        href: "/en/studies/undergraduate-studies/nautical-studies",
        photo: "[PHOTO: SHIP BRIDGE]",
        description: "For future deck officers and masters – navigation, ship handling and safety at sea.",
        src: "/images/studies-banners/bridge.webp",
      },
      {
        title: "Marine Engineering",
        abbr: "ME",
        href: "/en/studies/undergraduate-studies/marine-engineering",
        photo: "[PHOTO: ENGINE ROOM]",
        description: "For future engineer officers and chief engineers – marine propulsion, energy systems and maintenance.",
        src: "/images/studies-banners/engine-room.webp",
      },
      {
        title: "Marine Electrical Engineering and Information Technologies",
        abbr: "MEEIT",
        short: "Electrical Engineering & IT",
        href: "/en/studies/undergraduate-studies/marine-electrical-engineering-and-information-technologies",
        photo: "[PHOTO: LABORATORY]",
        description: "Electrical engineering, automation and information systems for modern ships and ports.",
        src: "/images/studies-banners/electrical.webp",
      },
      {
        title: "Maritime Management",
        abbr: "MM",
        href: "/en/studies/undergraduate-studies/maritime-management",
        photo: "[PHOTO: PORT]",
        description: "Managing ports, shipping companies and logistics – business skills for the maritime economy.",
        src: "/images/studies-banners/luka split PFST.webp",
      },
    ],
    otherTitle: "More news",
    otherLead: "[ANNOUNCEMENTS INTRODUCTION — TO BE PROVIDED]",
    newsFilters: "Filter news",
    all: "All",
    emptyNews: "There are no news items at this time.",
    showMore: "Show more news",
    fewer: "Show fewer",
    ctaTitle: "[ADMISSIONS HEADLINE — TO BE PROVIDED]",
    ctaLead: "[ADMISSIONS DESCRIPTION — TO BE PROVIDED]",
    allAdmissions: "Admissions information",
    trainingLead: "[TRAINING CENTRE DESCRIPTION — TO BE PROVIDED]",
    trainingHeadline: "[TRAINING CENTRE HEADLINE — TO BE PROVIDED]",
    trainingPhoto: "[PHOTO: TRAINING CENTRE]",
    trainingPhotoSrc: "/images/trening centar cta PFST.webp",
    ctaSectionLabel: "Admissions and Training Centre",
    categoryFallback: "News",
    timetableDays: ["MON", "TUE", "WED", "THU", "FRI"],
  },
};

export default async function HomePage({ language }) {
  const copy = COPY[language] ?? COPY.hr;
  const languageCode = toLanguageCodeEnum(language);
  const featuredSlugPromise = getFeaturedCategorySlug(language);
  const recentPromise = wpFetch(NEWS_POSTS, { first: RECENT_COUNT, after: null, where: { language: languageCode } }, { tags: ["wp"] });
  const [featuredSlug, recentData, quickStats] = await Promise.all([featuredSlugPromise, recentPromise, getQuickStats(language)]);
  // Timetable wall in the "Raspored nastave" tile — hr only (Croatian
  // subject names); the English tile keeps the drawn timetable.
  const marquee = language === "hr" ? TIMETABLE_SAMPLE : [];
  const featuredData = featuredSlug
    ? await wpFetch(
        NEWS_POSTS,
        {
          first: FEATURED_COUNT,
          after: null,
          where: { language: languageCode, categoryName: featuredSlug },
        },
        { tags: ["wp"] },
      )
    : null;
  const recentPosts = recentData?.posts?.nodes ?? EMPTY_POSTS.nodes;
  const featuredNodes = featuredData?.posts?.nodes ?? [];
  const featuredPosts = featuredNodes.filter((post) => post.featuredImage?.node?.sourceUrl).slice(0, 6);
  // No duplicates: every "istaknuto" post belongs to the slider, not here.
  const rowPosts = featuredSlug
    ? recentPosts.filter((post) => !(post.categories?.nodes ?? []).some((category) => category.slug === featuredSlug))
    : recentPosts;
  // Photos on the one "Sve novosti" button (under the other-news list).
  const archiveThumbs = featuredPosts.slice(0, 3).map((post) => ({ src: post.featuredImage.node.sourceUrl, alt: "" }));

  return (
    <SiteChrome language={language}>
      <HomeHeroVideo copy={copy} language={language} latest={featuredPosts[0]} />

      <QuickLinks language={language} copy={copy} marquee={marquee} stats={quickStats} />
      <FeaturedNews copy={copy} language={language} posts={featuredPosts} featuredSlug={featuredSlug} />
      <HomeNews copy={copy} language={language} posts={rowPosts} featuredSlug={featuredSlug} archiveThumbs={archiveThumbs} />
      <StudyProgrammes copy={copy} language={language} />
      <Statement copy={copy} language={language} />
      <CallsToAction copy={copy} language={language} />
    </SiteChrome>
  );
}
