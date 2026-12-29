/**
 * Every visible string on the home page. The English page fills it with
 * literals; the es/pt page fills it from `useTranslations()`. Both pages render
 * the same `HomeHero` + `HomeBody` markup, so the two trees cannot drift.
 * Multi-line titles use "\n" and render with `white-space: pre-line`.
 */
export type HomeFeature = { num: string; title: string; desc: string };

export type HomeTestimonial = {
	quote: string;
	name: string;
	app: string;
	initials: string;
	gradient: string;
};

export type HomeCopy = {
	overline: string;
	title: string;
	titleHl: string;
	subtitle: string;
	statsDownloads: string;
	statsRating: string;
	statsFree: string;
	ctaPrimary: string;
	ctaSecondary: string;
	appsOverline: string;
	appsTitle: string;
	appsEmpty: string;
	allApps: string;
	goAllApps: string;
	chipAll: string;
	chipFaith: string;
	chipEveryday: string;
	chipsAria: string;
	webToolOverline: string;
	webToolTitle: string;
	webToolBody: string;
	webToolCta: string;
	spotlightBadge: string;
	spotlightTitle: string;
	spotlightDeck: string;
	spotlightCtaAria: string;
	getOnPlay: string;
	spotlightSecondary: string;
	spotlightSecondaryAria: string;
	statsApps: string;
	statsToDownload: string;
	whatUsersSay: string;
	trustedBy: string;
	featuresOverline: string;
	featuresTitle: string;
	featuresSubtitle: string;
	features: HomeFeature[];
	testimonials: HomeTestimonial[];
	blogOverline: string;
	blogTitle: string;
	blogAllPosts: string;
	ctaOverline: string;
	ctaTitle: string;
	ctaBody: string;
	ctaBrowse: string;
	ctaContact: string;
	dateLocale: string;
};

/** Short app name for the hero shelf: "Expiroo: Food Expiry Tracker" → "Expiroo". */
export function shortAppName(title: string): string {
	const head = title.split(/\s+[—–-]\s+|:\s+/)[0].trim();
	return head.length > 18 ? head.split(/\s+/).slice(0, 2).join(" ") : head;
}

/** The two chip groups from the canvas: faith apps and everyday tools. */
export function appGroup(category: string): "faith" | "everyday" {
	return /book|reference|libro|referencia|livro|refer[eê]ncia/i.test(category)
		? "faith"
		: "everyday";
}
