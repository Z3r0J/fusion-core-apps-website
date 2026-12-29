import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { getLocalePath, locales, useTranslations } from "@/i18n/utils";
import { comparisonPath } from "@/lib/compareApps";

// Prerendered /llms.txt — a plain-text map of the site for LLM agents and AI
// crawlers (see https://llmstxt.org). Mirrors the collection traversal in
// sitemap-0.xml.ts but emits only the canonical English (unprefixed) URLs; the
// /es and /pt siblings are noted at the end. App, blog, and comparison lists are
// generated from the content collections so new entries appear automatically.
export const prerender = true;

const stripEn = (slug: string) => slug.replace(/^en\//, "");

// Static pages outside the content collections that exist at the same path in
// en, es and pt. Every locale is listed (titles/descriptions from the i18n files)
// so crawlers find the Spanish and Portuguese versions too.
const LOCALIZED_PAGES = {
	about: { path: "/about", key: "about.meta" },
	groceryCalculator: { path: "/tools/grocery-calculator", key: "tools.groceryCalculator.meta" },
} as const;

// Stable legal pages: flat collection slugs -> their static routes. Titles are
// pulled from the collection so copy edits flow through without touching this file.
const LEGAL_PAGES: Array<{ slug: string; path: string }> = [
	{ slug: "privacy", path: "/privacy" },
	{ slug: "terms", path: "/terms" },
	{ slug: "cartwise-privacy", path: "/cartwise/privacy" },
	{ slug: "cartwise-terms", path: "/cartwise/terms" },
	{ slug: "claimly-privacy", path: "/claimly/privacy" },
	{ slug: "buena-tierra-privacy", path: "/buena-tierra/privacy" },
];

export const GET: APIRoute = async ({ site }) => {
	const abs = (path: string) => new URL(path, site).href;

	// Sort deterministically so the emitted /llms.txt is stable across builds
	// (getCollection traversal order is not guaranteed). Apps/comparisons go
	// alphabetically by title; posts go newest-first by publish date.
	const apps = (await getCollection("apps", ({ slug }) => slug.startsWith("en/"))).sort((a, b) =>
		a.data.title.localeCompare(b.data.title),
	);
	const posts = (await getCollection("blog", ({ slug }) => slug.startsWith("en/"))).sort(
		(a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime(),
	);
	// Localized posts are listed too: many es/pt articles have no English sibling
	// (different keywords per market), so AI crawlers would never find them from
	// the English list alone.
	const localizedPosts = (locale: "es" | "pt") =>
		getCollection("blog", ({ slug }) => slug.startsWith(`${locale}/`)).then((entries) =>
			entries.sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime()),
		);
	const [esPosts, ptPosts] = await Promise.all([localizedPosts("es"), localizedPosts("pt")]);
	const comparisons = (
		await getCollection("comparisons", ({ slug }) => slug.startsWith("en/"))
	).sort((a, b) => a.data.title.localeCompare(b.data.title));
	const legal = await getCollection("legal");
	const legalBySlug = new Map(legal.map((e) => [e.slug, e]));

	const appLines = apps.map(
		(app) => `- [${app.data.title}](${abs(`/apps/${stripEn(app.slug)}`)}): ${app.data.tagline}`,
	);

	const blogLines = posts.map(
		(post) =>
			`- [${post.data.title}](${abs(`/blog/${stripEn(post.slug)}`)}): ${post.data.description}`,
	);

	const localizedLines = (entries: typeof esPosts, locale: "es" | "pt") =>
		entries.map(
			(post) =>
				`- [${post.data.title}](${abs(`/${locale}/blog/${post.slug.replace(`${locale}/`, "")}`)}): ${post.data.description}`,
		);

	const comparisonLines = comparisons.map(
		(entry) =>
			`- [${entry.data.title}](${abs(comparisonPath("en", entry.data.app, entry.data.competitorSlug))}): ${entry.data.description}`,
	);

	const localizedPageLines = ({ path, key }: { path: string; key: string }) =>
		locales.map((locale) => {
			const t = useTranslations(locale);
			return `- [${t(`${key}.title`)}](${abs(getLocalePath(path, locale))}): ${t(`${key}.description`)}`;
		});

	const legalLines = LEGAL_PAGES.map((page) => {
		const title = legalBySlug.get(page.slug)?.data.title ?? page.slug;
		return `- [${title}](${abs(page.path)})`;
	});

	const body = `# FusionCore Apps
> Indie Android apps for Bible study, grocery lists, warranty tracking, and food expiry, with a trilingual (en/es/pt) marketing site.

FusionCore Apps is an independent studio building focused, privacy-friendly Android apps published on Google Play. This site is the marketing home for that family of apps — app pages, head-to-head comparisons, and a guide-style blog — published in English, Spanish, and Portuguese.

## About
${localizedPageLines(LOCALIZED_PAGES.about).join("\n")}

## Apps
${appLines.join("\n")}

## Tools
${localizedPageLines(LOCALIZED_PAGES.groceryCalculator).join("\n")}
- [Tu Plan Bíblico](https://tuplanbiblico.com/): Web gratuita en español para crear planes de lectura de la Biblia. Eliges el tiempo, los libros y los días, marcas tu avance (se guarda en el navegador) y descargas el plan en PDF o como archivo de calendario .ics. Sin cuenta. No incluye el texto bíblico, solo las referencias.

## Blog
${blogLines.join("\n")}

## Blog (Español)
${localizedLines(esPosts, "es").join("\n")}

## Blog (Português)
${localizedLines(ptPosts, "pt").join("\n")}

## Comparisons
${comparisonLines.join("\n")}

## Legal
${legalLines.join("\n")}

Spanish (/es) and Portuguese (/pt) versions are available for most app, comparison, and legal pages.
`;

	return new Response(body, {
		headers: { "Content-Type": "text/plain; charset=utf-8" },
	});
};
