import { Loader2, RefreshCcw } from "lucide-react";
import { useState } from "react";

type FormState = "idle" | "loading" | "success" | "error";

type Locale = "en" | "es" | "pt";

const cfI18n: Record<Locale, {
	formTitle: string;
	nameLabel: string;
	emailLabel: string;
	subjectLabel: string;
	subjectPlaceholder: string;
	subjects: Array<{ value: string; label: string }>;
	appLabel: string;
	appOptional: string;
	appHint: string;
	messageLabel: string;
	messagePlaceholder: string;
	privacyStrong: string;
	privacyBody: string;
	privacyLink: string;
	clearBtn: string;
	sendBtn: string;
	sendingBtn: string;
	successTitle: string;
	successBody: string;
	sendAnotherBtn: string;
	errorFallback: string;
}> = {
	en: {
		formTitle: "Send us a message",
		nameLabel: "Full name",
		emailLabel: "Email address",
		subjectLabel: "Subject",
		subjectPlaceholder: "Select a subject",
		subjects: [
			{ value: "app-support", label: "App support" },
			{ value: "bug-report", label: "Bug report" },
			{ value: "feature-request", label: "Feature request" },
			{ value: "business-inquiry", label: "Business inquiry" },
			{ value: "partnership", label: "Partnership" },
			{ value: "general", label: "General question" },
			{ value: "other", label: "Other" },
		],
		appLabel: "Related app",
		appOptional: "(optional)",
		appHint: "Let us know which app this is about.",
		messageLabel: "Message",
		messagePlaceholder: "Tell us how we can help…",
		privacyStrong: "Privacy protected.",
		privacyBody: "We only use your info to respond to your inquiry. See our",
		privacyLink: "Privacy Policy",
		clearBtn: "Clear",
		sendBtn: "Send message",
		sendingBtn: "Sending…",
		successTitle: "Message sent!",
		successBody: "Thank you for reaching out. We will get back to you within 24 hours.",
		sendAnotherBtn: "Send another message",
		errorFallback: "Failed to send message. Please try again or email us directly.",
	},
	es: {
		formTitle: "Envíanos un mensaje",
		nameLabel: "Nombre completo",
		emailLabel: "Correo electrónico",
		subjectLabel: "Asunto",
		subjectPlaceholder: "Selecciona un asunto",
		subjects: [
			{ value: "app-support", label: "Soporte de app" },
			{ value: "bug-report", label: "Reporte de error" },
			{ value: "feature-request", label: "Solicitud de función" },
			{ value: "business-inquiry", label: "Consulta de negocios" },
			{ value: "partnership", label: "Alianza" },
			{ value: "general", label: "Pregunta general" },
			{ value: "other", label: "Otro" },
		],
		appLabel: "App relacionada",
		appOptional: "(opcional)",
		appHint: "Cuéntanos sobre qué app es.",
		messageLabel: "Mensaje",
		messagePlaceholder: "Cuéntanos cómo podemos ayudarte…",
		privacyStrong: "Privacidad protegida.",
		privacyBody: "Solo usamos tu información para responder tu consulta. Lee nuestra",
		privacyLink: "Política de Privacidad",
		clearBtn: "Limpiar",
		sendBtn: "Enviar mensaje",
		sendingBtn: "Enviando…",
		successTitle: "¡Mensaje enviado!",
		successBody: "Gracias por escribirnos. Te responderemos en un plazo de 24 horas.",
		sendAnotherBtn: "Enviar otro mensaje",
		errorFallback: "Error al enviar el mensaje. Intenta de nuevo o escríbenos directamente.",
	},
	pt: {
		formTitle: "Envie-nos uma mensagem",
		nameLabel: "Nome completo",
		emailLabel: "E-mail",
		subjectLabel: "Assunto",
		subjectPlaceholder: "Selecione um assunto",
		subjects: [
			{ value: "app-support", label: "Suporte de app" },
			{ value: "bug-report", label: "Relatório de bug" },
			{ value: "feature-request", label: "Solicitação de recurso" },
			{ value: "business-inquiry", label: "Consulta comercial" },
			{ value: "partnership", label: "Parceria" },
			{ value: "general", label: "Pergunta geral" },
			{ value: "other", label: "Outro" },
		],
		appLabel: "App relacionado",
		appOptional: "(opcional)",
		appHint: "Nos diga sobre qual app é.",
		messageLabel: "Mensagem",
		messagePlaceholder: "Conte-nos como podemos ajudar…",
		privacyStrong: "Privacidade protegida.",
		privacyBody: "Usamos suas informações apenas para responder sua consulta. Veja nossa",
		privacyLink: "Política de Privacidade",
		clearBtn: "Limpar",
		sendBtn: "Enviar mensagem",
		sendingBtn: "Enviando…",
		successTitle: "Mensagem enviada!",
		successBody: "Obrigado por entrar em contato. Responderemos em até 24 horas.",
		sendAnotherBtn: "Enviar outra mensagem",
		errorFallback: "Erro ao enviar mensagem. Tente novamente ou nos escreva diretamente.",
	},
};

type Props = {
	locale?: Locale;
	privacyHref?: string;
};

export default function ContactForm({ locale = "en", privacyHref = "/privacy" }: Props) {
	const i18n = cfI18n[locale];
	const [formState, setFormState] = useState<FormState>("idle");
	const [errorMessage, setErrorMessage] = useState("");
	const [formData, setFormData] = useState({
		name: "",
		email: "",
		subject: "",
		app: "",
		message: "",
	});

	const handleChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
	) => {
		setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setFormState("loading");
		setErrorMessage("");

		try {
			const response = await fetch("/api/contact", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					name: formData.name.trim(),
					email: formData.email.trim(),
					subject: formData.subject.trim(),
					app: formData.app.trim(),
					message: formData.message.trim(),
				}),
			});

			const data = await response.json();

			if (!response.ok) throw new Error(data.error || "Failed to send message");

			setFormState("success");
		} catch (err) {
			setFormState("error");
			setErrorMessage(
				err instanceof Error ? err.message : i18n.errorFallback,
			);
		}
	};

	const handleReset = () => {
		setFormData({ name: "", email: "", subject: "", app: "", message: "" });
		setFormState("idle");
		setErrorMessage("");
	};

	if (formState === "success") {
		return (
			<div className="fcx-form-card fcx-form-success">
				<div className="fcx-form-success__icon">
					<svg
						aria-hidden="true"
						fill="none"
						height="26"
						stroke="currentColor"
						strokeWidth="2.2"
						viewBox="0 0 24 24"
						width="26"
					>
						<path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
					</svg>
				</div>
				<h3 className="fcx-h2 fcx-h2--sm">{i18n.successTitle}</h3>
				<p className="fcx-sub fcx-form-success__body">{i18n.successBody}</p>
				<button className="fcx-btn fcx-btn--ghost" type="button" onClick={handleReset}>
					<RefreshCcw aria-hidden="true" className="h-4 w-4" />
					{i18n.sendAnotherBtn}
				</button>
			</div>
		);
	}

	return (
		<div className="fcx-form-card">
			<h2 className="fcx-form-title">{i18n.formTitle}</h2>

			{/* Error */}
			{formState === "error" && errorMessage && (
				<div className="fcx-form-error" role="alert">
					<svg
						aria-hidden="true"
						className="mt-0.5 flex-shrink-0"
						fill="none"
						height="16"
						stroke="currentColor"
						strokeWidth="2"
						viewBox="0 0 24 24"
						width="16"
					>
						<path
							d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</svg>
					<p>{errorMessage}</p>
				</div>
			)}

			<form className="fcx-form-grid" onSubmit={handleSubmit}>
				{/* Name */}
				<div>
					<label className="fcx-label" htmlFor="contact-name">
						{i18n.nameLabel} *
					</label>
					<input
						autoComplete="name"
						className="fcx-field"
						id="contact-name"
						name="name"
						placeholder="Jean Reyes"
						required
						type="text"
						value={formData.name}
						onChange={handleChange}
					/>
				</div>

				{/* Email */}
				<div>
					<label className="fcx-label" htmlFor="contact-email">
						{i18n.emailLabel} *
					</label>
					<input
						autoComplete="email"
						className="fcx-field"
						id="contact-email"
						name="email"
						placeholder="you@example.com"
						required
						type="email"
						value={formData.email}
						onChange={handleChange}
					/>
				</div>

				{/* Subject */}
				<div>
					<label className="fcx-label" htmlFor="contact-subject">
						{i18n.subjectLabel} *
					</label>
					<select
						className="fcx-field fcx-select"
						id="contact-subject"
						name="subject"
						required
						value={formData.subject}
						onChange={handleChange}
					>
						<option value="">{i18n.subjectPlaceholder}</option>
						{i18n.subjects.map((s) => (
							<option key={s.value} value={s.value}>{s.label}</option>
						))}
					</select>
				</div>

				{/* App */}
				<div>
					<label className="fcx-label" htmlFor="contact-app">
						{i18n.appLabel}{" "}
						<span className="fcx-label__optional">{i18n.appOptional}</span>
					</label>
					<input
						aria-describedby="contact-app-hint"
						className="fcx-field"
						id="contact-app"
						name="app"
						placeholder="e.g., Bible TPT, Biblia TLA, Claimly"
						type="text"
						value={formData.app}
						onChange={handleChange}
					/>
					<p className="fcx-form-hint" id="contact-app-hint">{i18n.appHint}</p>
				</div>

				{/* Message */}
				<div className="fcx-form-full">
					<label className="fcx-label" htmlFor="contact-message">
						{i18n.messageLabel} *
					</label>
					<textarea
						className="fcx-field"
						id="contact-message"
						name="message"
						placeholder={i18n.messagePlaceholder}
						required
						rows={6}
						value={formData.message}
						onChange={handleChange}
					/>
				</div>

				{/* Privacy notice + actions */}
				<div className="fcx-form-full fcx-form-footer">
					<p className="fcx-form-hint fcx-form-privacy">
						<strong>{i18n.privacyStrong}</strong> {i18n.privacyBody}{" "}
						<a href={privacyHref}>{i18n.privacyLink}</a>.
					</p>
					<div className="fcx-form-actions">
						<button
							className="fcx-btn fcx-btn--ghost"
							disabled={formState === "loading"}
							type="button"
							onClick={handleReset}
						>
							{i18n.clearBtn}
						</button>
						<button className="fcx-btn" disabled={formState === "loading"} type="submit">
							{formState === "loading" ? (
								<>
									<Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
									{i18n.sendingBtn}
								</>
							) : (
								i18n.sendBtn
							)}
						</button>
					</div>
				</div>
			</form>
		</div>
	);
}
