import { Filter, Grid, List, Search, Star } from "lucide-react";
import React, { useMemo, useState } from "react";
import { useTranslations, type Locale } from "@/i18n/utils";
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

// Category-to-accent-stage mapping
const CATEGORY_ACCENTS: Record<string, { bg: string; glow: string }> = {
	"Books & Reference": { bg: "#241452", glow: "rgba(139,92,246,0.60)" },
	"Shopping": { bg: "#3a1d08", glow: "rgba(251,146,60,0.60)" },
	"Productivity": { bg: "#08293d", glow: "rgba(46,207,255,0.60)" },
	"Utilities": { bg: "#08293d", glow: "rgba(46,207,255,0.60)" },
	"Food & Drink": { bg: "#0b2a14", glow: "rgba(74,222,128,0.60)" },
};
const DEFAULT_ACCENT = { bg: "#0e2a42", glow: "rgba(46,207,255,0.45)" };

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
const GPIcon = () => (
	<svg className="h-3.5 w-3.5 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
		<path
			d="M3 20.5V3.5C3 2.91 3.34 2.39 3.84 2.15L13.69 12L3.84 21.85C3.34 21.6 3 21.09 3 20.5Z"
			opacity="0.8"
		/>
		<path d="M16.81 15.12L6.05 21.34L14.54 12.85L16.81 15.12Z" opacity="0.65" />
		<path d="M20.16 10.81C20.5 11.08 20.75 11.5 20.75 12C20.75 12.5 20.53 12.9 20.18 13.18L17.89 14.5L15.39 12L17.89 9.5L20.16 10.81Z" />
		<path d="M6.05 2.66L16.81 8.88L14.54 11.15L6.05 2.66Z" opacity="0.65" />
	</svg>
);

// Beta checkmark icon
const BetaIcon = () => (
	<svg
		className="h-3.5 w-3.5 flex-shrink-0"
		fill="none"
		stroke="currentColor"
		viewBox="0 0 24 24"
		strokeWidth={2.5}
	>
		<path
			strokeLinecap="round"
			strokeLinejoin="round"
			d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
		/>
	</svg>
);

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
	const rating = app.rating ?? null;
	const isTopRated = rating !== null && rating >= 4.5;
	const isBeta = app.beta ?? false;
	const betaUrl = app.betaGroupUrl ?? app.playUrl;
	const accent = CATEGORY_ACCENTS[app.category] ?? DEFAULT_ACCENT;
	const appHref = locale === "en" ? `/apps/${app.slug}` : `/${locale}/apps/${app.slug}`;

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

	// ── Star row helper ──
	const full = rating !== null ? Math.floor(rating) : 0;
	const hasHalf = rating !== null && rating - full >= 0.5;
	const stars = Array.from({ length: 5 }).map((_, i) => (
		<Star
			key={i}
			className={`h-3 w-3 ${i < full ? "fill-current text-yellow-400" : i === full && hasHalf ? "fill-current text-yellow-300" : "text-gray-200 dark:text-gray-700"}`}
			aria-hidden="true"
		/>
	));

	// ── List mode ──
	if (mode === "list") {
		return (
			<>
				<article
					className="app-store-card group transition-transform duration-300 hover:-translate-y-0.5"
					aria-labelledby={`app-${app.slug}`}
				>
					<div className="app-store-card__inner overflow-hidden rounded-[18px] bg-white dark:bg-gray-900">
						<div className="flex items-stretch">
							{/* Left accent thumbnail */}
							<a
								href={appHref}
								className="app-store-card__stage relative flex w-[88px] flex-shrink-0 items-center justify-center overflow-hidden select-none"
								style={{ background: accent.bg }}
								tabIndex={-1}
								aria-hidden="true"
							>
								{app.icon ? (
									<img
										src={app.icon}
										alt={`${app.title} icon`}
										className="relative h-12 w-12 rounded-[14px] shadow-[0_6px_20px_rgba(0,0,0,0.45)] ring-1 ring-white/15 transition-transform duration-400 group-hover:scale-110"
									/>
								) : (
									<div className="relative h-12 w-12 rounded-[14px] bg-white/20 shadow-[0_6px_20px_rgba(0,0,0,0.4)]" />
								)}
							</a>

							{/* Right content */}
							<a
								href={appHref}
								id={`app-${app.slug}`}
								className="flex min-w-0 flex-1 flex-col justify-center px-4 py-4"
							>
								<div className="flex min-w-0 items-center gap-2">
									<h3
										className="group-hover:text-brand-600 dark:group-hover:text-brand-400 truncate font-bold text-gray-900 transition-colors dark:text-white"
										style={{
											fontFamily: "var(--font-display)",
											fontSize: 14,
											letterSpacing: "-0.02em",
										}}
									>
										{app.title}
									</h3>
									{isBeta && (
										<span
											className="inline-flex flex-shrink-0 items-center rounded-full px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-white"
											style={{ background: "rgba(234,88,12,0.92)" }}
										>
											Beta
										</span>
									)}
									{!isBeta && isTopRated && (
										<span
											className="inline-flex flex-shrink-0 items-center rounded-full px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-yellow-500"
											style={{
												background: "rgba(251,191,36,0.12)",
												border: "1px solid rgba(251,191,36,0.2)",
											}}
										>
											★ Top
										</span>
									)}
								</div>
								<span className="text-brand-700 dark:text-brand-400 mt-0.5 text-[11px] font-medium">
									{app.category}
								</span>
								<p className="mt-1 line-clamp-1 text-sm leading-snug text-gray-500 dark:text-gray-400">
									{app.tagline}
								</p>
								{(rating !== null || app.downloadsLabel) && (
									<div className="mt-2 flex items-center gap-2">
										{rating !== null && (
											<>
												<div className="flex items-center gap-0.5">{stars}</div>
												<span className="text-[11px] font-semibold text-gray-400 dark:text-gray-500">
													{rating}
												</span>
											</>
										)}
										{app.downloadsLabel && (
											<span className="text-[11px] text-gray-400 dark:text-gray-500">
												{rating !== null && "· "}
												{app.downloadsLabel}
											</span>
										)}
									</div>
								)}
							</a>

							{/* Right CTA */}
							<div className="flex flex-shrink-0 items-center pr-4">
								{isBeta ? (
									<a
										href={betaUrl}
										target="_blank"
										rel="noopener noreferrer"
										className="app-store-card__btn app-store-card__btn--beta flex items-center gap-1.5 rounded-[10px] px-3.5 py-2 text-[12px] font-semibold whitespace-nowrap text-white"
										aria-label={`Join beta for ${app.title}`}
									>
										<BetaIcon />
										{t("app.joinBeta")}
									</a>
								) : (
									<button
										onClick={handleDownloadClick}
										className="app-store-card__btn app-store-card__btn--play flex items-center gap-1.5 rounded-[10px] px-3.5 py-2 text-[12px] font-semibold whitespace-nowrap text-white"
										aria-label={`Download ${app.title}`}
									>
										<GPIcon />
										{t("app.getOnGooglePlay")}
									</button>
								)}
							</div>
						</div>
					</div>
				</article>
				{showModal && <DownloadModal app={app} appHref={appHref} onClose={closeModal} t={t} />}
			</>
		);
	}

	// ── Grid mode (redesign card) ──
	const theme = getAppTheme(app.slug);
	return (
		<>
			<article
				className="app-store-card app-card-v2 group relative flex h-full flex-col overflow-hidden rounded-[26px] border border-gray-200 bg-white text-gray-900 transition-transform duration-300 hover:-translate-y-1.5 dark:border-white/10 dark:bg-gray-900 dark:text-white"
				aria-labelledby={`app-${app.slug}`}
			>
				{/* Stage: app color + first screenshot */}
				<a
					href={appHref}
					className="relative flex h-[230px] justify-center overflow-hidden select-none"
					style={{ background: theme.tint }}
					tabIndex={-1}
					aria-hidden="true"
				>
					{app.screenshot ? (
						<img
							src={app.screenshot}
							alt=""
							width={178}
							height={380}
							loading="lazy"
							decoding="async"
							className="absolute top-9 h-[380px] w-[178px] rounded-[22px] object-cover object-top shadow-[0_20px_40px_-14px_rgba(0,0,0,0.5)] transition-transform duration-500 group-hover:-translate-y-2"
						/>
					) : app.icon ? (
						<img
							src={app.icon}
							alt=""
							width={96}
							height={96}
							loading="lazy"
							className="absolute top-1/2 left-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-[22px] shadow-[0_10px_36px_rgba(0,0,0,0.5)]"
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

				{/* Body — the icon sits outside the stage so it is never clipped */}
				<div className="relative flex flex-1 flex-col px-6 pb-6">
					{app.icon ? (
						<img
							src={app.icon}
							alt={`${app.title} icon`}
							width={64}
							height={64}
							loading="lazy"
							className="relative z-[1] -mt-8 h-16 w-16 rounded-[17px] border-[3px] border-white shadow-[0_8px_18px_-10px_rgba(11,28,45,0.5)] dark:border-gray-900"
						/>
					) : (
						<div className="relative z-[1] -mt-8 h-16 w-16 rounded-[17px] border-[3px] border-white bg-gray-200 dark:border-gray-900 dark:bg-gray-700" />
					)}
					<div className="mt-3.5 flex items-baseline justify-between gap-3">
						<h3
							id={`app-${app.slug}`}
							className="min-w-0 truncate text-[20px] font-bold"
							style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.012em" }}
						>
							<a href={appHref} className="hover:text-brand-700 dark:hover:text-brand-400 transition-colors">
								{app.title}
							</a>
						</h3>
						<span className="shrink-0 text-xs font-semibold whitespace-nowrap text-gray-500 dark:text-gray-400">
							{appMeta(app)}
						</span>
					</div>
					<p className="mt-2 line-clamp-3 text-[15px] leading-normal text-gray-600 dark:text-gray-400">
						{app.tagline}
					</p>

					<div className="mt-auto flex flex-wrap items-center gap-2.5 pt-5">
						{isBeta ? (
							<a
								href={betaUrl}
								target="_blank"
								rel="noopener noreferrer"
								className="inline-flex min-h-[44px] items-center rounded-xl px-[18px] text-sm font-bold text-white shadow-[0_8px_18px_-12px_rgba(11,28,45,0.6)] transition-[filter] hover:brightness-110"
								style={{ background: "var(--color-accent-700)" }}
							>
								{t("app.joinBeta")}
							</a>
						) : (
							<button
								type="button"
								onClick={handleDownloadClick}
								aria-haspopup="dialog"
								className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl px-[18px] text-sm font-bold text-white shadow-[0_8px_18px_-12px_rgba(11,28,45,0.6)] transition-[filter] hover:brightness-110"
								style={{ background: theme.ink }}
							>
								{t("app.getItFree")}
							</button>
						)}
						<a
							href={appHref}
							className="inline-flex min-h-[44px] items-center rounded-xl px-3 text-sm font-semibold text-gray-900 hover:bg-gray-100 dark:text-white dark:hover:bg-white/10"
						>
							{t("app.detailsLink")}
						</a>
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
		const set = new Set<string>(["All"]);
		apps.forEach((a) => a.category && set.add(a.category));
		return Array.from(set);
	}, [apps]);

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

	return (
		<section className="space-y-6" aria-labelledby="apps-heading">
			{showFilters && (
				<div className="app-grid__filters mb-2 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
					<div className="flex flex-col gap-6 lg:flex-row">
						{/* Search */}
						<div className="flex-1">
							<label htmlFor="app-search" className="sr-only">
								Search apps
							</label>
							<div className="relative">
								<Search
									className="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-400"
									aria-hidden="true"
								/>
								<input
									id="app-search"
									type="text"
									placeholder="Search apps..."
									value={search}
									onChange={(e) => setSearch(e.target.value)}
									className="focus:ring-brand-500 w-full rounded-xl border border-gray-300 bg-white py-3 pr-4 pl-10 text-gray-900 placeholder-gray-500 focus:border-transparent focus:ring-2 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-400"
								/>
							</div>
						</div>

						{/* Category */}
						<div className="lg:w-64">
							<label htmlFor="app-category" className="sr-only">
								Filter by category
							</label>
							<div className="relative">
								<Filter
									className="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-400"
									aria-hidden="true"
								/>
								<select
									id="app-category"
									value={category}
									onChange={(e) => setCategory(e.target.value)}
									className="focus:ring-brand-500 w-full appearance-none rounded-xl border border-gray-300 bg-white py-3 pr-8 pl-10 text-gray-900 focus:border-transparent focus:ring-2 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
								>
									{categories.map((c) => (
										<option key={c} value={c}>
											{c}
										</option>
									))}
								</select>
							</div>
						</div>

						{/* View toggle */}
						<div className="inline-flex overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700">
							<button
								onClick={() => setMode("grid")}
								className={`px-4 py-2 ${mode === "grid" ? "bg-brand-500 text-white" : "bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-400"}`}
								aria-pressed={mode === "grid"}
								aria-label="Grid view"
							>
								<Grid className="h-5 w-5" />
							</button>
							<button
								onClick={() => setMode("list")}
								className={`px-4 py-2 ${mode === "list" ? "bg-brand-500 text-white" : "bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-400"}`}
								aria-pressed={mode === "list"}
								aria-label="List view"
							>
								<List className="h-5 w-5" />
							</button>
						</div>
					</div>

					{/* Results */}
					<div className="mt-4 text-sm text-gray-600 dark:text-gray-400" aria-live="polite">
						{filtered.length} app{filtered.length !== 1 ? "s" : ""} found
						{category !== "All" ? ` in ${category}` : ""}
						{debounced ? ` for "${debounced}"` : ""}
					</div>
				</div>
			)}

			{/* Cards render on the server too, so crawlers and no-JS readers see every
			    app and its link. A skeleton-until-mount state hid them from the HTML. */}
			{filtered.length ? (
				<ul
					role="list"
					className={`grid gap-6 ${mode === "grid" ? "md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"}`}
				>
					{filtered.map((app) => (
						<li key={app.slug}>
							<AppCard app={app} mode={mode} locale={locale} t={t} />
						</li>
					))}
				</ul>
			) : (
				<div className="app-grid__empty py-16 text-center">
					<div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-2xl bg-gray-100 dark:bg-gray-800">
						<Search className="h-12 w-12 text-gray-400" aria-hidden="true" />
					</div>
					<h3 className="mb-2 text-xl font-semibold text-gray-900 dark:text-white">
						No apps found
					</h3>
					<p className="mb-6 text-gray-600 dark:text-gray-400">
						{debounced ? (
							<>No apps match your search for &ldquo;{debounced}&rdquo;.</>
						) : (
							<>Try a different category or keyword.</>
						)}
					</p>
					<button
						onClick={() => {
							setSearch("");
							setCategory("All");
						}}
						className="button button--primary"
					>
						Clear filters
					</button>
				</div>
			)}
		</section>
	);
}
