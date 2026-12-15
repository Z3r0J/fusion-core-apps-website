import { Grid, Home, Mail, Search } from "lucide-react";
import { useState } from "react";

const navCards = [
	{
		href: "/",
		icon: Home,
		label: "Home",
		description: "Back to the main page",
	},
	{
		href: "/apps",
		icon: Grid,
		label: "Apps",
		description: "Browse all our apps",
	},
	{
		href: "/contact",
		icon: Mail,
		label: "Contact",
		description: "Get in touch with us",
	},
];

type AppIcon = { name: string; icon: string; href: string };

type Props = {
	apps?: AppIcon[];
};

export default function NotFound({ apps = [] }: Props) {
	const [query, setQuery] = useState("");

	return (
		<section className="fcx-page nf">
			<div className="nf__text">
				<p aria-hidden="true" className="fcx-rise nf__code">
					404
				</p>
				<h1 className="fcx-rise fcx-d1 nf__title">Page Not Found</h1>
				<p className="fcx-rise fcx-d2 fcx-lead nf__lead">
					Looks like this page wandered off. Let&apos;s get you back on track.
				</p>

				{/* Quick navigation */}
				<div className="fcx-rise fcx-d3 nf__nav">
					{navCards.map((card) => {
						const Icon = card.icon;
						return (
							<a key={card.href} className="fcx-card nf__card" href={card.href}>
								<span className="nf__card-icon">
									<Icon aria-hidden="true" className="h-5 w-5" />
								</span>
								<span className="min-w-0">
									<span className="nf__card-label">{card.label}</span>
									<span className="nf__card-desc">{card.description}</span>
								</span>
							</a>
						);
					})}
				</div>

				{/* Search suggestion */}
				<div className="fcx-rise fcx-d3 nf__search">
					<label className="fcx-label" htmlFor="nf-search">
						Looking for something specific?
					</label>
					<form
						className="nf__form"
						onSubmit={(e) => {
							e.preventDefault();
							if (query.trim()) {
								window.location.href = `/apps?q=${encodeURIComponent(query.trim())}`;
							} else {
								window.location.href = "/apps";
							}
						}}
					>
						<div className="nf__field">
							<Search aria-hidden="true" className="nf__field-icon h-4 w-4" />
							<input
								className="fcx-field"
								id="nf-search"
								placeholder="Search our apps..."
								type="text"
								value={query}
								onChange={(e) => setQuery(e.target.value)}
							/>
						</div>
						<button className="fcx-btn" type="submit">
							Search
						</button>
					</form>
				</div>
			</div>

			{apps.length > 0 && (
				<div className="fcx-rise fcx-d2 nf__icons">
					{apps.slice(0, 6).map((app, index) => (
						<a
							key={app.href}
							className="nf__app"
							href={app.href}
							style={{ animationDelay: `${index * 0.6}s` }}
						>
							<img alt="" className="nf__app-icon" height={92} loading="lazy" src={app.icon} width={92} />
							{app.name}
						</a>
					))}
				</div>
			)}
		</section>
	);
}
