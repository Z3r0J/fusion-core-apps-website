/**
 * Per-app card colors from the redesign: `tint` is the stage behind the
 * screenshot, `ink` is the "Get it" button, `soft` is the pale tile behind
 * the icon on the home gallery and `glow` tints that tile's shadow. Matched by slug prefix so the
 * long store slugs (e.g. `cartwise-grocery-shopping-list`) still resolve.
 */
export type AppTheme = { tint: string; ink: string; soft: string; glow: string };

const themes: [string, AppTheme][] = [
	["biblia-tla", { tint: "#206F73", ink: "#176064", soft: "#E2F1F1", glow: "#1F7A7F" }],
	["bible-tpt", { tint: "#2B3F51", ink: "#2B3F51", soft: "#E7ECF1", glow: "#3A5068" }],
	["buena-tierra", { tint: "#1F2A44", ink: "#1F2A44", soft: "#E6ECF6", glow: "#2F4A7A" }],
	["expiroo", { tint: "#10651D", ink: "#10651D", soft: "#E3F3E6", glow: "#1E8A34" }],
	["claimly", { tint: "#0A66D6", ink: "#0A5FC7", soft: "#E3EDFB", glow: "#1569D6" }],
	["cartwise", { tint: "#0A74B2", ink: "#0A6EA8", soft: "#E1F0F9", glow: "#0A7FC2" }],
];

const fallback: AppTheme = { tint: "#0E2A42", ink: "#0B1C2D", soft: "#E7EDF3", glow: "#0077B6" };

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
