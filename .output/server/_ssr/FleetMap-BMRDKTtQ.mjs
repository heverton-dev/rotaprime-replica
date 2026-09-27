import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { r as resolverCor, t as MAP_COLORS } from "./tones-BHe6SI8D.mjs";
import { t as require_leaflet_src } from "../_libs/leaflet.mjs";
import { c as CircleMarker, i as Polyline, n as TileLayer, o as Marker, r as Popup, s as MapContainer, t as Tooltip } from "../_libs/react-leaflet.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/FleetMap-BMRDKTtQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var import_leaflet_src = require_leaflet_src();
/**
* Número que muda sempre que a classe `dark`/`light` da raiz muda.
* Use-o como dependência para redesenhar gráficos que leem tokens em tempo de execução.
*/
function useVersaoTema() {
	const [versao, setVersao] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		const raiz = document.documentElement;
		let escuro = raiz.classList.contains("dark");
		const observador = new MutationObserver(() => {
			const agora = raiz.classList.contains("dark");
			if (agora !== escuro) {
				escuro = agora;
				setVersao((v) => v + 1);
			}
		});
		observador.observe(raiz, {
			attributes: true,
			attributeFilter: ["class"]
		});
		return () => observador.disconnect();
	}, []);
	return versao;
}
function iconeEstafeta(ponto) {
	const elemento = document.createElement("div");
	elemento.className = ponto.alerta ? "courier-map-marker courier-map-marker--alerta" : "courier-map-marker";
	if (ponto.fotoUrl) {
		const imagem = document.createElement("img");
		imagem.src = ponto.fotoUrl;
		imagem.alt = "";
		elemento.appendChild(imagem);
	} else {
		const iniciais = document.createElement("span");
		iniciais.textContent = ponto.iniciais ?? "E";
		elemento.appendChild(iniciais);
	}
	return (0, import_leaflet_src.divIcon)({
		html: elemento,
		className: "courier-map-icon",
		iconSize: [48, 48],
		iconAnchor: [24, 24],
		tooltipAnchor: [0, -26]
	});
}
function FleetMap({ pontos, ligar = false, altura = 360 }) {
	useVersaoTema();
	const centro = pontos.length ? [pontos[0].lat, pontos[0].lng] : [38.7223, -9.1393];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "relative isolate z-0 overflow-hidden rounded-lg border border-border",
		style: {
			height: altura,
			width: "100%"
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(MapContainer, {
			center: centro,
			zoom: 13,
			scrollWheelZoom: false,
			style: {
				height: "100%",
				width: "100%"
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TileLayer, {
					attribution: "© <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap</a>",
					url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
				}),
				ligar && pontos.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Polyline, {
					positions: pontos.map((p) => [p.lat, p.lng]),
					pathOptions: {
						color: resolverCor(MAP_COLORS.polyline),
						weight: 3,
						opacity: .6
					}
				}) : null,
				pontos.map((p) => p.tipo === "estafeta" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Marker, {
					zIndexOffset: p.alerta ? 1e3 : 500,
					position: [p.lat, p.lng],
					icon: iconeEstafeta(p),
					...p.onClick ? { eventHandlers: { click: p.onClick } } : {},
					keyboard: Boolean(p.onClick),
					title: `Ver rota de ${p.titulo}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tooltip, {
						direction: "top",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: p.titulo }), p.subtitulo ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}), p.subtitulo] }) : null]
					})
				}, p.id) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleMarker, {
					center: [p.lat, p.lng],
					radius: 9,
					pathOptions: {
						color: resolverCor(p.cor),
						fillColor: resolverCor(p.cor),
						fillOpacity: .85,
						weight: 2
					},
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Popup, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: p.titulo }), p.subtitulo ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}), p.subtitulo] }) : null] })
				}, p.id))
			]
		})
	});
}
//#endregion
export { FleetMap as t };
