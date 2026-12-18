# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two primary audiences, served equally:

- **Current students** of the Faculty of Maritime Studies Split (Pomorski fakultet u Splitu), coming back daily or weekly for practical tasks: news and notices (Obavijesti), the timetable (Raspored), exam dates (Ispitni rokovi), lecturer consultations (Konzultacije), documents and forms. Often on a phone, often in a hurry.
- **Future students** (and their parents) choosing a study programme and looking at enrolment (Upisi).

Secondary: staff, partners, industry and the public (Natječaji, projects, official notices). Content is Croatian, with an English version of ~50 static pages and a homepage.

## Product Purpose

The public website of a university faculty. It replaces an older Next.js + MUI site where inner pages were hardcoded; now all content lives in WordPress (headless) so staff can publish without a developer.

Success means:
- Students find what they need fast — timetable, exams, consultations, forms, news — in a few clicks.
- The site attracts more and better applicants to the study programmes.
- The Faculty looks modern and credible next to other universities.

## Positioning

The only maritime faculty site serving Split's students and applicants: its timetable, exam schedule, consultations and maritime study programmes are the Faculty's own, live and in one place.

## Operating Context

- Headless WordPress (WPGraphQL + Content Blocks) feeds every page and post; editors build pages from Gutenberg blocks, and special tables (`konzultacije`, `ispitni-rokovi`) become interactive tools.
- The timetable comes from the Sceduly API, synced once a day.
- News is two streams: Istaknuto (featured, with images) and Obavijesti (frequent, mostly imageless notices).
- Content migration is ongoing; `old-routes.txt` is the editors' task list.

## Capabilities and Constraints

- Next.js 16 App Router, JavaScript, plain CSS Modules, hosted on Vercel; see CLAUDE.md for the hard technical rules (no component libraries, Server Components by default, GSAP/Lenis for motion only).
- Croatian is the default language (no URL prefix); English under `/en/`.
- Placeholder content must look obviously fake (`[IN BRACKETS]`, `000`, `Ime Prezime`) and carry a `TODO`.
- Open: the typeface. CLAUDE.md specifies Plus Jakarta Sans, `design/STYLEGUIDE.md` says Montserrat; the user says neither is binding.

## Brand Commitments

- **Only the Faculty logo is fixed.** Colours (currently PFST modra `#00246F` + plava `#30ABF0`), typography and the rest of the current visual system in `design/` are the present direction, not binding commitments.
- Voice: Croatian, institutional but plain.

## Evidence on Hand

- Real content in WordPress (news archive with real categories and counts; sample inner pages).
- Faculty logo and assets in `public/`; official UN SDG icons in `public/ciljevi/`.
- Design reference in `design/` (styleguide, tokens, reference pages, screenshots).
- No testimonials, statistics or student quotes on hand — do not invent them.

## Product Principles

1. Daily tasks first: a student's timetable, exams and notices are never more than a few clicks away.
2. Editors own the content: anything visible should come from WordPress, not code.
3. Credible and current: the site reflects a modern faculty without hiding institutional facts.
4. One site for two audiences: applicants are persuaded, students are served, and neither gets in the other's way.

## Accessibility & Inclusion

Public institution under the EU Web Accessibility Directive: WCAG 2.1 AA is required. Visible focus, 44px minimum touch targets, real links/buttons/inputs, `prefers-reduced-motion` disables all motion, correct `<html lang>` per language.
