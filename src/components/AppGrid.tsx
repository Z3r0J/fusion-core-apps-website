import { Grid, List, Search } from "lucide-react";
import React, { useMemo, useState } from "react";
import { useTranslations, type Locale } from "@/i18n/utils";
import { cn } from "@/lib/utils";
import { getAppTheme } from "@/lib/appTheme";

export type App = {
	slug: string;
	title: string;
	tagline: string;
	description: string;
	category: string;
	icon?: string;
	screenshot?: string;
	playUrl: string;
	appStoreUrl?: string;
	price?: string; // "Free" | "$1.99" | ...
	tags?: string[];
	rating?: number; // e.g., 4.6
	downloadsLabel?: string; // e.g., "1K+"
	version?: string;
	lastUpdated?: string;
	beta?: boolean;
	betaGroupUrl?: string;
};

type Props = {
	apps: App[];
	showFilters?: boolean;
	locale?: Locale;
};

function useDebounced<T>(value: T, delay = 180) {
	const [v, setV] = useState(value);
	React.useEffect(() => {
		const id = setTimeout(() => setV(value), delay);
		return () => clearTimeout(id);
	}, [value, delay]);
	return v;
}

// Colored Google Play mark
const PlayMark = ({ className = "h-7 w-7" }: { className?: string }) => (
	<svg className={className} viewBox="0 0 24 24" aria-hidden="true">
		<path
			d="M3 20.5V3.5C3 2.91 3.34 2.39 3.84 2.15L13.69 12L3.84 21.85C3.34 21.6 3 21.09 3 20.5Z"
			fill="#00D6FF"
		/>
		<path d="M16.81 15.12L6.05 21.34L14.54 12.85L16.81 15.12Z" fill="#FFC107" />
		<path
			d="M20.16 10.81C20.5 11.08 20.75 11.5 20.75 12C20.75 12.5 20.53 12.9 20.18 13.18L17.89 14.5L15.39 12L17.89 9.5L20.16 10.81Z"
			fill="#FF3E00"
		/>
		<path d="M6.05 2.66L16.81 8.88L14.54 11.15L6.05 2.66Z" fill="#00E081" />
	</svg>
);

function appMeta(app: App) {
	const downloads = app.downloadsLabel && app.downloadsLabel !== "0" ? app.downloadsLabel : null;
	if (app.rating != null) return `${app.rating}★${downloads ? ` · ${downloads}` : ""}`;
	return downloads ?? app.category;
}

// Download Modal Component (redesign: art panel + checks + Play badge)
function DownloadModal({
	app,
	appHref,
	onClose,
	t,
}: {
	app: App;
	appHref: string;
	onClose: () => void;
	t: ReturnType<typeof useTranslations>;
}) {
	const theme = getAppTheme(app.slug);
	const titleId = `download-modal-title-${app.slug}`;
	return (
		<div
			className="fc-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[rgba(7,20,34,0.55)] p-3 backdrop-blur-sm"
			onClick={onClose}
		>
			<div
				className="fc-dialog fc-dialog--open relative flex max-h-[calc(100vh-24px)] w-full max-w-[780px] flex-col overflow-hidden overflow-y-auto rounded-[24px] bg-white shadow-[0_40px_90px_-30px_rgba(0,0,0,0.65)] sm:flex-row sm:rounded-[28px] dark:bg-gray-900"
				onClick={(e) => e.stopPropagation()}
				role="dialog"
				aria-modal="true"
				aria-labelledby={titleId}
			>
				<div
					className="relative h-[170px] shrink-0 overflow-hidden sm:h-auto sm:min-h-[470px] sm:w-[290px]"
					style={{ background: theme.tint }}
				>
					{app.screenshot && (
						<img
							src={app.screenshot}
							alt=""
							width={196}
							height={416}
							decoding="async"
							className="absolute top-[26px] left-1/2 h-[256px] w-[120px] -translate-x-1/2 -rotate-[4deg] rounded-[24px] object-cover object-top shadow-[0_26px_44px_-16px_rgba(0,0,0,0.6)] sm:top-11 sm:h-[416px] sm:w-[196px]"
						/>
					)}
				</div>

				<div className="relative min-w-0 flex-1 px-5 pt-5 pb-5 sm:px-[34px] sm:pt-[34px] sm:pb-[26px]">
					<button
						type="button"
						onClick={onClose}
						className="absolute top-4 right-4 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-gray-100 text-gray-600 transition-colors hover:bg-gray-200 hover:text-gray-900 dark:bg-white/10 dark:text-gray-300 dark:hover:bg-white/15 dark:hover:text-white"
						aria-label={t("app.close")}
					>
						<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
						</svg>
					</button>

					<div className="flex items-center gap-3.5 pr-12">
						{app.icon ? (
							<img src={app.icon} alt={`${app.title} icon`} className="h-14 w-14 rounded-2xl" />
						) : (
							<div className="h-14 w-14 rounded-2xl bg-gray-200 dark:bg-gray-700" />
						)}
						<div className="min-w-0">
							<h3
								id={titleId}
								className="text-[22px] leading-tight font-bold text-gray-900 dark:text-white"
								style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.012em" }}
							>
								{app.title}
							</h3>
							<p className="mt-1 text-[13px] font-semibold text-gray-500 dark:text-gray-400">
								Google Play · {appMeta(app)}
							</p>
						</div>
					</div>

					<p className="mt-4 text-[15px] leading-normal text-gray-600 dark:text-gray-400">{app.tagline}</p>

					<ul className="mt-5 space-y-2.5 border-t border-gray-200 pt-5 dark:border-white/10">
						{[t("app.freeToDownload"), t("app.forAndroid")].map((item) => (
							<li
								key={item}
								className="flex items-center gap-2.5 text-sm font-semibold text-gray-900 dark:text-white"
							>
								<span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#E3F4E8] text-[#10651D] dark:bg-[#10651D]/30 dark:text-[#7EE08F]">
									<svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24" aria-hidden="true">
										<path d="M5 12l5 5L20 7" strokeLinecap="round" strokeLinejoin="round" />
									</svg>
								</span>
								{item}
							</li>
						))}
					</ul>

					<div className="mt-6 flex flex-wrap items-center gap-3">
						<a
							href={app.playUrl}
							target="_blank"
							rel="noopener"
							aria-label={t("app.getOnGooglePlay")}
							className="inline-flex min-h-[56px] items-center gap-3 rounded-[14px] bg-[#0B1C2D] px-5 text-white transition-[filter,transform] hover:-translate-y-0.5 hover:brightness-110 dark:bg-black dark:ring-1 dark:ring-white/15"
						>
							<PlayMark />
							<span className="flex flex-col items-start leading-none">
								<span className="text-[10px] font-semibold tracking-[0.08em] opacity-80">{t("app.getItOn")}</span>
								<span
									className="mt-1 text-[19px] font-bold"
									style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.01em" }}
								>
									Google Play
								</span>
							</span>
						</a>
						{app.appStoreUrl && (
							<a
								href={app.appStoreUrl}
								target="_blank"
								rel="noopener noreferrer"
								className="inline-flex min-h-[56px] items-center rounded-[14px] border border-gray-300 px-5 text-sm font-bold text-gray-900 hover:bg-gray-50 dark:border-white/20 dark:text-white dark:hover:bg-white/10"
							>
								App Store
							</a>
						)}
					</div>

					<p className="mt-4 hidden text-[13px] leading-normal text-gray-500 sm:block dark:text-gray-400">
						{t("app.desktopTip")}
					</p>

					<a
						href={appHref}
						className="text-brand-700 hover:text-brand-800 dark:text-brand-400 mt-4 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold"
					>
						{t("app.seeAllDetails")}
						<svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24" aria-hidden="true">
							<path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
						</svg>
					</a>
				</div>
			</div>
		</div>
	);
}

// Inline Google Play icon
/** Translated label, or the English fallback while a key is not in the locale files yet. */
function label(t: ReturnType<typeof useTranslations>, key: string, fallback: string) {
	const value = t(key);
	return value && value !== key ? value : fallback;
}

const AppCard = React.memo(function AppCard({
	app,
	mode,
	locale,
	t,
}: {
	app: App;
	mode: "grid" | "list";
	locale: Locale;
	t: ReturnType<typeof useTranslations>;
}) {
	const [showModal, setShowModal] = React.useState(false);
	const isBeta = app.beta ?? false;
	const betaUrl = app.betaGroupUrl ?? app.playUrl;
	const appHref = locale === "en" ? `/apps/${app.slug}` : `/${locale}/apps/${app.slug}`;
	const theme = getAppTheme(app.slug);

	const handleDownloadClick = (e: React.MouseEvent) => {
		e.preventDefault();
		e.stopPropagation();
		setShowModal(true);
	};
	const closeModal = () => setShowModal(false);

	React.useEffect(() => {
		const handleEscape = (e: KeyboardEvent) => {
			if (e.key === "Escape" && showModal) closeModal();
		};
		if (showModal) {
			document.body.style.overflow = "hidden";
			document.addEventListener("keydown", handleEscape);
		}
		return () => {
			document.body.style.overflow = "";
			document.removeEventListener("keydown", handleEscape);
		};
	}, [showModal]);

	const detailsButton = (
		<a
			href={appHref}
			className="inline-flex min-h-[44px] items-center rounded-xl border border-gray-300 px-3.5 text-sm font-semibold text-gray-900 transition-colors hover:border-gray-400 hover:bg-gray-50 dark:border-white/20 dark:text-white dark:hover:bg-white/10"
		>
			{t("app.detailsLink")}
		</a>
	);

	const getButton = isBeta ? (
		<a
			href={betaUrl}
			target="_blank"
			rel="noopener noreferrer"
			className="inline-flex min-h-[44px] items-center rounded-xl px-[18px] text-sm font-bold text-white transition-[filter] hover:brightness-110"
			style={{ background: "var(--color-accent-700)" }}
		>
			{t("app.joinBeta")}
		</a>
	) : (
		<button
			type="button"
			onClick={handleDownloadClick}
			aria-haspopup="dialog"
			className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl px-[18px] text-sm font-bold text-white transition-[filter] hover:brightness-110"
			style={{ background: theme.ink }}
		>
			{t("app.getItFree")}
		</button>
	);

	// ── List mode: one row per app inside a shared panel ──
	if (mode === "list") {
		return (
			<>
				<article
					className="flex flex-wrap items-center gap-x-[18px] gap-y-3 border-b border-gray-200 px-[22px] py-[18px] last:border-b-0 dark:border-white/10"
					aria-labelledby={`app-${app.slug}`}
				>
					{app.icon ? (
						<img
							src={app.icon}
							alt={`${app.title} icon`}
							width={56}
							height={56}
							loading="lazy"
							className="h-14 w-14 shrink-0 rounded-[15px]"
						/>
					) : (
						<div className="h-14 w-14 shrink-0 rounded-[15px] bg-gray-200 dark:bg-gray-700" />
					)}
					<div className="min-w-0 flex-[1_1_280px]">
						<div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
							<h3
								id={`app-${app.slug}`}
								className="text-[19px] font-bold text-gray-900 dark:text-white"
								style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.012em" }}
							>
								<a href={appHref} className="hover:text-brand-700 dark:hover:text-brand-400 transition-colors">
									{app.title}
								</a>
							</h3>
							<span className="text-xs font-semibold text-gray-500 dark:text-gray-400">{app.category}</span>
							{isBeta && (
								<span
									className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
									style={{ background: "var(--color-accent-700)" }}
								>
									Beta
								</span>
							)}
						</div>
						<p className="mt-1 text-[15px] leading-snug text-gray-600 dark:text-gray-400">{app.tagline}</p>
					</div>
					<span className="min-w-[110px] text-[13px] font-semibold text-gray-600 dark:text-gray-400">
						{appMeta(app)}
					</span>
					<div className="flex gap-2">
						{detailsButton}
						{getButton}
					</div>
				</article>
				{showModal && <DownloadModal app={app} appHref={appHref} onClose={closeModal} t={t} />}
			</>
		);
	}

	// ── Grid mode: app-colored stage, tilted first screen, icon overlapping below ──
	return (
		<>
			<article
				className="group relative flex h-full flex-col overflow-hidden rounded-[24px] border border-gray-200 bg-white text-gray-900 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-28px_rgba(11,28,45,0.45)] dark:border-white/10 dark:bg-gray-900 dark:text-white"
				aria-labelledby={`app-${app.slug}`}
			>
				<a
					href={appHref}
					className="relative block h-[150px] overflow-hidden select-none"
					style={{ background: theme.tint }}
					tabIndex={-1}
					aria-hidden="true"
				>
					{app.screenshot ? (
						<img
							src={app.screenshot}
							alt=""
							width={120}
							height={256}
							loading="lazy"
							decoding="async"
							className="absolute top-[26px] right-[22px] h-[256px] w-[120px] rotate-6 rounded-2xl object-cover object-top shadow-[0_16px_30px_-12px_rgba(0,0,0,0.5)] transition-transform duration-500 group-hover:-translate-y-1.5 group-hover:rotate-3"
						/>
					) : null}
					{isBeta && (
						<span
							className="absolute top-3 left-3 inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold text-white"
							style={{ background: "rgba(184,74,13,0.95)" }}
						>
							Beta
						</span>
					)}
				</a>

				{/* The icon sits outside the stage so it is never clipped */}
				{app.icon ? (
					<img
						src={app.icon}
						alt={`${app.title} icon`}
						width={72}
						height={72}
						loading="lazy"
						className="relative z-[1] -mt-9 ml-[22px] block h-[72px] w-[72px] rounded-[19px] border-[3px] border-white bg-white shadow-[0_8px_18px_-10px_rgba(11,28,45,0.5)] dark:border-gray-900 dark:bg-gray-900"
					/>
				) : (
					<div className="relative z-[1] -mt-9 ml-[22px] h-[72px] w-[72px] rounded-[19px] border-[3px] border-white bg-gray-200 dark:border-gray-900 dark:bg-gray-700" />
				)}

				<div className="flex flex-1 flex-col gap-2 px-[22px] pt-3 pb-[22px]">
					<span className="text-xs font-semibold text-gray-500 dark:text-gray-400">{app.category}</span>
					<h3
						id={`app-${app.slug}`}
						className="text-[22px] leading-tight font-bold"
						style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.012em" }}
					>
						<a href={appHref} className="hover:text-brand-700 dark:hover:text-brand-400 transition-colors">
							{app.title}
						</a>
					</h3>
					<p className="flex-1 text-[15px] leading-normal text-gray-600 dark:text-gray-400">{app.tagline}</p>
					<div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
						<span className="text-[13px] font-semibold text-gray-600 dark:text-gray-400">{appMeta(app)}</span>
						<span className="flex gap-2">
							{detailsButton}
							{getButton}
						</span>
					</div>
				</div>
			</article>
			{showModal && <DownloadModal app={app} appHref={appHref} onClose={closeModal} t={t} />}
		</>
	);
});

export default function AppGrid({ apps, showFilters = true, locale = "en" }: Props) {
	const t = useTranslations(locale);
	const [search, setSearch] = useState("");
	const [category, setCategory] = useState("All");
	const [mode, setMode] = useState<"grid" | "list">("grid");

	const debounced = useDebounced(search, 180);

	const categories = useMemo(() => {
		const counts = new Map<string, number>();
		apps.forEach((a) => a.category && counts.set(a.category, (counts.get(a.category) ?? 0) + 1));
		return [
			{ id: "All", name: label(t, "apps.all", "All"), count: apps.length },
			...Array.from(counts, ([id, count]) => ({ id, name: id, count })),
		];
	}, [apps, t]);

	const filtered = useMemo(() => {
		const q = debounced.trim().toLowerCase();
		return apps.filter((a) => {
			const inCategory = category === "All" || a.category === category;
			if (!q) return inCategory;
			const haystack =
				`${a.title} ${a.tagline} ${a.description} ${a.category} ${(a.tags ?? []).join(" ")}`.toLowerCase();
			return inCategory && haystack.includes(q);
		});
	}, [apps, debounced, category]);

	const chip = (active: boolean) =>
		cn(
			"inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-sm font-semibold transition-colors",
			active
				? "border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-950"
				: "border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:text-gray-900 dark:border-white/10 dark:bg-gray-900 dark:text-gray-300 dark:hover:border-white/25 dark:hover:text-white",
		);

	const viewButton = (active: boolean) =>
		cn(
			"inline-flex min-h-[40px] cursor-pointer items-center rounded-[10px] px-3 transition-colors",
			active
				? "bg-white text-gray-900 shadow-sm dark:bg-white/15 dark:text-white"
				: "text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white",
		);

	const countLabel = label(t, "apps.shown", "{n} apps").replace("{n}", String(filtered.length));

	return (
		<section aria-label={label(t, "apps.listLabel", "Apps")}>
			{showFilters && (
				<>
					<div className="flex flex-wrap items-center gap-3.5 rounded-[20px] border border-gray-200 bg-white p-3.5 dark:border-white/10 dark:bg-gray-900">
						<label className="relative block min-w-0 flex-[1_1_280px]">
							<span className="sr-only">{label(t, "apps.searchLabel", "Search apps")}</span>
							<Search
								className="pointer-events-none absolute top-1/2 left-3.5 h-[18px] w-[18px] -translate-y-1/2 text-gray-500"
								aria-hidden="true"
							/>
							<input
								type="search"
								placeholder={label(t, "apps.searchPlaceholder", "Search by name or what it does")}
								value={search}
								onChange={(e) => setSearch(e.target.value)}
								className="focus:ring-brand-500 min-h-[48px] w-full rounded-xl border-0 bg-gray-50 py-3 pr-4 pl-11 text-[15px] text-gray-900 placeholder-gray-500 focus:ring-2 dark:bg-white/5 dark:text-gray-100 dark:placeholder-gray-400"
							/>
						</label>

						<div role="group" aria-label={label(t, "apps.categoryLabel", "Category")} className="flex flex-wrap gap-2">
							{categories.map((c) => (
								<button
									key={c.id}
									type="button"
									aria-pressed={category === c.id}
									onClick={() => setCategory(c.id)}
									className={chip(category === c.id)}
								>
									{c.name}
									<span className="text-xs opacity-70">{c.count}</span>
								</button>
							))}
						</div>

						<div
							role="group"
							aria-label={label(t, "apps.layoutLabel", "Layout")}
							className="flex gap-1 rounded-[14px] bg-gray-50 p-1 dark:bg-white/5"
						>
							<button
								type="button"
								onClick={() => setMode("grid")}
								className={viewButton(mode === "grid")}
								aria-pressed={mode === "grid"}
								aria-label={label(t, "apps.gridView", "Grid view")}
							>
								<Grid className="h-[18px] w-[18px]" aria-hidden="true" />
							</button>
							<button
								type="button"
								onClick={() => setMode("list")}
								className={viewButton(mode === "list")}
								aria-pressed={mode === "list"}
								aria-label={label(t, "apps.listView", "List view")}
							>
								<List className="h-[18px] w-[18px]" aria-hidden="true" />
							</button>
						</div>
					</div>

					<p className="mx-1 mt-5 mb-6 text-sm text-gray-500 dark:text-gray-400" aria-live="polite">
						{countLabel}
					</p>
				</>
			)}

			{/* Cards render on the server too, so crawlers and no-JS readers see every
			    app and its link. A skeleton-until-mount state hid them from the HTML. */}
			{filtered.length ? (
				mode === "grid" ? (
					<ul role="list" className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-5">
						{filtered.map((app) => (
							<li key={app.slug}>
								<AppCard app={app} mode={mode} locale={locale} t={t} />
							</li>
						))}
					</ul>
				) : (
					<ul
						role="list"
						className="overflow-hidden rounded-[22px] border border-gray-200 bg-white dark:border-white/10 dark:bg-gray-900"
					>
						{filtered.map((app) => (
							<li key={app.slug}>
								<AppCard app={app} mode={mode} locale={locale} t={t} />
							</li>
						))}
					</ul>
				)
			) : (
				<div className="rounded-[24px] border border-gray-200 bg-white px-6 py-14 text-center dark:border-white/10 dark:bg-gray-900">
					<h3
						className="text-2xl font-bold text-gray-900 dark:text-white"
						style={{ fontFamily: "var(--font-display)" }}
					>
						{label(t, "apps.noMatch", "No app matches that search")}
					</h3>
					<p className="mt-2.5 text-gray-600 dark:text-gray-400">
						{label(t, "apps.noMatchBody", "Try another word, or see every app.")}
					</p>
					<button
						type="button"
						onClick={() => {
							setSearch("");
							setCategory("All");
						}}
						className={cn(chip(false), "mt-5")}
					>
						{label(t, "apps.clearSearch", "Clear the search")}
					</button>
				</div>
			)}
		</section>
	);
}
