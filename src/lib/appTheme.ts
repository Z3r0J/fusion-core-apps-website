/**
 * Per-app card colors from the redesign: `tint` is the stage behind the
 * screenshot, `ink` is the "Get it" button. Matched by slug prefix so the
 * long store slugs (e.g. `cartwise-grocery-shopping-list`) still resolve.
 */
export type AppTheme = { tint: string; ink: string };

const themes: [string, AppTheme][] = [
	["biblia-tla", { tint: "#206F73", ink: "#176064" }],
	["bible-tpt", { tint: "#2B3F51", ink: "#2B3F51" }],
	["buena-tierra", { tint: "#1F2A44", ink: "#1F2A44" }],
	["expiroo", { tint: "#10651D", ink: "#10651D" }],
	["claimly", { tint: "#0A66D6", ink: "#0A5FC7" }],
	["cartwise", { tint: "#0A74B2", ink: "#0A6EA8" }],
];

const fallback: AppTheme = { tint: "#0E2A42", ink: "#0B1C2D" };

export function getAppTheme(slug: string): AppTheme {
	const base = slug.replace(/^(en|es|pt)\//, "");
	return themes.find(([prefix]) => base.startsWith(prefix))?.[1] ?? fallback;
}

/**
 * One meta line for every app card and modal: rating (when the store has
 * one) plus downloads, or just "Free" for a brand-new listing. Never falls
 * back to the category, which cards already show on their own line.
 */
export function appMetaLabel(
	rating: number | null | undefined,
	downloads: string | null | undefined,
	labels: { downloads: string; free: string },
): string {
	const dl = downloads && downloads !== "0" ? `${downloads} ${labels.downloads}` : null;
	const stars = rating != null ? `${rating.toFixed(1)} ★` : null;
	return [stars, dl].filter(Boolean).join(" · ") || labels.free;
}
