import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-BLZ6ednA.mjs";
import { y as ScanBarcode } from "../_libs/lucide-react.mjs";
import { n as Modal } from "./Modal-BrTej_6K.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/geocode-DbrMXBh2.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Leitor de códigos de barras/QR com a câmara (API BarcodeDetector quando disponível). */
function suportaLeitor() {
	return typeof window !== "undefined" && "BarcodeDetector" in window && !!navigator.mediaDevices?.getUserMedia;
}
function LeitorCodigo({ aberto, onAbertoChange, onLido }) {
	const video = (0, import_react.useRef)(null);
	const [erro, setErro] = (0, import_react.useState)(null);
	const [ultimo, setUltimo] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!aberto) return;
		let ativo = true;
		let stream = null;
		let temporizador = 0;
		setErro(null);
		setUltimo(null);
		(async () => {
			if (!suportaLeitor()) {
				setErro("Este navegador não lê códigos com a câmara. Escreva o código manualmente.");
				return;
			}
			try {
				stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
				if (!ativo || !video.current) return;
				video.current.srcObject = stream;
				await video.current.play();
				const Ctor = window.BarcodeDetector;
				const detetor = new Ctor({ formats: [
					"code_128",
					"code_39",
					"ean_13",
					"ean_8",
					"qr_code",
					"itf",
					"data_matrix"
				] });
				const ler = async () => {
					if (!ativo || !video.current) return;
					try {
						const v = (await detetor.detect(video.current))[0]?.rawValue?.trim();
						if (v) {
							setUltimo(v);
							if ("vibrate" in navigator) navigator.vibrate?.(60);
							onLido(v);
							onAbertoChange(false);
							return;
						}
					} catch {}
					temporizador = window.setTimeout(() => void ler(), 250);
				};
				ler();
			} catch {
				setErro("Sem acesso à câmara. Permita a câmara nas definições ou escreva o código.");
			}
		})();
		return () => {
			ativo = false;
			window.clearTimeout(temporizador);
			stream?.getTracks().forEach((t) => t.stop());
		};
	}, [
		aberto,
		onAbertoChange,
		onLido
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Modal, {
		aberto,
		onAbertoChange,
		titulo: "Ler código da etiqueta",
		descricao: "Aponte a câmara ao código de barras ou QR da etiqueta CTT.",
		largura: "sm",
		icone: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "flex size-9 items-center justify-center rounded-full bg-primary/12 text-primary",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanBarcode, { className: "size-5" })
		}),
		rodape: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			variant: "outline",
			onClick: () => onAbertoChange(false),
			children: "Fechar"
		}),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative overflow-hidden rounded-md bg-foreground/90",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
					ref: video,
					className: "aspect-[3/4] w-full object-cover",
					muted: true,
					playsInline: true
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-x-8 top-1/2 h-24 -translate-y-1/2 rounded-md border-2 border-primary/80 shadow-[0_0_0_9999px_oklch(0_0_0/0.35)]" })]
			}),
			erro ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-destructive",
				children: erro
			}) : null,
			ultimo ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-3 text-sm",
				children: ["Lido: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "numeric-data",
					children: ultimo
				})]
			}) : null
		]
	});
}
/**
* Localização de moradas com o serviço aberto do OpenStreetMap (Nominatim).
* Devolve null quando a morada não é reconhecida — a parada fica sem coordenadas
* e o geofencing é ignorado para ela.
*/
async function geocodificar(consulta) {
	try {
		const url = "https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=pt&q=" + encodeURIComponent(consulta);
		const res = await fetch(url, { headers: { Accept: "application/json" } });
		if (!res.ok) return null;
		const primeiro = (await res.json())[0];
		if (!primeiro) return null;
		return {
			lat: Number(primeiro.lat),
			lng: Number(primeiro.lon)
		};
	} catch {
		return null;
	}
}
//#endregion
export { geocodificar as n, suportaLeitor as r, LeitorCodigo as t };
