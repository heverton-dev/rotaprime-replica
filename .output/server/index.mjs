globalThis.__nitro_main__ = import.meta.url;
import { i as HTTPError, n as defineLazyEventHandler, t as H3Core } from "./_libs/h3+rou3+srvx.mjs";
import { t as HookableCore } from "./_libs/hookable.mjs";
import { r as FastResponse } from "./_libs/h3-v2+rou3+srvx.mjs";
//#region #nitro-vite-setup
function lazyService(loader) {
	let promise, mod;
	return { fetch(req) {
		if (mod) return mod.fetch(req);
		if (!promise) promise = loader().then((_mod) => mod = _mod.default || _mod);
		return promise.then((mod) => mod.fetch(req));
	} };
}
var services = { ["ssr"]: lazyService(() => import("./_ssr/ssr.mjs")) };
globalThis.__nitro_vite_envs__ = services;
//#endregion
//#region #nitro/virtual/public-assets-data
var public_assets_data_default = {
	"/apple-touch-icon.png": {
		"type": "image/png",
		"etag": "\"42a1-Nwk8hhv83UaXlAi10R2fEgdejh8\"",
		"mtime": "2026-09-27T20:12:26.755Z",
		"size": 17057,
		"path": "../public/apple-touch-icon.png"
	},
	"/favicon-16x16.png": {
		"type": "image/png",
		"etag": "\"303-jg2ogqEZn0uzASBHKMpng9oc/VE\"",
		"mtime": "2026-09-27T20:12:26.756Z",
		"size": 771,
		"path": "../public/favicon-16x16.png"
	},
	"/favicon-32x32.png": {
		"type": "image/png",
		"etag": "\"5f4-Zm0kuVeYKpEmryl6g8ZKMAHo7Hg\"",
		"mtime": "2026-09-27T20:12:26.757Z",
		"size": 1524,
		"path": "../public/favicon-32x32.png"
	},
	"/favicon.ico": {
		"type": "image/vnd.microsoft.icon",
		"etag": "\"2353-AeukyEU1Wd4qUjzQyMqjxczPO5w\"",
		"mtime": "2026-09-27T20:12:26.758Z",
		"size": 9043,
		"path": "../public/favicon.ico"
	},
	"/favicon.svg": {
		"type": "image/svg+xml",
		"etag": "\"40f-NKSzZyh4pfFmkOnZ/CQRMpSgJ8Y\"",
		"mtime": "2026-09-27T20:12:26.759Z",
		"size": 1039,
		"path": "../public/favicon.svg"
	},
	"/favicon-192x192.png": {
		"type": "image/png",
		"etag": "\"42a1-Nwk8hhv83UaXlAi10R2fEgdejh8\"",
		"mtime": "2026-09-27T20:12:26.757Z",
		"size": 17057,
		"path": "../public/favicon-192x192.png"
	},
	"/logo.svg": {
		"type": "image/svg+xml",
		"etag": "\"6ce-VQCysfodg1bSck7y1UyGyev305g\"",
		"mtime": "2026-09-27T18:39:39.722Z",
		"size": 1742,
		"path": "../public/logo.svg"
	},
	"/manifest.webmanifest": {
		"type": "application/manifest+json",
		"etag": "\"406-nS30HVRWk1KBCMAexHTSUDhVxA8\"",
		"mtime": "2026-09-27T18:39:39.599Z",
		"size": 1030,
		"path": "../public/manifest.webmanifest"
	},
	"/robots.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"a0-CKGXSIe7TSsqDTmGm/nY1t/o5d0\"",
		"mtime": "2026-09-26T17:20:43.848Z",
		"size": 160,
		"path": "../public/robots.txt"
	},
	"/icons/icon-512.png": {
		"type": "image/png",
		"etag": "\"2ca7-6ubCqY55j3zW9Yw8+UprLLCd+FA\"",
		"mtime": "2026-09-27T18:39:39.599Z",
		"size": 11431,
		"path": "../public/icons/icon-512.png"
	},
	"/icons/apple-touch-icon.png": {
		"type": "image/png",
		"etag": "\"2872-zbEaiOXE6WK7Yg0TZz+HOwiKKK8\"",
		"mtime": "2026-09-27T20:12:26.760Z",
		"size": 10354,
		"path": "../public/icons/apple-touch-icon.png"
	},
	"/icons/icon-192.png": {
		"type": "image/png",
		"etag": "\"1d17-sQRIQ58cbg3xg0tDRLexzyy8v0E\"",
		"mtime": "2026-09-27T18:39:39.599Z",
		"size": 7447,
		"path": "../public/icons/icon-192.png"
	},
	"/assets/AdminShell-Dd0UM1NH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9a9c-oga3nI8FszDw3eN86Yw69OCuSgY\"",
		"mtime": "2026-09-27T21:06:18.299Z",
		"size": 39580,
		"path": "../public/assets/AdminShell-Dd0UM1NH.js"
	},
	"/assets/app.carga-7orfcbSt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"407c-sLR8iyLTXwRs+XeuPlkoEh3kJTw\"",
		"mtime": "2026-09-27T21:06:18.304Z",
		"size": 16508,
		"path": "../public/assets/app.carga-7orfcbSt.js"
	},
	"/assets/app.custos-6_GBVv7R.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3a98-N2SqhNwHvvxzogXV/FN63gUiK00\"",
		"mtime": "2026-09-27T21:06:18.305Z",
		"size": 15e3,
		"path": "../public/assets/app.custos-6_GBVv7R.js"
	},
	"/assets/app.index-DJtj-Bpp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1062-838doFQpj/nB/0ux+T3B8eASebQ\"",
		"mtime": "2026-09-27T21:06:18.305Z",
		"size": 4194,
		"path": "../public/assets/app.index-DJtj-Bpp.js"
	},
	"/assets/app.parada._id-Cz0qDjNh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3386-gu2rgGTWu+Su/7D+6UAvS2pjBFc\"",
		"mtime": "2026-09-27T21:06:18.305Z",
		"size": 13190,
		"path": "../public/assets/app.parada._id-Cz0qDjNh.js"
	},
	"/icons/maskable-512.png": {
		"type": "image/png",
		"etag": "\"153a-uj//gKHXsI59ST3VzgJXFxelZU8\"",
		"mtime": "2026-09-27T18:39:39.599Z",
		"size": 5434,
		"path": "../public/icons/maskable-512.png"
	},
	"/assets/app.ponto-BWXTYf8l.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b48-6eBQ9WAhRy0oTWSN2eJXIXACfwk\"",
		"mtime": "2026-09-27T21:06:18.305Z",
		"size": 2888,
		"path": "../public/assets/app.ponto-BWXTYf8l.js"
	},
	"/assets/arrow-left-qqtqVSWu.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a5-RM6PKycSUiT/3lZUqzjUnn0M//0\"",
		"mtime": "2026-09-27T21:06:18.305Z",
		"size": 165,
		"path": "../public/assets/arrow-left-qqtqVSWu.js"
	},
	"/assets/app.resumo-DIFUFu-5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9b2-VLzvUnhcm92SWADaEax9WOHnZqM\"",
		"mtime": "2026-09-27T21:06:18.305Z",
		"size": 2482,
		"path": "../public/assets/app.resumo-DIFUFu-5.js"
	},
	"/assets/auth-CtzUucS-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d55-pEoZsdDBKjvfsHSEonnDeEq7T+g\"",
		"mtime": "2026-09-27T21:06:18.307Z",
		"size": 3413,
		"path": "../public/assets/auth-CtzUucS-.js"
	},
	"/assets/auth-CEz0t_Pr.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"368e5-NBR85liLK0A5N/+yqdeG+lusOTk\"",
		"mtime": "2026-09-27T21:06:18.307Z",
		"size": 223461,
		"path": "../public/assets/auth-CEz0t_Pr.js"
	},
	"/assets/camera-Dx7Shswb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"150-1yPiqAnbEqiNxsEc3FTWiPNcnOU\"",
		"mtime": "2026-09-27T21:06:18.308Z",
		"size": 336,
		"path": "../public/assets/camera-Dx7Shswb.js"
	},
	"/assets/avatar-CqJl1oWk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a31-EjYiQzu9TGza0PRUOIibpnbWkMk\"",
		"mtime": "2026-09-27T21:06:18.307Z",
		"size": 2609,
		"path": "../public/assets/avatar-CqJl1oWk.js"
	},
	"/assets/button-Db-K9-bM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1287-vqgGCQfaeC6MZMED3PqQ7yb0has\"",
		"mtime": "2026-09-27T21:06:18.308Z",
		"size": 4743,
		"path": "../public/assets/button-Db-K9-bM.js"
	},
	"/assets/check-B9A286jM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7c-x/3dUVuTwV3ct2QCsS5IKVDkL+c\"",
		"mtime": "2026-09-27T21:06:18.308Z",
		"size": 124,
		"path": "../public/assets/check-B9A286jM.js"
	},
	"/assets/chevron-left-BSukEJoY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"82-eHPaeZXX1vN0rh8Y1qzF4pt8Il0\"",
		"mtime": "2026-09-27T21:06:18.308Z",
		"size": 130,
		"path": "../public/assets/chevron-left-BSukEJoY.js"
	},
	"/assets/card-fFn6Uoxb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"456-C2XAtgHUrp96EwFzhPrKA5UjrDA\"",
		"mtime": "2026-09-27T21:06:18.308Z",
		"size": 1110,
		"path": "../public/assets/card-fFn6Uoxb.js"
	},
	"/assets/chevron-right-BR7kJNO-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"82-KbtIrOKpc3cdH+M2I3DXlkqer+4\"",
		"mtime": "2026-09-27T21:06:18.308Z",
		"size": 130,
		"path": "../public/assets/chevron-right-BR7kJNO-.js"
	},
	"/assets/createLucideIcon-C-6I3_er.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4d7-VpJ66BRvbzU6xT/oGzr3IwrNdgg\"",
		"mtime": "2026-09-27T21:06:18.308Z",
		"size": 1239,
		"path": "../public/assets/createLucideIcon-C-6I3_er.js"
	},
	"/assets/custos-BLnC2cmP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"123f-tSzCQqbfnJF1PZFTEpY3WWHQgpM\"",
		"mtime": "2026-09-27T21:06:18.310Z",
		"size": 4671,
		"path": "../public/assets/custos-BLnC2cmP.js"
	},
	"/assets/dashboard-CEMGy2ky.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"26ce-/nU8j8fI9+9UNjjhcQrqGSCly14\"",
		"mtime": "2026-09-27T21:06:18.310Z",
		"size": 9934,
		"path": "../public/assets/dashboard-CEMGy2ky.js"
	},
	"/assets/DataField-BrnCnv7I.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"28b-xZczLhgQ9cJrawpIzZEZIxr5ekY\"",
		"mtime": "2026-09-27T21:06:18.299Z",
		"size": 651,
		"path": "../public/assets/DataField-BrnCnv7I.js"
	},
	"/assets/CampoData-BiMyA1Sz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"14b82-zlXKmjEvcBvTWWgKse+mtAEGH40\"",
		"mtime": "2026-09-27T21:06:18.299Z",
		"size": 84866,
		"path": "../public/assets/CampoData-BiMyA1Sz.js"
	},
	"/assets/definicoes-VuDGRkNG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"147e-td/iLOwyHzbHj70WsNVhfxsGwbk\"",
		"mtime": "2026-09-27T21:06:18.310Z",
		"size": 5246,
		"path": "../public/assets/definicoes-VuDGRkNG.js"
	},
	"/assets/dist-Dc9kU5oc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2ad-32TaLkj4lrW3wm8eNp3kEKvaWkw\"",
		"mtime": "2026-09-27T21:06:18.310Z",
		"size": 685,
		"path": "../public/assets/dist-Dc9kU5oc.js"
	},
	"/assets/dist-KaJrMNde.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2e7-JSF594bpsbm8WaWUHlSKflirp6s\"",
		"mtime": "2026-09-27T21:06:18.310Z",
		"size": 743,
		"path": "../public/assets/dist-KaJrMNde.js"
	},
	"/assets/dialog-CtOETJ5c.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"afd1-l4JrYIe/CfVJ1gLXRbPRfQOY7sI\"",
		"mtime": "2026-09-27T21:06:18.310Z",
		"size": 45009,
		"path": "../public/assets/dialog-CtOETJ5c.js"
	},
	"/assets/domain-BaFwO0O3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8ff-WgoqAs0VLOMPPpbTlz3dXpewPWU\"",
		"mtime": "2026-09-27T21:06:18.312Z",
		"size": 2303,
		"path": "../public/assets/domain-BaFwO0O3.js"
	},
	"/assets/download-DN9vk4qo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e8-qcNI7KejRkAwKJF5iCAIJaSHB24\"",
		"mtime": "2026-09-27T21:06:18.312Z",
		"size": 232,
		"path": "../public/assets/download-DN9vk4qo.js"
	},
	"/assets/dist-HygBO7mj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"65b5-d5gmmBheB/lyvsiFwQnT6rPRe4o\"",
		"mtime": "2026-09-27T21:06:18.310Z",
		"size": 26037,
		"path": "../public/assets/dist-HygBO7mj.js"
	},
	"/assets/estafetas-B21ucdNg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"15b2-VFnSuyWVixrMo65ZZ+MifzHnUYI\"",
		"mtime": "2026-09-27T21:06:18.312Z",
		"size": 5554,
		"path": "../public/assets/estafetas-B21ucdNg.js"
	},
	"/assets/euro-Dq2sBbrJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"104-c5Gg5lPmqqxZmRRe6bsO50TFdjM\"",
		"mtime": "2026-09-27T21:06:18.312Z",
		"size": 260,
		"path": "../public/assets/euro-Dq2sBbrJ.js"
	},
	"/assets/FilterBar-xPgK84rK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f77-UL1tJVazoUMB0y+JD5/1l+7yPPE\"",
		"mtime": "2026-09-27T21:06:18.299Z",
		"size": 3959,
		"path": "../public/assets/FilterBar-xPgK84rK.js"
	},
	"/assets/FleetMap-Cf7m5_25.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d85-YP90+delhiyRZg0lBZLtrXRpP/I\"",
		"mtime": "2026-09-27T21:06:18.301Z",
		"size": 3461,
		"path": "../public/assets/FleetMap-Cf7m5_25.js"
	},
	"/site.webmanifest": {
		"type": "application/manifest+json",
		"etag": "\"2c9-POX8vROfW/oLwvTEtPxhkjL36QY\"",
		"mtime": "2026-09-27T18:39:39.722Z",
		"size": 713,
		"path": "../public/site.webmanifest"
	},
	"/assets/FormField-Dxb3GGCr.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"261-8wril5zJIWD2+e6SHDyu+ndpJhU\"",
		"mtime": "2026-09-27T21:06:18.301Z",
		"size": 609,
		"path": "../public/assets/FormField-Dxb3GGCr.js"
	},
	"/assets/geocode-DwDUW-TM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"144-KVMIOcf+sa7ROBaW5BAOsonl9Yg\"",
		"mtime": "2026-09-27T21:06:18.312Z",
		"size": 324,
		"path": "../public/assets/geocode-DwDUW-TM.js"
	},
	"/assets/html2canvas-CA7kyov8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"30b46-1bD3NUT0o78L/KUDivNJ6s7fDy4\"",
		"mtime": "2026-09-27T21:06:18.314Z",
		"size": 199494,
		"path": "../public/assets/html2canvas-CA7kyov8.js"
	},
	"/assets/input--HoRhvc5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"299-OhIKQPPl6/G9lym/UZoACW9RrYs\"",
		"mtime": "2026-09-27T21:06:18.314Z",
		"size": 665,
		"path": "../public/assets/input--HoRhvc5.js"
	},
	"/assets/jspdf.plugin.autotable-B3WrGla8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"74d8-5h9/0wRC80YGQLug3O4dww0QZVA\"",
		"mtime": "2026-09-27T21:06:18.315Z",
		"size": 29912,
		"path": "../public/assets/jspdf.plugin.autotable-B3WrGla8.js"
	},
	"/assets/jsx-runtime-BNakU3Ej.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2033-47YAxgGkbm2ycQNrMAKOXRZi2a8\"",
		"mtime": "2026-09-27T21:06:18.315Z",
		"size": 8243,
		"path": "../public/assets/jsx-runtime-BNakU3Ej.js"
	},
	"/assets/index.es-CNHAvOs8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"24f83-uM3XoghEGgYVKaC3WGtIZse9Amc\"",
		"mtime": "2026-09-27T21:06:18.314Z",
		"size": 151427,
		"path": "../public/assets/index.es-CNHAvOs8.js"
	},
	"/assets/KpiStrip-CLAelCyp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"46f-rVq/2NYfzZcRQd6AmZIQAxWitkE\"",
		"mtime": "2026-09-27T21:06:18.302Z",
		"size": 1135,
		"path": "../public/assets/KpiStrip-CLAelCyp.js"
	},
	"/assets/label-BpahgAc6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2f6-lxKD8VAjCXmXgFxQQhvoO8XJT1w\"",
		"mtime": "2026-09-27T21:06:18.316Z",
		"size": 758,
		"path": "../public/assets/label-BpahgAc6.js"
	},
	"/assets/link-Db746qov.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"116c-OH8d5o/m0zZ6YobW3AgDCvu1DZw\"",
		"mtime": "2026-09-27T21:06:18.316Z",
		"size": 4460,
		"path": "../public/assets/link-Db746qov.js"
	},
	"/assets/jspdf.es.min-CIEvqU4f.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"617ec-qtGx33vwyjStMQOpYXnfWMxCn+g\"",
		"mtime": "2026-09-27T21:06:18.315Z",
		"size": 399340,
		"path": "../public/assets/jspdf.es.min-CIEvqU4f.js"
	},
	"/assets/index-e7rCbFKM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6803c-FM7Ce56EFuuKZ6zQ8yQGbwDi/fo\"",
		"mtime": "2026-09-27T21:06:18.298Z",
		"size": 426044,
		"path": "../public/assets/index-e7rCbFKM.js"
	},
	"/assets/loader-circle-CZI7SSfT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"90-PG8Kal++3fzdTBA7xBGWq84jSUU\"",
		"mtime": "2026-09-27T21:06:18.317Z",
		"size": 144,
		"path": "../public/assets/loader-circle-CZI7SSfT.js"
	},
	"/assets/map-pin-BO_P1FKY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"103-CwcfuWd+pcXs1eLYTgNbnbDOG4I\"",
		"mtime": "2026-09-27T21:06:18.317Z",
		"size": 259,
		"path": "../public/assets/map-pin-BO_P1FKY.js"
	},
	"/assets/mapa-DR-m1YZo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"32e1-psmxPwUVBA4BtP5+XOZ/hrfbnyU\"",
		"mtime": "2026-09-27T21:06:18.317Z",
		"size": 13025,
		"path": "../public/assets/mapa-DR-m1YZo.js"
	},
	"/assets/matchContext-CmOoDvfl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ba-5QIifYGNkfsgT83w+vzb14+j4vk\"",
		"mtime": "2026-09-27T21:06:18.317Z",
		"size": 186,
		"path": "../public/assets/matchContext-CmOoDvfl.js"
	},
	"/assets/MobileShell-DPq0WWT2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4636-WX+Ewl69s1yaRBF/+YDhlXTZKI4\"",
		"mtime": "2026-09-27T21:06:18.302Z",
		"size": 17974,
		"path": "../public/assets/MobileShell-DPq0WWT2.js"
	},
	"/assets/ocorrencias-CJ88MXTV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"21bd-uA5BRk0KuLVvDBtN7+KYWu2fCgY\"",
		"mtime": "2026-09-27T21:06:18.318Z",
		"size": 8637,
		"path": "../public/assets/ocorrencias-CJ88MXTV.js"
	},
	"/assets/Modal-CXNvwE0_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"14fa-fYAMTWkKmwbnSE1OA9/5pRqdVo0\"",
		"mtime": "2026-09-27T21:06:18.303Z",
		"size": 5370,
		"path": "../public/assets/Modal-CXNvwE0_.js"
	},
	"/assets/plus-HFsD0_5x.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"99-LmM3ergL4NzeGV1imTamZpF6skg\"",
		"mtime": "2026-09-27T21:06:18.318Z",
		"size": 153,
		"path": "../public/assets/plus-HFsD0_5x.js"
	},
	"/assets/printer-E4KGhlao.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13f-Y4ahQ/hqBL6KvHLbp+hl/11pxYU\"",
		"mtime": "2026-09-27T21:06:18.319Z",
		"size": 319,
		"path": "../public/assets/printer-E4KGhlao.js"
	},
	"/assets/qss-Bqk2G4CH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1bc-2N+JPG3965eWSB0QcbrDwgkqrgU\"",
		"mtime": "2026-09-27T21:06:18.331Z",
		"size": 444,
		"path": "../public/assets/qss-Bqk2G4CH.js"
	},
	"/assets/purify.es-ByxKKxy8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6db4-uR8yHa3mxAT+uGvnUvKVTdPEEME\"",
		"mtime": "2026-09-27T21:06:18.319Z",
		"size": 28084,
		"path": "../public/assets/purify.es-ByxKKxy8.js"
	},
	"/assets/redirect-Dhm19zUi.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1f4-ePZWCXP5uehkmkGMkMl5xDch+/Y\"",
		"mtime": "2026-09-27T21:06:18.331Z",
		"size": 500,
		"path": "../public/assets/redirect-Dhm19zUi.js"
	},
	"/favicon.png": {
		"type": "image/png",
		"etag": "\"5f4-Zm0kuVeYKpEmryl6g8ZKMAHo7Hg\"",
		"mtime": "2026-09-27T20:12:26.759Z",
		"size": 1524,
		"path": "../public/favicon.png"
	},
	"/assets/refresh-cw-DH3iH2Gw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"141-LVd2mSwaK9aSw/8tUMsDjptVCOE\"",
		"mtime": "2026-09-27T21:06:18.331Z",
		"size": 321,
		"path": "../public/assets/refresh-cw-DH3iH2Gw.js"
	},
	"/assets/rolldown-runtime-hePW80VL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2cc-fA8td6k29UVF6JoPfhOPkceTK1M\"",
		"mtime": "2026-09-27T21:06:18.334Z",
		"size": 716,
		"path": "../public/assets/rolldown-runtime-hePW80VL.js"
	},
	"/assets/root-DLTE-HSj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20-vSYConOtSP6ciwr9zKsPixNwWmc\"",
		"mtime": "2026-09-27T21:06:18.334Z",
		"size": 32,
		"path": "../public/assets/root-DLTE-HSj.js"
	},
	"/assets/rotas._id-C-BbX8c6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1bf6-tWrrixwD9wRtUNB3Ihoo1Bjk1cg\"",
		"mtime": "2026-09-27T21:06:18.335Z",
		"size": 7158,
		"path": "../public/assets/rotas._id-C-BbX8c6.js"
	},
	"/assets/rotas.index-Iuvn_yxu.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"17d1-iASq7LzQIrfmuja/1AQfk1fbnHo\"",
		"mtime": "2026-09-27T21:06:18.335Z",
		"size": 6097,
		"path": "../public/assets/rotas.index-Iuvn_yxu.js"
	},
	"/assets/routes-ZeL3mevm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"109a-mbrJyhq2qRcMrBq9hvPz9J4xmV4\"",
		"mtime": "2026-09-27T21:06:18.336Z",
		"size": 4250,
		"path": "../public/assets/routes-ZeL3mevm.js"
	},
	"/assets/route-rEz-EWt8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8d-0ifztIPaMQYC2tG2TWgZWodZvHk\"",
		"mtime": "2026-09-27T21:06:18.335Z",
		"size": 141,
		"path": "../public/assets/route-rEz-EWt8.js"
	},
	"/assets/Section-CWre4HBH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"340-WmOsU4NQcED5uDKNj0xjL96Y6yY\"",
		"mtime": "2026-09-27T21:06:18.303Z",
		"size": 832,
		"path": "../public/assets/Section-CWre4HBH.js"
	},
	"/assets/SegmentedTabs-B9udBksn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1254-CT14f19vV0oKK+EhwUfszVMfVBU\"",
		"mtime": "2026-09-27T21:06:18.303Z",
		"size": 4692,
		"path": "../public/assets/SegmentedTabs-B9udBksn.js"
	},
	"/assets/siren-D-rv-Hot.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d7-fvmIjxdgnasY1rtQnzmcRcriVJM\"",
		"mtime": "2026-09-27T21:06:18.337Z",
		"size": 471,
		"path": "../public/assets/siren-D-rv-Hot.js"
	},
	"/assets/relatorios-Cry9l76d.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5aa34-Vzj8II+1YOWx/WtldnEd3JiZba0\"",
		"mtime": "2026-09-27T21:06:18.333Z",
		"size": 371252,
		"path": "../public/assets/relatorios-Cry9l76d.js"
	},
	"/assets/select-CFH_wLuo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"73a8-Gk6N/t8AdguayFV+HTTXcssQQcs\"",
		"mtime": "2026-09-27T21:06:18.337Z",
		"size": 29608,
		"path": "../public/assets/select-CFH_wLuo.js"
	},
	"/assets/studio-BcKPURvF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"52f-fLrWfj4aKKPJ6ORDMtgS2BDOM9g\"",
		"mtime": "2026-09-27T21:06:18.337Z",
		"size": 1327,
		"path": "../public/assets/studio-BcKPURvF.js"
	},
	"/assets/StatusBadge-C4Z_szLD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"15b-XkwizkoHBEV/Qd75ZPScFSYH2G4\"",
		"mtime": "2026-09-27T21:06:18.303Z",
		"size": 347,
		"path": "../public/assets/StatusBadge-C4Z_szLD.js"
	},
	"/assets/studio.api-Db3vw-i9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"608-Jegro/uVUl1lqE/xJ0FJaEqXKdU\"",
		"mtime": "2026-09-27T21:06:18.338Z",
		"size": 1544,
		"path": "../public/assets/studio.api-Db3vw-i9.js"
	},
	"/assets/studio-_j49A1Ow.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"24cb-QdfkqvDGgNe3UVMNGmQH9KJQujA\"",
		"mtime": "2026-09-27T21:06:18.338Z",
		"size": 9419,
		"path": "../public/assets/studio-_j49A1Ow.js"
	},
	"/assets/studio.mcp-Cxj5s_lb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"765-f3VtdFVkRhKgws0DlNlP3yacr5o\"",
		"mtime": "2026-09-27T21:06:18.339Z",
		"size": 1893,
		"path": "../public/assets/studio.mcp-Cxj5s_lb.js"
	},
	"/assets/studio.webhooks-DKog_9kV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"41c-hxvTQVAjWNfuMHKhh3xTyDIkxAM\"",
		"mtime": "2026-09-27T21:06:18.339Z",
		"size": 1052,
		"path": "../public/assets/studio.webhooks-DKog_9kV.js"
	},
	"/assets/switch-Cr37Y3zl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"112e-duvZNKwP0u8Aarr2px5IQeVchnM\"",
		"mtime": "2026-09-27T21:06:18.340Z",
		"size": 4398,
		"path": "../public/assets/switch-Cr37Y3zl.js"
	},
	"/assets/textarea-nVKu0iBh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"233-h/73FXdFBo8pnu19fiY9dk9dMrw\"",
		"mtime": "2026-09-27T21:06:18.340Z",
		"size": 563,
		"path": "../public/assets/textarea-nVKu0iBh.js"
	},
	"/assets/studio.docs-B7WUURET.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12dc-Kyvoaq9XRYiY3+2kUWqwx690xuM\"",
		"mtime": "2026-09-27T21:06:18.339Z",
		"size": 4828,
		"path": "../public/assets/studio.docs-B7WUURET.js"
	},
	"/assets/tones-BI0kk9rF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3ea-4xgdNmt4VpatCV07aH8u717GG08\"",
		"mtime": "2026-09-27T21:06:18.341Z",
		"size": 1002,
		"path": "../public/assets/tones-BI0kk9rF.js"
	},
	"/assets/styles-CwZDtNIJ.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"1a3fe-VhxXEn7wpYKeCi5RgGqXnAa41uU\"",
		"mtime": "2026-09-27T21:06:18.345Z",
		"size": 107518,
		"path": "../public/assets/styles-CwZDtNIJ.css"
	},
	"/assets/Tooltip-WGoGIQi5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"256a6-xRdBISqXcUGMeYw1TUad8wNqbE8\"",
		"mtime": "2026-09-27T21:06:18.304Z",
		"size": 153254,
		"path": "../public/assets/Tooltip-WGoGIQi5.js"
	},
	"/assets/Tooltip-vh-t_kPv.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"3af7-hJRdDJQQrsTdSxJ69xb7a611WZ4\"",
		"mtime": "2026-09-27T21:06:18.344Z",
		"size": 15095,
		"path": "../public/assets/Tooltip-vh-t_kPv.css"
	},
	"/assets/trash-2-Djp0zjDE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"148-iPM0H5jJxnzmylgIK3fDmgk8DnM\"",
		"mtime": "2026-09-27T21:06:18.341Z",
		"size": 328,
		"path": "../public/assets/trash-2-Djp0zjDE.js"
	},
	"/assets/truck-D6pJMQdH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"196-IB31N2OC2rdEygkR5K5mhOhoHVo\"",
		"mtime": "2026-09-27T21:06:18.342Z",
		"size": 406,
		"path": "../public/assets/truck-D6pJMQdH.js"
	},
	"/assets/useMutation-DVqZyMjS.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"953-sGybzpV9Uj+/aFKprmiVUdloDMc\"",
		"mtime": "2026-09-27T21:06:18.342Z",
		"size": 2387,
		"path": "../public/assets/useMutation-DVqZyMjS.js"
	},
	"/assets/useRouter-CvmHl-Py.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c3-kHSUwrnPBWwQM9KHxWYMH/aex1A\"",
		"mtime": "2026-09-27T21:06:18.343Z",
		"size": 195,
		"path": "../public/assets/useRouter-CvmHl-Py.js"
	},
	"/assets/useStore-BgG63uGI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4aba-a9QW06CF9RXendmGFRkar7dYjig\"",
		"mtime": "2026-09-27T21:06:18.343Z",
		"size": 19130,
		"path": "../public/assets/useStore-BgG63uGI.js"
	},
	"/assets/typeof-B5XbjTb1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10f-yPXEOGyFHb1Ws7OoWyWNEEBz4mQ\"",
		"mtime": "2026-09-27T21:06:18.342Z",
		"size": 271,
		"path": "../public/assets/typeof-B5XbjTb1.js"
	},
	"/assets/veiculos-Lg9wzAdd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1848-rr9h7infpQgTsuPV/pcDbiQhlvY\"",
		"mtime": "2026-09-27T21:06:18.344Z",
		"size": 6216,
		"path": "../public/assets/veiculos-Lg9wzAdd.js"
	},
	"/assets/zonas-B3xB_IDc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2aa2-d4Gkymi3T0hoafAGEZZTBmVF978\"",
		"mtime": "2026-09-27T21:06:18.344Z",
		"size": 10914,
		"path": "../public/assets/zonas-B3xB_IDc.js"
	}
};
//#endregion
//#region #nitro/virtual/public-assets
var publicAssetBases = {};
function isPublicAssetURL(id = "") {
	if (public_assets_data_default[id]) return true;
	for (const base in publicAssetBases) if (id.startsWith(base)) return true;
	return false;
}
//#endregion
//#region node_modules/nitro/dist/runtime/internal/route-rules.mjs
var headers = ((m) => function headersRouteRule(event) {
	for (const [key, value] of Object.entries(m.options || {})) event.res.headers.set(key, value);
});
//#endregion
//#region #nitro/virtual/routing
var findRouteRules = /* @__PURE__ */ (() => {
	const $0 = [{
		name: "headers",
		route: "/assets/**",
		handler: headers,
		options: { "cache-control": "public, max-age=31536000, immutable" }
	}];
	return (m, p) => {
		let r = [];
		if (p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1) || "/";
		let s = p.split("/");
		if (s.length > 1) {
			if (s[1] === "assets") r.unshift({
				data: $0,
				params: { "_": s.slice(2).join("/") }
			});
		}
		return r;
	};
})();
var _lazy_Gzjtf1 = defineLazyEventHandler(() => import("./_chunks/ssr-renderer.mjs"));
var findRoute = /* @__PURE__ */ (() => {
	const data = {
		route: "/**",
		handler: _lazy_Gzjtf1
	};
	return ((_m, p) => {
		return {
			data,
			params: { "_": p.slice(1) }
		};
	});
})();
[].filter(Boolean);
//#endregion
//#region node_modules/nitro/dist/runtime/internal/error/prod.mjs
var errorHandler = (error, event) => {
	const res = defaultHandler(error, event);
	return new FastResponse(typeof res.body === "string" ? res.body : JSON.stringify(res.body, null, 2), res);
};
function defaultHandler(error, event) {
	const unhandled = error.unhandled ?? !HTTPError.isError(error);
	const { status = 500, statusText = "" } = unhandled ? {} : error;
	if (status === 404) {
		const url = event.url || new URL(event.req.url);
		const baseURL = "/";
		if (/^\/[^/]/.test(baseURL) && !url.pathname.startsWith(baseURL)) return {
			status: 302,
			headers: new Headers({ location: `${baseURL}${url.pathname.slice(1)}${url.search}` })
		};
	}
	const headers = new Headers(unhandled ? {} : error.headers);
	headers.set("content-type", "application/json; charset=utf-8");
	return {
		status,
		statusText,
		headers,
		body: {
			error: true,
			...unhandled ? {
				status,
				unhandled: true
			} : typeof error.toJSON === "function" ? error.toJSON() : {
				status,
				statusText,
				message: error.message
			}
		}
	};
}
//#endregion
//#region #nitro/virtual/error-handler
var errorHandlers = [errorHandler];
async function error_handler_default(error, event) {
	for (const handler of errorHandlers) try {
		const response = await handler(error, event, { defaultHandler });
		if (response) return response;
	} catch (error) {
		console.error(error);
	}
}
//#endregion
//#region #nitro/virtual/app
function createNitroApp() {
	const captureError = (error, errorCtx) => {
		if (errorCtx?.event) {
			const errors = errorCtx.event.req.context?.nitro?.errors;
			if (errors) errors.push({
				error,
				context: errorCtx
			});
		}
	};
	const h3App = createH3App({ onError(error, event) {
		return error_handler_default(error, event);
	} });
	let appHandler = (req) => {
		req.context ||= {};
		req.context.nitro = req.context.nitro || { errors: [] };
		return h3App.fetch(req);
	};
	return {
		fetch: appHandler,
		h3: h3App,
		hooks: void 0,
		captureError
	};
}
function createH3App(config) {
	const h3App = new H3Core(config);
	h3App["~findRoute"] = (event) => findRoute(event.req.method, event.url.pathname);
	h3App["~getMiddleware"] = (event, route) => {
		const pathname = event.url.pathname;
		const method = event.req.method;
		const middleware = [];
		const routeRules = getRouteRules(method, pathname);
		event.context.routeRules = routeRules?.routeRules;
		if (routeRules?.routeRuleMiddleware.length) middleware.push(...routeRules.routeRuleMiddleware);
		if (route?.data?.middleware?.length) middleware.push(...route.data.middleware);
		return middleware;
	};
	return h3App;
}
//#endregion
//#region node_modules/nitro/dist/runtime/internal/app.mjs
var APP_ID = "default";
function useNitroApp() {
	let instance = useNitroApp._instance;
	if (instance) return instance;
	instance = useNitroApp._instance = createNitroApp();
	globalThis.__nitro__ = globalThis.__nitro__ || {};
	globalThis.__nitro__[APP_ID] = instance;
	return instance;
}
function useNitroHooks() {
	const nitroApp = useNitroApp();
	const hooks = nitroApp.hooks;
	if (hooks) return hooks;
	return nitroApp.hooks = new HookableCore();
}
function getRouteRules(method, pathname) {
	const m = findRouteRules(method, pathname);
	if (!m?.length) return { routeRuleMiddleware: [] };
	const routeRules = {};
	for (const layer of m) for (const rule of layer.data) {
		const currentRule = routeRules[rule.name];
		if (currentRule) {
			if (rule.options === false) {
				delete routeRules[rule.name];
				continue;
			}
			if (typeof currentRule.options === "object" && typeof rule.options === "object") currentRule.options = {
				...currentRule.options,
				...rule.options
			};
			else currentRule.options = rule.options;
			currentRule.route = rule.route;
			currentRule.params = {
				...currentRule.params,
				...layer.params
			};
		} else if (rule.options !== false) routeRules[rule.name] = {
			...rule,
			params: layer.params
		};
	}
	const middleware = [];
	const orderedRules = Object.values(routeRules).sort((a, b) => (a.handler?.order || 0) - (b.handler?.order || 0));
	for (const rule of orderedRules) {
		if (rule.options === false || !rule.handler) continue;
		middleware.push(rule.handler(rule));
	}
	return {
		routeRules,
		routeRuleMiddleware: middleware
	};
}
//#endregion
//#region node_modules/nitro/dist/presets/cloudflare/runtime/_module-handler.mjs
function createHandler(hooks) {
	const nitroApp = useNitroApp();
	const nitroHooks = useNitroHooks();
	return {
		async fetch(request, env, context) {
			globalThis.__env__ = env;
			augmentReq(request, {
				env,
				context
			});
			const ctxExt = {};
			const url = new URL(request.url);
			if (hooks.fetch) {
				const res = await hooks.fetch(request, env, context, url, ctxExt);
				if (res) return res;
			}
			return await nitroApp.fetch(request);
		},
		scheduled(controller, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:scheduled", {
				controller,
				env,
				context
			}) || Promise.resolve());
		},
		email(message, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:email", {
				message,
				event: message,
				env,
				context
			}) || Promise.resolve());
		},
		queue(batch, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:queue", {
				batch,
				event: batch,
				env,
				context
			}) || Promise.resolve());
		},
		tail(traces, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:tail", {
				traces,
				env,
				context
			}) || Promise.resolve());
		},
		trace(traces, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:trace", {
				traces,
				env,
				context
			}) || Promise.resolve());
		}
	};
}
function augmentReq(cfReq, ctx) {
	const req = cfReq;
	req.ip = cfReq.headers.get("cf-connecting-ip") || void 0;
	req.runtime ??= { name: "cloudflare" };
	req.runtime.cloudflare = {
		...req.runtime.cloudflare,
		...ctx
	};
	req.waitUntil = ctx.context?.waitUntil.bind(ctx.context);
}
//#endregion
//#region node_modules/nitro/dist/presets/cloudflare/runtime/cloudflare-module.mjs
var cloudflare_module_default = createHandler({ fetch(cfRequest, env, context, url) {
	if (env.ASSETS && isPublicAssetURL(url.pathname)) return env.ASSETS.fetch(cfRequest);
} });
//#endregion
export { cloudflare_module_default as default };
