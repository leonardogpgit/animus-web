"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { auth } from "@/lib/firebase";
import { getSyncedToken } from "@/lib/sessionSync";
import {
	FiAlertTriangle,
	FiArrowRight,
	FiCheckCircle,
	FiLogIn,
	FiShield,
	FiSmartphone,
	FiTrash2,
} from "react-icons/fi";

const API_BASE_URL = (
	process.env.NEXT_PUBLIC_ANIMUS_API_URL || "https://animusback.animusproject.org"
).replace(/\/+$/, "");

export default function DeleteAccountPage() {
	const { user, loading, logout } = useAuth();
	const [step, setStep] = useState<0 | 1 | 2>(0);
	const [isDeleting, setIsDeleting] = useState(false);
	const [deleted, setDeleted] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const handleConfirmDelete = async () => {
		if (!user || isDeleting) return;
		setError(null);
		setIsDeleting(true);
		try {
			let token: string | null = null;
			if (auth.currentUser) {
				token = await auth.currentUser.getIdToken(true);
			} else {
				token = getSyncedToken();
			}
			if (!token) {
				throw new Error(
					"No active authentication token was found. Please sign in again.",
				);
			}

			const response = await fetch(`${API_BASE_URL}/v1/auth/account`, {
				method: "DELETE",
				headers: {
					Authorization: `Bearer ${token}`,
				},
			});

			if (!response.ok) {
				let message = `Could not delete account (HTTP ${response.status}).`;
				try {
					const payload = await response.json();
					if (payload?.error?.message) {
						message = payload.error.message;
					}
				} catch {
					// keep default error message
				}
				throw new Error(message);
			}

			try {
				await logout();
			} catch {
				// session already revoked on backend
			}
			setDeleted(true);
			setStep(0);
		} catch (err: unknown) {
			const message =
				err instanceof Error
					? err.message
					: "An unexpected error occurred while deleting your account.";
			setError(message);
		} finally {
			setIsDeleting(false);
		}
	};

	return (
		<main className="min-h-[calc(100svh-4rem)] w-full bg-[#f4f7fb] dark:bg-[#09090b] px-4 py-12 sm:px-6 lg:px-8">
			<div className="mx-auto max-w-3xl space-y-8">
				{/* Header */}
				<header className="space-y-3 text-center">
					<div className="mx-auto inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-red-500/10 px-3.5 py-1 text-xs font-michroma text-red-700 dark:text-red-400">
						<FiTrash2 className="h-3.5 w-3.5" />
						<span>Animus Account Deletion</span>
					</div>
					<h1 className="font-michroma text-2xl sm:text-3xl font-bold text-black dark:text-white">
						Eliminar cuenta de Animus
					</h1>
					<p className="text-sm sm:text-base text-black/70 dark:text-white/70 max-w-2xl mx-auto">
						Esta página gestiona la <strong>eliminación completa de tu cuenta unificada</strong>{" "}
						en el ecosistema <strong>Animus + Resonance</strong>, incluyendo tu identidad en
						Firebase Auth.
					</p>
				</header>

				{/* Cross-link for Resonance-only deletion */}
				<div className="rounded-2xl border border-slate-300 dark:border-white/15 bg-white/80 dark:bg-[#111116]/90 p-5 sm:p-6 shadow-xs">
					<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
						<div className="space-y-1">
							<h2 className="font-michroma text-sm font-bold text-black dark:text-white">
								¿Solo quieres salir de Resonance?
							</h2>
							<p className="text-xs sm:text-sm text-black/70 dark:text-white/70">
								Si solo deseas eliminar tu perfil y chats de <strong>Resonance</strong>{" "}
								manteniendo tu cuenta de <strong>Animus</strong> activa, hazlo desde la
								página de eliminación de Resonance.
							</p>
						</div>
						<a
							href="https://resonance.animusproject.org/delete-account"
							className="shrink-0 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-white/20 bg-slate-100 dark:bg-white/10 px-4 py-2.5 text-xs font-michroma font-semibold text-black dark:text-white hover:bg-slate-200 dark:hover:bg-white/20 transition-colors"
						>
							<span>Ir a Resonance</span>
							<FiArrowRight className="h-3.5 w-3.5" />
						</a>
					</div>
				</div>

				{/* What is deleted vs retained */}
				<section className="rounded-2xl border border-slate-300 dark:border-white/10 bg-white/80 dark:bg-[#111116]/90 p-6 sm:p-8 shadow-xs space-y-6">
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-2.5">
							<h2 className="font-michroma text-sm font-bold text-red-700 dark:text-red-400 flex items-center gap-2">
								<FiTrash2 className="h-4 w-4" />
								<span>Datos que se eliminan permanentemente</span>
							</h2>
							<ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-black/75 dark:text-white/75">
								<li>Tu nodo de usuario en Animus y tu correo/credenciales en Firebase Auth.</li>
								<li>Tu historial personal de créditos, boosts y membresías.</li>
								<li>Las preguntas en revisión o no publicadas que hayas creado.</li>
								<li>
									Las encuestas que hayas creado serán <strong>archivadas</strong> y sus
									claves de acceso (<code>accessKey</code>) liberadas.
								</li>
								<li>
									Tu perfil <code>@handle#tag</code>, búsquedas, contactos y conversaciones
									en <strong>Resonance</strong> (incluidos sus vectores e índices).
								</li>
							</ul>
						</div>

						<div className="space-y-2.5">
							<h2 className="font-michroma text-sm font-bold text-black dark:text-white flex items-center gap-2">
								<FiShield className="h-4 w-4" />
								<span>Datos anónimos o de seguridad que se conservan</span>
							</h2>
							<ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-black/75 dark:text-white/75">
								<li>
									Contadores agregados estrictamente anónimos en <code>QuestionStats</code> y{" "}
									<code>SurveyQuestion</code>, sin ningún vínculo a tu usuario.
								</li>
								<li>
									Preguntas públicas ya aprobadas y publicadas (desvinculadas de tu autoría).
								</li>
								<li>
									Evidencias de reportes de abuso activos por obligación de seguridad y
									moderación, y un hash unidireccional (<code>SHA-256</code>) sin PII si la
									cuenta fue suspendida permanentemente para evitar evasión de baneos.
								</li>
							</ul>
						</div>
					</div>

					<div className="border-t border-slate-200 dark:border-white/10 pt-5 flex items-start gap-3 text-xs sm:text-sm text-black/70 dark:text-white/70">
						<FiSmartphone className="h-4 w-4 shrink-0 mt-0.5 text-black/60 dark:text-white/60" />
						<p>
							<strong>Desde la app móvil:</strong> abre <strong>Animus</strong> →{" "}
							<strong>Perfil</strong> → <strong>Eliminar cuenta</strong> y completa la doble
							confirmación.
						</p>
					</div>
				</section>

				{/* Interactive deletion panel */}
				<section className="rounded-2xl border border-slate-300 dark:border-white/10 bg-white/90 dark:bg-[#111116] p-6 sm:p-8 shadow-sm space-y-5">
					{deleted ? (
						<div className="text-center space-y-3 py-4">
							<FiCheckCircle className="h-10 w-10 mx-auto text-emerald-600 dark:text-emerald-400" />
							<h2 className="font-michroma text-lg font-bold text-black dark:text-white">
								Tu cuenta ha sido eliminada
							</h2>
							<p className="text-sm text-black/70 dark:text-white/70 max-w-md mx-auto">
								Se eliminaron tus datos personales de Animus y Resonance, y se revocó tu
								identidad de autenticación.
							</p>
							<div className="pt-2">
								<Link
									href="/"
									className="inline-flex items-center justify-center rounded-xl bg-black dark:bg-white text-white dark:text-black px-5 py-2.5 text-xs font-michroma font-bold"
								>
									Volver al inicio
								</Link>
							</div>
						</div>
					) : loading ? (
						<p className="text-center text-sm text-black/60 dark:text-white/60 py-4">
							Verificando sesión...
						</p>
					) : !user ? (
						<div className="text-center space-y-4 py-2">
							<p className="text-sm text-black/75 dark:text-white/75">
								Para eliminar tu cuenta directamente desde esta página, inicia sesión con tu
								cuenta de Animus. No se requiere enviar correos ni contactar soporte.
							</p>
							<Link
								href="/login?redirect=/delete-account"
								className="inline-flex items-center justify-center gap-2 rounded-xl bg-black dark:bg-white text-white dark:text-black px-6 py-3 text-xs sm:text-sm font-michroma font-bold hover:opacity-90 transition-opacity"
							>
								<FiLogIn className="h-4 w-4" />
								<span>Iniciar sesión para eliminar mi cuenta</span>
							</Link>
						</div>
					) : (
						<div className="space-y-5">
							<div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-4 text-xs sm:text-sm space-y-1">
								<p className="text-black/60 dark:text-white/60">Sesión actual:</p>
								<p className="font-semibold text-black dark:text-white break-all">
									{user.email || user.displayName || "Usuario autenticado"}
								</p>
								<p className="font-mono text-[11px] text-black/50 dark:text-white/50 break-all">
									UID: {user.uid}
								</p>
							</div>

							{error && (
								<div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-xs sm:text-sm text-red-700 dark:text-red-300">
									{error}
								</div>
							)}

							{step === 0 && (
								<button
									type="button"
									onClick={() => {
										setError(null);
										setStep(1);
									}}
									className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/50 bg-red-600/10 px-5 py-3 text-xs sm:text-sm font-michroma font-bold text-red-700 dark:text-red-400 hover:bg-red-600/20 transition-colors"
								>
									<FiTrash2 className="h-4 w-4" />
									<span>Eliminar mi cuenta de Animus y Resonance</span>
								</button>
							)}

							{step === 1 && (
								<div className="rounded-xl border border-red-500/40 bg-red-500/5 p-5 space-y-4">
									<div className="flex items-start gap-3">
										<FiAlertTriangle className="h-5 w-5 shrink-0 text-red-600 dark:text-red-400 mt-0.5" />
										<div className="space-y-1 text-xs sm:text-sm">
											<p className="font-michroma font-bold text-red-700 dark:text-red-400">
												Paso 1 de 2: Confirma el alcance
											</p>
											<p className="text-black/80 dark:text-white/80">
												Se eliminarán tu cuenta de <strong>Animus</strong>, tu perfil y
												chats de <strong>Resonance</strong> y tu inicio de sesión de
												Firebase Auth.
											</p>
										</div>
									</div>
									<div className="flex flex-col sm:flex-row gap-3">
										<button
											type="button"
											onClick={() => setStep(2)}
											className="flex-1 rounded-xl bg-red-600 text-white px-4 py-2.5 text-xs font-michroma font-bold hover:bg-red-700 transition-colors"
										>
											Continuar al paso final
										</button>
										<button
											type="button"
											onClick={() => setStep(0)}
											className="flex-1 rounded-xl border border-slate-300 dark:border-white/20 px-4 py-2.5 text-xs font-michroma font-semibold text-black dark:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
										>
											Cancelar
										</button>
									</div>
								</div>
							)}

							{step === 2 && (
								<div className="rounded-xl border border-red-600/60 bg-red-600/10 p-5 space-y-4">
									<div className="space-y-1 text-xs sm:text-sm">
										<p className="font-michroma font-bold text-red-700 dark:text-red-300">
											Paso 2 de 2: Confirmación definitiva e irreversible
										</p>
										<p className="text-black/85 dark:text-white/85">
											Esta acción no se puede deshacer. ¿Confirmas la eliminación
											permanente de tu cuenta completa?
										</p>
									</div>
									<div className="flex flex-col sm:flex-row gap-3">
										<button
											type="button"
											disabled={isDeleting}
											onClick={handleConfirmDelete}
											className="flex-1 rounded-xl bg-red-700 text-white px-4 py-2.5 text-xs font-michroma font-bold hover:bg-red-800 disabled:opacity-60 transition-colors"
										>
											{isDeleting
												? "Eliminando cuenta..."
												: "Sí, eliminar todo definitivamente"}
										</button>
										<button
											type="button"
											disabled={isDeleting}
											onClick={() => {
												setStep(0);
												setError(null);
											}}
											className="flex-1 rounded-xl border border-slate-300 dark:border-white/20 px-4 py-2.5 text-xs font-michroma font-semibold text-black dark:text-white hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-60 transition-colors"
										>
											Cancelar
										</button>
									</div>
								</div>
							)}
						</div>
					)}
				</section>
			</div>
		</main>
	);
}
