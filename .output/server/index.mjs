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
	"/favicon-192x192.png": {
		"type": "image/png",
		"etag": "\"42a1-Nwk8hhv83UaXlAi10R2fEgdejh8\"",
		"mtime": "2026-09-27T20:12:26.757Z",
		"size": 17057,
		"path": "../public/favicon-192x192.png"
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
	"/favicon.png": {
		"type": "image/png",
		"etag": "\"5f4-Zm0kuVeYKpEmryl6g8ZKMAHo7Hg\"",
		"mtime": "2026-09-27T20:12:26.759Z",
		"size": 1524,
		"path": "../public/favicon.png"
	},
	"/favicon.svg": {
		"type": "image/svg+xml",
		"etag": "\"40f-NKSzZyh4pfFmkOnZ/CQRMpSgJ8Y\"",
		"mtime": "2026-09-27T20:12:26.759Z",
		"size": 1039,
		"path": "../public/favicon.svg"
	},
	"/registerSW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"86-uD38uo0sV8qINzJL85XzR0gDOlA\"",
		"mtime": "2026-09-27T23:11:35.371Z",
		"size": 134,
		"path": "../public/registerSW.js"
	},
	"/logo.svg": {
		"type": "image/svg+xml",
		"etag": "\"6ce-VQCysfodg1bSck7y1UyGyev305g\"",
		"mtime": "2026-09-27T18:39:39.722Z",
		"size": 1742,
		"path": "../public/logo.svg"
	},
	"/assets/app.carga-4gDaLN-x.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"373f-2fX3l+6NvXWa+CHF8/6GCfY4MKA\"",
		"mtime": "2026-09-27T23:11:35.343Z",
		"size": 14143,
		"path": "../public/assets/app.carga-4gDaLN-x.js"
	},
	"/assets/AdminShell-DWNPcgH2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9bf3-D+Ci59T72QUM19Mo351ehG4a2x4\"",
		"mtime": "2026-09-27T23:11:35.338Z",
		"size": 39923,
		"path": "../public/assets/AdminShell-DWNPcgH2.js"
	},
	"/assets/app.custos-CAhljw28.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3abd-6uB+sm8voGeaLsGEiHB6tSWUz6Q\"",
		"mtime": "2026-09-27T23:11:35.343Z",
		"size": 15037,
		"path": "../public/assets/app.custos-CAhljw28.js"
	},
	"/assets/app.fecho-DiKY4Tok.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b61-2MbwLR3bYSlCUfy6gSMa2LM2PHk\"",
		"mtime": "2026-09-27T23:11:35.343Z",
		"size": 2913,
		"path": "../public/assets/app.fecho-DiKY4Tok.js"
	},
	"/assets/app.index-CtG5ZrS6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"15ed-ZII3a6D0l0Erm7sJ2SxZbdahKOo\"",
		"mtime": "2026-09-27T23:11:35.343Z",
		"size": 5613,
		"path": "../public/assets/app.index-CtG5ZrS6.js"
	},
	"/assets/app.ponto-I5H212-r.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b48-AKFwU32IfTfYez3M4CjTqVPAgJE\"",
		"mtime": "2026-09-27T23:11:35.343Z",
		"size": 2888,
		"path": "../public/assets/app.ponto-I5H212-r.js"
	},
	"/assets/app.recibos-BrszI1bI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"bf5-5K2MWfqU6oyjb38ovUoDB1Wg9sg\"",
		"mtime": "2026-09-27T23:11:35.343Z",
		"size": 3061,
		"path": "../public/assets/app.recibos-BrszI1bI.js"
	},
	"/assets/app.parada._id-CDCDd1GG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"22b5-/oy8yTGFnE8XAlEY24UpaJ6Ge50\"",
		"mtime": "2026-09-27T23:11:35.343Z",
		"size": 8885,
		"path": "../public/assets/app.parada._id-CDCDd1GG.js"
	},
	"/assets/app.resumo-D5MXoqPA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9b2-rOE1Ka2v7P6f4i+D65Zks1Ct6UA\"",
		"mtime": "2026-09-27T23:11:35.346Z",
		"size": 2482,
		"path": "../public/assets/app.resumo-D5MXoqPA.js"
	},
	"/assets/arrow-left-qqtqVSWu.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a5-RM6PKycSUiT/3lZUqzjUnn0M//0\"",
		"mtime": "2026-09-27T23:11:35.346Z",
		"size": 165,
		"path": "../public/assets/arrow-left-qqtqVSWu.js"
	},
	"/manifest.webmanifest": {
		"type": "application/manifest+json",
		"etag": "\"ac-WsqPePmr1fOqkKuLKUE201CHUao\"",
		"mtime": "2026-09-27T23:11:35.371Z",
		"size": 172,
		"path": "../public/manifest.webmanifest"
	},
	"/assets/avatar-B3aMwTTe.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a31-krsN+/aliQNRMSxrjcUERs5/RmA\"",
		"mtime": "2026-09-27T23:11:35.346Z",
		"size": 2609,
		"path": "../public/assets/avatar-B3aMwTTe.js"
	},
	"/assets/auth-EVA-2KDG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d55-olM8CqQVMEIX4wn1gYIK/QQ1eVA\"",
		"mtime": "2026-09-27T23:11:35.346Z",
		"size": 3413,
		"path": "../public/assets/auth-EVA-2KDG.js"
	},
	"/robots.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"a0-CKGXSIe7TSsqDTmGm/nY1t/o5d0\"",
		"mtime": "2026-09-26T17:20:43.848Z",
		"size": 160,
		"path": "../public/robots.txt"
	},
	"/assets/auth-BKiV2fNl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"369ad-k4kt7518pAJSPME0ZOI/JhSkGsI\"",
		"mtime": "2026-09-27T23:11:35.346Z",
		"size": 223661,
		"path": "../public/assets/auth-BKiV2fNl.js"
	},
	"/site.webmanifest": {
		"type": "application/manifest+json",
		"etag": "\"2c9-POX8vROfW/oLwvTEtPxhkjL36QY\"",
		"mtime": "2026-09-27T18:39:39.722Z",
		"size": 713,
		"path": "../public/site.webmanifest"
	},
	"/assets/button-BimjdKRY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1287-lYTOnlo8TpXWqL3Y3EgRKKRBD+I\"",
		"mtime": "2026-09-27T23:11:35.346Z",
		"size": 4743,
		"path": "../public/assets/button-BimjdKRY.js"
	},
	"/assets/card-tTgvu2aC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"456-3LmqLfEd7sI4PuyznsRSd6vsobQ\"",
		"mtime": "2026-09-27T23:11:35.346Z",
		"size": 1110,
		"path": "../public/assets/card-tTgvu2aC.js"
	},
	"/assets/checkbox-BePseSqb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"11e4-/wXzA7vVINHmd7Vs12EMgnji6wg\"",
		"mtime": "2026-09-27T23:11:35.350Z",
		"size": 4580,
		"path": "../public/assets/checkbox-BePseSqb.js"
	},
	"/assets/camera-Dx7Shswb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"150-1yPiqAnbEqiNxsEc3FTWiPNcnOU\"",
		"mtime": "2026-09-27T23:11:35.346Z",
		"size": 336,
		"path": "../public/assets/camera-Dx7Shswb.js"
	},
	"/assets/chevron-left-BSukEJoY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"82-eHPaeZXX1vN0rh8Y1qzF4pt8Il0\"",
		"mtime": "2026-09-27T23:11:35.350Z",
		"size": 130,
		"path": "../public/assets/chevron-left-BSukEJoY.js"
	},
	"/assets/check-B9A286jM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7c-x/3dUVuTwV3ct2QCsS5IKVDkL+c\"",
		"mtime": "2026-09-27T23:11:35.346Z",
		"size": 124,
		"path": "../public/assets/check-B9A286jM.js"
	},
	"/assets/circle-check-D50E_c-n.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b2-C6XtShvZLNwsIqTCJCM2koymheE\"",
		"mtime": "2026-09-27T23:11:35.351Z",
		"size": 178,
		"path": "../public/assets/circle-check-D50E_c-n.js"
	},
	"/assets/chevron-right-BR7kJNO-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"82-KbtIrOKpc3cdH+M2I3DXlkqer+4\"",
		"mtime": "2026-09-27T23:11:35.351Z",
		"size": 130,
		"path": "../public/assets/chevron-right-BR7kJNO-.js"
	},
	"/assets/createLucideIcon-C-6I3_er.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4d7-VpJ66BRvbzU6xT/oGzr3IwrNdgg\"",
		"mtime": "2026-09-27T23:11:35.351Z",
		"size": 1239,
		"path": "../public/assets/createLucideIcon-C-6I3_er.js"
	},
	"/assets/dashboard-D5pC93F3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"21ff-Oc9yyATs3WiLZUpR2/dO58eNP/Q\"",
		"mtime": "2026-09-27T23:11:35.352Z",
		"size": 8703,
		"path": "../public/assets/dashboard-D5pC93F3.js"
	},
	"/assets/custos-J1pjlbze.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"123f-9oq5Inq1864l5C3V6D5M27OMMoU\"",
		"mtime": "2026-09-27T23:11:35.351Z",
		"size": 4671,
		"path": "../public/assets/custos-J1pjlbze.js"
	},
	"/assets/definicoes-DSEffWm2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"147e-KU/ma3DZmNSm1LCx3eNsxgMotas\"",
		"mtime": "2026-09-27T23:11:35.352Z",
		"size": 5246,
		"path": "../public/assets/definicoes-DSEffWm2.js"
	},
	"/assets/CampoData-DR26d1ia.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"14b82-H9Sz4qTzLv8vhZaB+Wdt5kjNyLw\"",
		"mtime": "2026-09-27T23:11:35.338Z",
		"size": 84866,
		"path": "../public/assets/CampoData-DR26d1ia.js"
	},
	"/assets/DataField-CMfxNc2i.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"28b-uqhssE+XtgqsrdF0tslv0ZYOx4w\"",
		"mtime": "2026-09-27T23:11:35.338Z",
		"size": 651,
		"path": "../public/assets/DataField-CMfxNc2i.js"
	},
	"/assets/dist-Bn0Do21Y.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2ad-sjrwpfIlY4nr/WcjVnRjvXbAxrQ\"",
		"mtime": "2026-09-27T23:11:35.353Z",
		"size": 685,
		"path": "../public/assets/dist-Bn0Do21Y.js"
	},
	"/assets/dialog-CcU_V-Lb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"afd4-MsQhf6QKxcn4gAICTeTIilC8ZIo\"",
		"mtime": "2026-09-27T23:11:35.353Z",
		"size": 45012,
		"path": "../public/assets/dialog-CcU_V-Lb.js"
	},
	"/assets/dist-DZ8cMoxX.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2e7-JAoSilXPZu25PN5YmkaZQt/LmIM\"",
		"mtime": "2026-09-27T23:11:35.354Z",
		"size": 743,
		"path": "../public/assets/dist-DZ8cMoxX.js"
	},
	"/assets/domain-BaFwO0O3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8ff-WgoqAs0VLOMPPpbTlz3dXpewPWU\"",
		"mtime": "2026-09-27T23:11:35.354Z",
		"size": 2303,
		"path": "../public/assets/domain-BaFwO0O3.js"
	},
	"/assets/dist-OzMWWM-_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"65b5-Ro/w7lrqrlBvjS19lQ4C2Iopd4s\"",
		"mtime": "2026-09-27T23:11:35.354Z",
		"size": 26037,
		"path": "../public/assets/dist-OzMWWM-_.js"
	},
	"/assets/estafetas-BjjZIlmR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1adc-WVvG3r2X6QxAAi9Z9lG/8hJqZC4\"",
		"mtime": "2026-09-27T23:11:35.354Z",
		"size": 6876,
		"path": "../public/assets/estafetas-BjjZIlmR.js"
	},
	"/assets/file-down-BoVtYHtn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"678-NwRGwex9qo/7FdiVGp6lxWGMr8k\"",
		"mtime": "2026-09-27T23:11:35.354Z",
		"size": 1656,
		"path": "../public/assets/file-down-BoVtYHtn.js"
	},
	"/assets/euro-Dq2sBbrJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"104-c5Gg5lPmqqxZmRRe6bsO50TFdjM\"",
		"mtime": "2026-09-27T23:11:35.354Z",
		"size": 260,
		"path": "../public/assets/euro-Dq2sBbrJ.js"
	},
	"/assets/FilterBar-B64sjPJ0.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f77-6XD4OXPGizkZw6UuPrZ/SgksRpg\"",
		"mtime": "2026-09-27T23:11:35.338Z",
		"size": 3959,
		"path": "../public/assets/FilterBar-B64sjPJ0.js"
	},
	"/assets/FleetMap-B_i43YLL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d85-8vrQOkGP5CmVXB1iFt9G6p463fg\"",
		"mtime": "2026-09-27T23:11:35.338Z",
		"size": 3461,
		"path": "../public/assets/FleetMap-B_i43YLL.js"
	},
	"/assets/FormField-H3dzkPeE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"261-eUs5wHC6H0BE3/zfO+PkzEvsQYA\"",
		"mtime": "2026-09-27T23:11:35.338Z",
		"size": 609,
		"path": "../public/assets/FormField-H3dzkPeE.js"
	},
	"/assets/geocode-CpPb7qTe.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"bcf-HpFUgv56iSBUcU2sN1pIaFWkD8Y\"",
		"mtime": "2026-09-27T23:11:35.354Z",
		"size": 3023,
		"path": "../public/assets/geocode-CpPb7qTe.js"
	},
	"/assets/html2canvas-CA7kyov8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"30b46-1bD3NUT0o78L/KUDivNJ6s7fDy4\"",
		"mtime": "2026-09-27T23:11:35.354Z",
		"size": 199494,
		"path": "../public/assets/html2canvas-CA7kyov8.js"
	},
	"/assets/index.es-CNHAvOs8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"24f83-uM3XoghEGgYVKaC3WGtIZse9Amc\"",
		"mtime": "2026-09-27T23:11:35.354Z",
		"size": 151427,
		"path": "../public/assets/index.es-CNHAvOs8.js"
	},
	"/assets/index-CxrgLRbw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"684ff-y9R6y3Os5JlhNAwVDU4lLB6Sbk8\"",
		"mtime": "2026-09-27T23:11:35.338Z",
		"size": 427263,
		"path": "../public/assets/index-CxrgLRbw.js"
	},
	"/assets/input-Q4ZXefFK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"299-Mh2r7Kw/jwtSPM9FTPrPePV4wm8\"",
		"mtime": "2026-09-27T23:11:35.354Z",
		"size": 665,
		"path": "../public/assets/input-Q4ZXefFK.js"
	},
	"/assets/jsx-runtime-BNakU3Ej.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2033-47YAxgGkbm2ycQNrMAKOXRZi2a8\"",
		"mtime": "2026-09-27T23:11:35.354Z",
		"size": 8243,
		"path": "../public/assets/jsx-runtime-BNakU3Ej.js"
	},
	"/assets/label-CdhOi06l.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2f1-rzaJrO4k1+0P0NE/jqkW+SIYcAU\"",
		"mtime": "2026-09-27T23:11:35.358Z",
		"size": 753,
		"path": "../public/assets/label-CdhOi06l.js"
	},
	"/assets/jspdf.plugin.autotable-B3WrGla8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"74d8-5h9/0wRC80YGQLug3O4dww0QZVA\"",
		"mtime": "2026-09-27T23:11:35.354Z",
		"size": 29912,
		"path": "../public/assets/jspdf.plugin.autotable-B3WrGla8.js"
	},
	"/assets/link-iJ9ZMMoi.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"116c-CmvmbELBqZ7spQOR+r7ZG/D2qxE\"",
		"mtime": "2026-09-27T23:11:35.358Z",
		"size": 4460,
		"path": "../public/assets/link-iJ9ZMMoi.js"
	},
	"/assets/loader-circle-CZI7SSfT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"90-PG8Kal++3fzdTBA7xBGWq84jSUU\"",
		"mtime": "2026-09-27T23:11:35.358Z",
		"size": 144,
		"path": "../public/assets/loader-circle-CZI7SSfT.js"
	},
	"/assets/map-pin-BO_P1FKY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"103-CwcfuWd+pcXs1eLYTgNbnbDOG4I\"",
		"mtime": "2026-09-27T23:11:35.358Z",
		"size": 259,
		"path": "../public/assets/map-pin-BO_P1FKY.js"
	},
	"/assets/jspdf.es.min-D70wJhFi.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"617ec-+RVLe0K14/7+jJfK/W4mYks/cMA\"",
		"mtime": "2026-09-27T23:11:35.354Z",
		"size": 399340,
		"path": "../public/assets/jspdf.es.min-D70wJhFi.js"
	},
	"/assets/mapa-Dg1Iv8a4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"32e4-uiiiwamWPkictmFJJAs7UCUVkY4\"",
		"mtime": "2026-09-27T23:11:35.358Z",
		"size": 13028,
		"path": "../public/assets/mapa-Dg1Iv8a4.js"
	},
	"/assets/KpiStrip-nRIjgKQk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"46f-VfaO7zf4T/RnrI8ieUVOyV/pLOs\"",
		"mtime": "2026-09-27T23:11:35.340Z",
		"size": 1135,
		"path": "../public/assets/KpiStrip-nRIjgKQk.js"
	},
	"/assets/matchContext-CmOoDvfl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ba-5QIifYGNkfsgT83w+vzb14+j4vk\"",
		"mtime": "2026-09-27T23:11:35.358Z",
		"size": 186,
		"path": "../public/assets/matchContext-CmOoDvfl.js"
	},
	"/assets/MobileShell-CYsSOVAr.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4917-32eUnm9zcp863IfHFzr3VfchnMg\"",
		"mtime": "2026-09-27T23:11:35.341Z",
		"size": 18711,
		"path": "../public/assets/MobileShell-CYsSOVAr.js"
	},
	"/assets/Modal-CituhXZ9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"14fa-XYv0MmEPJZ9FTvujFB0lKynaVpQ\"",
		"mtime": "2026-09-27T23:11:35.341Z",
		"size": 5370,
		"path": "../public/assets/Modal-CituhXZ9.js"
	},
	"/assets/PagedList-DCdc35j6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d41-QesSnpgk1pFgA/6zbMmZ76fVCfc\"",
		"mtime": "2026-09-27T23:11:35.341Z",
		"size": 3393,
		"path": "../public/assets/PagedList-DCdc35j6.js"
	},
	"/assets/plus-HFsD0_5x.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"99-LmM3ergL4NzeGV1imTamZpF6skg\"",
		"mtime": "2026-09-27T23:11:35.358Z",
		"size": 153,
		"path": "../public/assets/plus-HFsD0_5x.js"
	},
	"/assets/ocorrencias-DRuWAyE3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"21bd-2+gDGYgIHEqfYGeVrdGnIZTrCiE\"",
		"mtime": "2026-09-27T23:11:35.358Z",
		"size": 8637,
		"path": "../public/assets/ocorrencias-DRuWAyE3.js"
	},
	"/assets/purify.es-ByxKKxy8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6db4-uR8yHa3mxAT+uGvnUvKVTdPEEME\"",
		"mtime": "2026-09-27T23:11:35.358Z",
		"size": 28084,
		"path": "../public/assets/purify.es-ByxKKxy8.js"
	},
	"/assets/qss-Bqk2G4CH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1bc-2N+JPG3965eWSB0QcbrDwgkqrgU\"",
		"mtime": "2026-09-27T23:11:35.358Z",
		"size": 444,
		"path": "../public/assets/qss-Bqk2G4CH.js"
	},
	"/assets/redirect-Dhm19zUi.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1f4-ePZWCXP5uehkmkGMkMl5xDch+/Y\"",
		"mtime": "2026-09-27T23:11:35.358Z",
		"size": 500,
		"path": "../public/assets/redirect-Dhm19zUi.js"
	},
	"/assets/refresh-cw-DH3iH2Gw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"141-LVd2mSwaK9aSw/8tUMsDjptVCOE\"",
		"mtime": "2026-09-27T23:11:35.361Z",
		"size": 321,
		"path": "../public/assets/refresh-cw-DH3iH2Gw.js"
	},
	"/assets/relatorios-DfdmySdN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5adf6-5fk4R8lnPYED2c+XEQ6uVQG0LxQ\"",
		"mtime": "2026-09-27T23:11:35.361Z",
		"size": 372214,
		"path": "../public/assets/relatorios-DfdmySdN.js"
	},
	"/assets/rolldown-runtime-hePW80VL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2cc-fA8td6k29UVF6JoPfhOPkceTK1M\"",
		"mtime": "2026-09-27T23:11:35.361Z",
		"size": 716,
		"path": "../public/assets/rolldown-runtime-hePW80VL.js"
	},
	"/assets/rotas.index-BswkeRBq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"221e-cmw78/TKVI1WecToo/TdzvXJ6MM\"",
		"mtime": "2026-09-27T23:11:35.361Z",
		"size": 8734,
		"path": "../public/assets/rotas.index-BswkeRBq.js"
	},
	"/assets/root-DLTE-HSj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20-vSYConOtSP6ciwr9zKsPixNwWmc\"",
		"mtime": "2026-09-27T23:11:35.361Z",
		"size": 32,
		"path": "../public/assets/root-DLTE-HSj.js"
	},
	"/assets/routes-CEzSYlqS.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"109a-mto+48qzoa1M8DRTKv7n9KDXz64\"",
		"mtime": "2026-09-27T23:11:35.361Z",
		"size": 4250,
		"path": "../public/assets/routes-CEzSYlqS.js"
	},
	"/assets/rotas._id-BG6nsgUm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"235c-tmydI3mJQHjQi+uVAF7xPOa7AQg\"",
		"mtime": "2026-09-27T23:11:35.361Z",
		"size": 9052,
		"path": "../public/assets/rotas._id-BG6nsgUm.js"
	},
	"/assets/SegmentedTabs-BvWQJz4E.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5c0-G4YV6Hw+odd0Q5sftYVMSkJqWrc\"",
		"mtime": "2026-09-27T23:11:35.341Z",
		"size": 1472,
		"path": "../public/assets/SegmentedTabs-BvWQJz4E.js"
	},
	"/assets/route-BH72zNOx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8d-FwVCGrtObc6NEKxMSNrWOY+ZDlY\"",
		"mtime": "2026-09-27T23:11:35.361Z",
		"size": 141,
		"path": "../public/assets/route-BH72zNOx.js"
	},
	"/assets/Section-Krx6_4aq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"33b-CrBjL/vq5zZmrNBh2IeFLM2IgaE\"",
		"mtime": "2026-09-27T23:11:35.341Z",
		"size": 827,
		"path": "../public/assets/Section-Krx6_4aq.js"
	},
	"/assets/siren-D-rv-Hot.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d7-fvmIjxdgnasY1rtQnzmcRcriVJM\"",
		"mtime": "2026-09-27T23:11:35.361Z",
		"size": 471,
		"path": "../public/assets/siren-D-rv-Hot.js"
	},
	"/assets/select-CtlAEOY0.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"73a8-RjbrPl7IMp4ePh6ylAM0JrbBXjg\"",
		"mtime": "2026-09-27T23:11:35.361Z",
		"size": 29608,
		"path": "../public/assets/select-CtlAEOY0.js"
	},
	"/assets/StatusBadge-Bsp1r6n1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"15b-gInNttpR1+xn0/iqLaGG8VNZ9vw\"",
		"mtime": "2026-09-27T23:11:35.343Z",
		"size": 347,
		"path": "../public/assets/StatusBadge-Bsp1r6n1.js"
	},
	"/assets/studio-zaikHKYv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"52f-2HrYj5i1NNQ6hNWyp0/JjqVqoaE\"",
		"mtime": "2026-09-27T23:11:35.363Z",
		"size": 1327,
		"path": "../public/assets/studio-zaikHKYv.js"
	},
	"/assets/studio.api-BZljIuVf.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"608-Nen8AlhAO3ODsuLWVgAAnDj4y0Q\"",
		"mtime": "2026-09-27T23:11:35.363Z",
		"size": 1544,
		"path": "../public/assets/studio.api-BZljIuVf.js"
	},
	"/assets/studio-_j49A1Ow.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"24cb-QdfkqvDGgNe3UVMNGmQH9KJQujA\"",
		"mtime": "2026-09-27T23:11:35.361Z",
		"size": 9419,
		"path": "../public/assets/studio-_j49A1Ow.js"
	},
	"/assets/studio.docs-BaiMDq6_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12e1-vWlUUZW4OsTamJGu9n6neKGcGFo\"",
		"mtime": "2026-09-27T23:11:35.364Z",
		"size": 4833,
		"path": "../public/assets/studio.docs-BaiMDq6_.js"
	},
	"/assets/studio.mcp-CcYNnD-D.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"765-njnvDAVvfiXYbpq+3QmnOR8SS58\"",
		"mtime": "2026-09-27T23:11:35.364Z",
		"size": 1893,
		"path": "../public/assets/studio.mcp-CcYNnD-D.js"
	},
	"/assets/studio.webhooks-Chj8nRNC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"41f-Mw6WVvuzYYJBCAqjYjpY8HNpFVw\"",
		"mtime": "2026-09-27T23:11:35.364Z",
		"size": 1055,
		"path": "../public/assets/studio.webhooks-Chj8nRNC.js"
	},
	"/assets/tesouraria-B0bLu-9-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"cb5-DUv2p/h6AwvpSxtZlvKsRAdcYTo\"",
		"mtime": "2026-09-27T23:11:35.365Z",
		"size": 3253,
		"path": "../public/assets/tesouraria-B0bLu-9-.js"
	},
	"/assets/textarea-DUBIuCLN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"233-aroSnJQ33v2OEKHjozaS9DXK9lk\"",
		"mtime": "2026-09-27T23:11:35.365Z",
		"size": 563,
		"path": "../public/assets/textarea-DUBIuCLN.js"
	},
	"/assets/tones-BI0kk9rF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3ea-4xgdNmt4VpatCV07aH8u717GG08\"",
		"mtime": "2026-09-27T23:11:35.365Z",
		"size": 1002,
		"path": "../public/assets/tones-BI0kk9rF.js"
	},
	"/assets/switch-C9NrebhB.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"112e-5p9d+WyO87MjvzR158gNGDmLki8\"",
		"mtime": "2026-09-27T23:11:35.364Z",
		"size": 4398,
		"path": "../public/assets/switch-C9NrebhB.js"
	},
	"/assets/styles-C5rh5xog.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"1a63c-yrgkJK1rkaUrpXVGuGf+9awsgvE\"",
		"mtime": "2026-09-27T23:11:35.369Z",
		"size": 108092,
		"path": "../public/assets/styles-C5rh5xog.css"
	},
	"/assets/Tooltip-BaO0utyc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"256a6-lnqUqw9gJLQS6P70Nv394afscxk\"",
		"mtime": "2026-09-27T23:11:35.343Z",
		"size": 153254,
		"path": "../public/assets/Tooltip-BaO0utyc.js"
	},
	"/assets/trash-2-Djp0zjDE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"148-iPM0H5jJxnzmylgIK3fDmgk8DnM\"",
		"mtime": "2026-09-27T23:11:35.365Z",
		"size": 328,
		"path": "../public/assets/trash-2-Djp0zjDE.js"
	},
	"/assets/Tooltip-vh-t_kPv.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"3af7-hJRdDJQQrsTdSxJ69xb7a611WZ4\"",
		"mtime": "2026-09-27T23:11:35.369Z",
		"size": 15095,
		"path": "../public/assets/Tooltip-vh-t_kPv.css"
	},
	"/assets/truck-D6pJMQdH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"196-IB31N2OC2rdEygkR5K5mhOhoHVo\"",
		"mtime": "2026-09-27T23:11:35.365Z",
		"size": 406,
		"path": "../public/assets/truck-D6pJMQdH.js"
	},
	"/assets/useMutation-M95DwzDo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"953-HxnucuUbTNd1+IjCWuO5K0OcXOc\"",
		"mtime": "2026-09-27T23:11:35.366Z",
		"size": 2387,
		"path": "../public/assets/useMutation-M95DwzDo.js"
	},
	"/assets/useStore-BgG63uGI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4aba-a9QW06CF9RXendmGFRkar7dYjig\"",
		"mtime": "2026-09-27T23:11:35.367Z",
		"size": 19130,
		"path": "../public/assets/useStore-BgG63uGI.js"
	},
	"/assets/typeof-B5XbjTb1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10f-yPXEOGyFHb1Ws7OoWyWNEEBz4mQ\"",
		"mtime": "2026-09-27T23:11:35.365Z",
		"size": 271,
		"path": "../public/assets/typeof-B5XbjTb1.js"
	},
	"/assets/useRouter-CvmHl-Py.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c3-kHSUwrnPBWwQM9KHxWYMH/aex1A\"",
		"mtime": "2026-09-27T23:11:35.367Z",
		"size": 195,
		"path": "../public/assets/useRouter-CvmHl-Py.js"
	},
	"/assets/veiculos-D1WhZSNG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1848-pM0Sdyn/ovlH2jOEuSoAp+qwrVQ\"",
		"mtime": "2026-09-27T23:11:35.368Z",
		"size": 6216,
		"path": "../public/assets/veiculos-D1WhZSNG.js"
	},
	"/icons/apple-touch-icon.png": {
		"type": "image/png",
		"etag": "\"2872-zbEaiOXE6WK7Yg0TZz+HOwiKKK8\"",
		"mtime": "2026-09-27T20:12:26.760Z",
		"size": 10354,
		"path": "../public/icons/apple-touch-icon.png"
	},
	"/assets/zonas-V7TTQ0sd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2aa5-Q4YPMKOLRL3rsO3fb+FLCF2ZXsk\"",
		"mtime": "2026-09-27T23:11:35.369Z",
		"size": 10917,
		"path": "../public/assets/zonas-V7TTQ0sd.js"
	},
	"/icons/icon-512.png": {
		"type": "image/png",
		"etag": "\"2ca7-6ubCqY55j3zW9Yw8+UprLLCd+FA\"",
		"mtime": "2026-09-27T18:39:39.599Z",
		"size": 11431,
		"path": "../public/icons/icon-512.png"
	},
	"/icons/icon-192.png": {
		"type": "image/png",
		"etag": "\"1d17-sQRIQ58cbg3xg0tDRLexzyy8v0E\"",
		"mtime": "2026-09-27T18:39:39.599Z",
		"size": 7447,
		"path": "../public/icons/icon-192.png"
	},
	"/icons/maskable-512.png": {
		"type": "image/png",
		"etag": "\"153a-uj//gKHXsI59ST3VzgJXFxelZU8\"",
		"mtime": "2026-09-27T18:39:39.599Z",
		"size": 5434,
		"path": "../public/icons/maskable-512.png"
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
