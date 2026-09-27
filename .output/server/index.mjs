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
	"/favicon-32x32.png": {
		"type": "image/png",
		"etag": "\"5f4-Zm0kuVeYKpEmryl6g8ZKMAHo7Hg\"",
		"mtime": "2026-09-27T20:12:26.757Z",
		"size": 1524,
		"path": "../public/favicon-32x32.png"
	},
	"/favicon-16x16.png": {
		"type": "image/png",
		"etag": "\"303-jg2ogqEZn0uzASBHKMpng9oc/VE\"",
		"mtime": "2026-09-27T20:12:26.756Z",
		"size": 771,
		"path": "../public/favicon-16x16.png"
	},
	"/favicon.ico": {
		"type": "image/vnd.microsoft.icon",
		"etag": "\"2353-AeukyEU1Wd4qUjzQyMqjxczPO5w\"",
		"mtime": "2026-09-27T20:12:26.758Z",
		"size": 9043,
		"path": "../public/favicon.ico"
	},
	"/favicon-192x192.png": {
		"type": "image/png",
		"etag": "\"42a1-Nwk8hhv83UaXlAi10R2fEgdejh8\"",
		"mtime": "2026-09-27T20:12:26.757Z",
		"size": 17057,
		"path": "../public/favicon-192x192.png"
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
		"mtime": "2026-09-27T23:23:11.948Z",
		"size": 134,
		"path": "../public/registerSW.js"
	},
	"/favicon.png": {
		"type": "image/png",
		"etag": "\"5f4-Zm0kuVeYKpEmryl6g8ZKMAHo7Hg\"",
		"mtime": "2026-09-27T20:12:26.759Z",
		"size": 1524,
		"path": "../public/favicon.png"
	},
	"/robots.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"a0-CKGXSIe7TSsqDTmGm/nY1t/o5d0\"",
		"mtime": "2026-09-26T17:20:43.848Z",
		"size": 160,
		"path": "../public/robots.txt"
	},
	"/logo.svg": {
		"type": "image/svg+xml",
		"etag": "\"6ce-VQCysfodg1bSck7y1UyGyev305g\"",
		"mtime": "2026-09-27T18:39:39.722Z",
		"size": 1742,
		"path": "../public/logo.svg"
	},
	"/site.webmanifest": {
		"type": "application/manifest+json",
		"etag": "\"2c9-POX8vROfW/oLwvTEtPxhkjL36QY\"",
		"mtime": "2026-09-27T18:39:39.722Z",
		"size": 713,
		"path": "../public/site.webmanifest"
	},
	"/manifest.webmanifest": {
		"type": "application/manifest+json",
		"etag": "\"ac-WsqPePmr1fOqkKuLKUE201CHUao\"",
		"mtime": "2026-09-27T23:23:11.948Z",
		"size": 172,
		"path": "../public/manifest.webmanifest"
	},
	"/assets/AdminShell-0q2nvj-4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9bf3-p9tTaA+N+tCRvJgFjkYu46HEejc\"",
		"mtime": "2026-09-27T23:23:11.382Z",
		"size": 39923,
		"path": "../public/assets/AdminShell-0q2nvj-4.js"
	},
	"/assets/app.carga-M4JiRWw9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3737-8rP6C1pZfTdKq7qsdrHyDzN0OsY\"",
		"mtime": "2026-09-27T23:23:11.439Z",
		"size": 14135,
		"path": "../public/assets/app.carga-M4JiRWw9.js"
	},
	"/assets/app.fecho-DODcw719.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b61-yVuwRdkUqIiunTRvet2QBnxOA8I\"",
		"mtime": "2026-09-27T23:23:11.439Z",
		"size": 2913,
		"path": "../public/assets/app.fecho-DODcw719.js"
	},
	"/assets/app.custos-DBSOw3ps.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3ab5-WbTfsvhIQWvFWMpCgwFRmm9IEH4\"",
		"mtime": "2026-09-27T23:23:11.439Z",
		"size": 15029,
		"path": "../public/assets/app.custos-DBSOw3ps.js"
	},
	"/assets/app.index-D1PaSZh_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"15ed-lY6Y0ZvZVHrt/dXE2B/+ujEjFa4\"",
		"mtime": "2026-09-27T23:23:11.473Z",
		"size": 5613,
		"path": "../public/assets/app.index-D1PaSZh_.js"
	},
	"/assets/app.ponto-DYLR5reK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b48-IUY1FICq8mYUbbVL8E1iuvTqfs0\"",
		"mtime": "2026-09-27T23:23:11.475Z",
		"size": 2888,
		"path": "../public/assets/app.ponto-DYLR5reK.js"
	},
	"/assets/app.recibos-AY22To6E.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"bf5-v4X7z1jRckD3kBRYvrLIl5RKztk\"",
		"mtime": "2026-09-27T23:23:11.475Z",
		"size": 3061,
		"path": "../public/assets/app.recibos-AY22To6E.js"
	},
	"/assets/arrow-left-qqtqVSWu.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a5-RM6PKycSUiT/3lZUqzjUnn0M//0\"",
		"mtime": "2026-09-27T23:23:11.477Z",
		"size": 165,
		"path": "../public/assets/arrow-left-qqtqVSWu.js"
	},
	"/assets/app.resumo-D_O7hMJU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9b2-izmuJysA0GPbfQdmjTuyhPgQsTE\"",
		"mtime": "2026-09-27T23:23:11.475Z",
		"size": 2482,
		"path": "../public/assets/app.resumo-D_O7hMJU.js"
	},
	"/assets/avatar-CZEniFp2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a31-bwFF+MHttG+IqSNRZiqLJKyR0eQ\"",
		"mtime": "2026-09-27T23:23:11.500Z",
		"size": 2609,
		"path": "../public/assets/avatar-CZEniFp2.js"
	},
	"/assets/auth-slVr640Z.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"cbc-4dQjZq1Zl8+QABQ0JBttJAkImZQ\"",
		"mtime": "2026-09-27T23:23:11.477Z",
		"size": 3260,
		"path": "../public/assets/auth-slVr640Z.js"
	},
	"/assets/auth-BKiV2fNl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"369ad-k4kt7518pAJSPME0ZOI/JhSkGsI\"",
		"mtime": "2026-09-27T23:23:11.477Z",
		"size": 223661,
		"path": "../public/assets/auth-BKiV2fNl.js"
	},
	"/assets/app.parada._id-D9QDNrj6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"22b5-v6humiAA2wRINV+5XRNZ+YYAcqM\"",
		"mtime": "2026-09-27T23:23:11.473Z",
		"size": 8885,
		"path": "../public/assets/app.parada._id-D9QDNrj6.js"
	},
	"/assets/camera-Dx7Shswb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"150-1yPiqAnbEqiNxsEc3FTWiPNcnOU\"",
		"mtime": "2026-09-27T23:23:11.502Z",
		"size": 336,
		"path": "../public/assets/camera-Dx7Shswb.js"
	},
	"/assets/check-B9A286jM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7c-x/3dUVuTwV3ct2QCsS5IKVDkL+c\"",
		"mtime": "2026-09-27T23:23:11.559Z",
		"size": 124,
		"path": "../public/assets/check-B9A286jM.js"
	},
	"/assets/button-CkaNmHMn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1287-FvI3JA/q264JJEexZTuC1pHELa0\"",
		"mtime": "2026-09-27T23:23:11.502Z",
		"size": 4743,
		"path": "../public/assets/button-CkaNmHMn.js"
	},
	"/assets/CampoData-DBT34UbS.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"14b82-nTrA04YMHvZeEsl8rxDZA5bO8V8\"",
		"mtime": "2026-09-27T23:23:11.384Z",
		"size": 84866,
		"path": "../public/assets/CampoData-DBT34UbS.js"
	},
	"/assets/chevron-left-BSukEJoY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"82-eHPaeZXX1vN0rh8Y1qzF4pt8Il0\"",
		"mtime": "2026-09-27T23:23:11.561Z",
		"size": 130,
		"path": "../public/assets/chevron-left-BSukEJoY.js"
	},
	"/assets/chevron-right-BR7kJNO-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"82-KbtIrOKpc3cdH+M2I3DXlkqer+4\"",
		"mtime": "2026-09-27T23:23:11.561Z",
		"size": 130,
		"path": "../public/assets/chevron-right-BR7kJNO-.js"
	},
	"/assets/circle-check-D50E_c-n.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b2-C6XtShvZLNwsIqTCJCM2koymheE\"",
		"mtime": "2026-09-27T23:23:11.577Z",
		"size": 178,
		"path": "../public/assets/circle-check-D50E_c-n.js"
	},
	"/assets/card-CXNXCjGE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"456-G2w+tX9f02MUsxDxIc/DQMm+Oc0\"",
		"mtime": "2026-09-27T23:23:11.502Z",
		"size": 1110,
		"path": "../public/assets/card-CXNXCjGE.js"
	},
	"/assets/checkbox-B9a-FU54.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"11e4-6vjkGTQnl4eMF/RdOL/WvN2jb/Y\"",
		"mtime": "2026-09-27T23:23:11.561Z",
		"size": 4580,
		"path": "../public/assets/checkbox-B9a-FU54.js"
	},
	"/assets/custos-CiAqNzLj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"123f-rM33NsNglTODkJdYE/eY6Ln7DYE\"",
		"mtime": "2026-09-27T23:23:11.577Z",
		"size": 4671,
		"path": "../public/assets/custos-CiAqNzLj.js"
	},
	"/assets/createLucideIcon-C-6I3_er.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4d7-VpJ66BRvbzU6xT/oGzr3IwrNdgg\"",
		"mtime": "2026-09-27T23:23:11.577Z",
		"size": 1239,
		"path": "../public/assets/createLucideIcon-C-6I3_er.js"
	},
	"/assets/DataField-C581QYkm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"28b-Klre6ngnzA20vNIWuS159PSos90\"",
		"mtime": "2026-09-27T23:23:11.384Z",
		"size": 651,
		"path": "../public/assets/DataField-C581QYkm.js"
	},
	"/assets/dist-BV9IVed0.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2ad-d0HT7ToT8n3TIAuT43scUj1d9vY\"",
		"mtime": "2026-09-27T23:23:11.583Z",
		"size": 685,
		"path": "../public/assets/dist-BV9IVed0.js"
	},
	"/assets/dist-YQ75csVO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2e7-VmtioqwlMdxWcDaqUzfbSq1mibs\"",
		"mtime": "2026-09-27T23:23:11.583Z",
		"size": 743,
		"path": "../public/assets/dist-YQ75csVO.js"
	},
	"/assets/dialog-CuEHetJK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"afd4-PcBHb6iQEVCNH6GQDQCT3XRXv2I\"",
		"mtime": "2026-09-27T23:23:11.583Z",
		"size": 45012,
		"path": "../public/assets/dialog-CuEHetJK.js"
	},
	"/assets/definicoes-HqGCwxpr.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"147e-jaS8ga5SYYAyuF+G/Spslx9pUgg\"",
		"mtime": "2026-09-27T23:23:11.583Z",
		"size": 5246,
		"path": "../public/assets/definicoes-HqGCwxpr.js"
	},
	"/assets/domain-BaFwO0O3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8ff-WgoqAs0VLOMPPpbTlz3dXpewPWU\"",
		"mtime": "2026-09-27T23:23:11.617Z",
		"size": 2303,
		"path": "../public/assets/domain-BaFwO0O3.js"
	},
	"/assets/dist-hzTWECh_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"65b5-InJPJikJWkQTg4Y2g9Z2FUK5AOA\"",
		"mtime": "2026-09-27T23:23:11.617Z",
		"size": 26037,
		"path": "../public/assets/dist-hzTWECh_.js"
	},
	"/assets/euro-Dq2sBbrJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"104-c5Gg5lPmqqxZmRRe6bsO50TFdjM\"",
		"mtime": "2026-09-27T23:23:11.621Z",
		"size": 260,
		"path": "../public/assets/euro-Dq2sBbrJ.js"
	},
	"/assets/eye-DeLAhnnh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"100-t25R2090T00oiyLpTEpOVRCr0Ww\"",
		"mtime": "2026-09-27T23:23:11.639Z",
		"size": 256,
		"path": "../public/assets/eye-DeLAhnnh.js"
	},
	"/assets/estafetas-CsbsXFfR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2666-9y9wz+O55LigzYjJDB1dF+IdR1k\"",
		"mtime": "2026-09-27T23:23:11.620Z",
		"size": 9830,
		"path": "../public/assets/estafetas-CsbsXFfR.js"
	},
	"/assets/FilterBar-BwGkdqmz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f77-MdNPofoD/iDf+grGgHIQFYEF9Fw\"",
		"mtime": "2026-09-27T23:23:11.384Z",
		"size": 3959,
		"path": "../public/assets/FilterBar-BwGkdqmz.js"
	},
	"/assets/file-down-H5TwYSHi.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"678-hZbdeLJ4ayt/ouDm+XDISdDFlJg\"",
		"mtime": "2026-09-27T23:23:11.641Z",
		"size": 1656,
		"path": "../public/assets/file-down-H5TwYSHi.js"
	},
	"/assets/dashboard-D_jkCx14.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"21ff-3B4bjr43EkCWUoQW5RN0qSPcRdE\"",
		"mtime": "2026-09-27T23:23:11.577Z",
		"size": 8703,
		"path": "../public/assets/dashboard-D_jkCx14.js"
	},
	"/assets/FleetMap-B_i43YLL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d85-8vrQOkGP5CmVXB1iFt9G6p463fg\"",
		"mtime": "2026-09-27T23:23:11.404Z",
		"size": 3461,
		"path": "../public/assets/FleetMap-B_i43YLL.js"
	},
	"/assets/FormField-DOm91N_b.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"261-0SvOEgaU/a5uPoSC4MPrC2wt7EU\"",
		"mtime": "2026-09-27T23:23:11.404Z",
		"size": 609,
		"path": "../public/assets/FormField-DOm91N_b.js"
	},
	"/assets/input-BPtj3m8s.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"299-LQoCf1D0eDfyAZmwGdhDfwb70gM\"",
		"mtime": "2026-09-27T23:23:11.647Z",
		"size": 665,
		"path": "../public/assets/input-BPtj3m8s.js"
	},
	"/assets/geocode-D122v34L.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"bcf-xejnRYCNaZMXKG1sfOmE9TEh/1A\"",
		"mtime": "2026-09-27T23:23:11.642Z",
		"size": 3023,
		"path": "../public/assets/geocode-D122v34L.js"
	},
	"/assets/html2canvas-CA7kyov8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"30b46-1bD3NUT0o78L/KUDivNJ6s7fDy4\"",
		"mtime": "2026-09-27T23:23:11.643Z",
		"size": 199494,
		"path": "../public/assets/html2canvas-CA7kyov8.js"
	},
	"/assets/index.es-CNHAvOs8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"24f83-uM3XoghEGgYVKaC3WGtIZse9Amc\"",
		"mtime": "2026-09-27T23:23:11.646Z",
		"size": 151427,
		"path": "../public/assets/index.es-CNHAvOs8.js"
	},
	"/assets/index-BCrjqUrd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"68453-LptSK5UWaU7WR3QC6lYihpJCRhM\"",
		"mtime": "2026-09-27T23:23:11.382Z",
		"size": 427091,
		"path": "../public/assets/index-BCrjqUrd.js"
	},
	"/assets/jsx-runtime-BNakU3Ej.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2033-47YAxgGkbm2ycQNrMAKOXRZi2a8\"",
		"mtime": "2026-09-27T23:23:11.663Z",
		"size": 8243,
		"path": "../public/assets/jsx-runtime-BNakU3Ej.js"
	},
	"/assets/jspdf.es.min-DH-N60ix.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"617ec-MaLixQ/mldUIrQZHRDpnORnDlq0\"",
		"mtime": "2026-09-27T23:23:11.647Z",
		"size": 399340,
		"path": "../public/assets/jspdf.es.min-DH-N60ix.js"
	},
	"/assets/jspdf.plugin.autotable-B3WrGla8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"74d8-5h9/0wRC80YGQLug3O4dww0QZVA\"",
		"mtime": "2026-09-27T23:23:11.659Z",
		"size": 29912,
		"path": "../public/assets/jspdf.plugin.autotable-B3WrGla8.js"
	},
	"/assets/map-pin-BO_P1FKY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"103-CwcfuWd+pcXs1eLYTgNbnbDOG4I\"",
		"mtime": "2026-09-27T23:23:11.664Z",
		"size": 259,
		"path": "../public/assets/map-pin-BO_P1FKY.js"
	},
	"/assets/KpiStrip-BCSIO8_O.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"46f-uPmRgc3r5qRhh/H+hp+Snt4cqT4\"",
		"mtime": "2026-09-27T23:23:11.404Z",
		"size": 1135,
		"path": "../public/assets/KpiStrip-BCSIO8_O.js"
	},
	"/assets/matchContext-CmOoDvfl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ba-5QIifYGNkfsgT83w+vzb14+j4vk\"",
		"mtime": "2026-09-27T23:23:11.712Z",
		"size": 186,
		"path": "../public/assets/matchContext-CmOoDvfl.js"
	},
	"/assets/label-ByvNJRd2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2f1-gJeOxGhQbluSrHr3ar2G7PBIyh8\"",
		"mtime": "2026-09-27T23:23:11.664Z",
		"size": 753,
		"path": "../public/assets/label-ByvNJRd2.js"
	},
	"/assets/link-iJ9ZMMoi.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"116c-CmvmbELBqZ7spQOR+r7ZG/D2qxE\"",
		"mtime": "2026-09-27T23:23:11.664Z",
		"size": 4460,
		"path": "../public/assets/link-iJ9ZMMoi.js"
	},
	"/assets/mapa-BM8_azyo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"32e4-3u1TjcpPwEhPgRhlFEBc1TDBPXs\"",
		"mtime": "2026-09-27T23:23:11.712Z",
		"size": 13028,
		"path": "../public/assets/mapa-BM8_azyo.js"
	},
	"/assets/Modal-CZU0wxiZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ce0-RX/wNp2eoPEFhNbIBPI7XFiB42E\"",
		"mtime": "2026-09-27T23:23:11.406Z",
		"size": 3296,
		"path": "../public/assets/Modal-CZU0wxiZ.js"
	},
	"/assets/MobileShell-B1NNpihA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"490f-DdQ/Y+6SI+SvtXwm7oKQB7G/Ry4\"",
		"mtime": "2026-09-27T23:23:11.406Z",
		"size": 18703,
		"path": "../public/assets/MobileShell-B1NNpihA.js"
	},
	"/assets/plus-HFsD0_5x.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"99-LmM3ergL4NzeGV1imTamZpF6skg\"",
		"mtime": "2026-09-27T23:23:11.712Z",
		"size": 153,
		"path": "../public/assets/plus-HFsD0_5x.js"
	},
	"/assets/ocorrencias-BZp2ab6a.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"21bd-oa8gn8B5EHxd3pEJTWwNQH/Mai8\"",
		"mtime": "2026-09-27T23:23:11.712Z",
		"size": 8637,
		"path": "../public/assets/ocorrencias-BZp2ab6a.js"
	},
	"/assets/PagedList-DMoj2CLd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d41-poZ1P21Kd8mugQPLc90/zXF3BLw\"",
		"mtime": "2026-09-27T23:23:11.416Z",
		"size": 3393,
		"path": "../public/assets/PagedList-DMoj2CLd.js"
	},
	"/assets/purify.es-ByxKKxy8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6db4-uR8yHa3mxAT+uGvnUvKVTdPEEME\"",
		"mtime": "2026-09-27T23:23:11.714Z",
		"size": 28084,
		"path": "../public/assets/purify.es-ByxKKxy8.js"
	},
	"/assets/qss-Bqk2G4CH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1bc-2N+JPG3965eWSB0QcbrDwgkqrgU\"",
		"mtime": "2026-09-27T23:23:11.729Z",
		"size": 444,
		"path": "../public/assets/qss-Bqk2G4CH.js"
	},
	"/assets/redirect-Dhm19zUi.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1f4-ePZWCXP5uehkmkGMkMl5xDch+/Y\"",
		"mtime": "2026-09-27T23:23:11.729Z",
		"size": 500,
		"path": "../public/assets/redirect-Dhm19zUi.js"
	},
	"/assets/refresh-cw-DH3iH2Gw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"141-LVd2mSwaK9aSw/8tUMsDjptVCOE\"",
		"mtime": "2026-09-27T23:23:11.729Z",
		"size": 321,
		"path": "../public/assets/refresh-cw-DH3iH2Gw.js"
	},
	"/assets/relatorios-DMD8aDLl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5adf6-bhC0T9ZVNTdsHjy0xXqBqpV8ogY\"",
		"mtime": "2026-09-27T23:23:11.731Z",
		"size": 372214,
		"path": "../public/assets/relatorios-DMD8aDLl.js"
	},
	"/assets/root-DLTE-HSj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20-vSYConOtSP6ciwr9zKsPixNwWmc\"",
		"mtime": "2026-09-27T23:23:11.810Z",
		"size": 32,
		"path": "../public/assets/root-DLTE-HSj.js"
	},
	"/assets/route-nZd2kfe_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8d-ThWLBwXS+b7/sB4Es75F72zFUZQ\"",
		"mtime": "2026-09-27T23:23:11.812Z",
		"size": 141,
		"path": "../public/assets/route-nZd2kfe_.js"
	},
	"/assets/rolldown-runtime-hePW80VL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2cc-fA8td6k29UVF6JoPfhOPkceTK1M\"",
		"mtime": "2026-09-27T23:23:11.731Z",
		"size": 716,
		"path": "../public/assets/rolldown-runtime-hePW80VL.js"
	},
	"/assets/routes-BLsIe8Jg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"109a-h8yKvEVkyQYk8sW5HemSKaOwDRA\"",
		"mtime": "2026-09-27T23:23:11.812Z",
		"size": 4250,
		"path": "../public/assets/routes-BLsIe8Jg.js"
	},
	"/assets/Section-Csrcv9n9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"33b-IeOcPpO5C0cGQTajx9ZFbVfoSY4\"",
		"mtime": "2026-09-27T23:23:11.418Z",
		"size": 827,
		"path": "../public/assets/Section-Csrcv9n9.js"
	},
	"/assets/sheet-DxEFCgoC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9d3-n41p1Zwfj6i18N0VzWHm9u8BduI\"",
		"mtime": "2026-09-27T23:23:11.814Z",
		"size": 2515,
		"path": "../public/assets/sheet-DxEFCgoC.js"
	},
	"/assets/StatusBadge-CPe6VuFJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"15b-9ay7oVvrtOHXvjmpXsQn2Jzv44A\"",
		"mtime": "2026-09-27T23:23:11.418Z",
		"size": 347,
		"path": "../public/assets/StatusBadge-CPe6VuFJ.js"
	},
	"/assets/studio-DbQZyPwi.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"52f-7Lypw1ihquhd1UYJ8OkhjnMxBC0\"",
		"mtime": "2026-09-27T23:23:11.814Z",
		"size": 1327,
		"path": "../public/assets/studio-DbQZyPwi.js"
	},
	"/assets/siren-D-rv-Hot.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d7-fvmIjxdgnasY1rtQnzmcRcriVJM\"",
		"mtime": "2026-09-27T23:23:11.814Z",
		"size": 471,
		"path": "../public/assets/siren-D-rv-Hot.js"
	},
	"/assets/rotas.index-BmXi7Nse.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"221e-rNSSDpREmO74GkjuTqTjUeK1Os0\"",
		"mtime": "2026-09-27T23:23:11.812Z",
		"size": 8734,
		"path": "../public/assets/rotas.index-BmXi7Nse.js"
	},
	"/assets/rotas._id-CZ9GpFfa.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"235c-ddEKjpllMTqB0tHUuDky73KPHLk\"",
		"mtime": "2026-09-27T23:23:11.810Z",
		"size": 9052,
		"path": "../public/assets/rotas._id-CZ9GpFfa.js"
	},
	"/assets/studio-_j49A1Ow.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"24cb-QdfkqvDGgNe3UVMNGmQH9KJQujA\"",
		"mtime": "2026-09-27T23:23:11.862Z",
		"size": 9419,
		"path": "../public/assets/studio-_j49A1Ow.js"
	},
	"/assets/select-Cfl34UFR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"73a8-5W6d/oIEPrrBP+14yLK1kBbXRgI\"",
		"mtime": "2026-09-27T23:23:11.814Z",
		"size": 29608,
		"path": "../public/assets/select-Cfl34UFR.js"
	},
	"/assets/studio.docs-78JUpL0M.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12e1-X22rHi5EghRJzGKHPksnfkZiOPg\"",
		"mtime": "2026-09-27T23:23:11.866Z",
		"size": 4833,
		"path": "../public/assets/studio.docs-78JUpL0M.js"
	},
	"/assets/SegmentedTabs-DqlYKIPh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5c0-LQv/BnPAgF7eo9yjRUWCp9mJQ/U\"",
		"mtime": "2026-09-27T23:23:11.418Z",
		"size": 1472,
		"path": "../public/assets/SegmentedTabs-DqlYKIPh.js"
	},
	"/assets/studio.api-B3lHhAaE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"608-8v3rEKHuQjYiNF0NR9BjZltvp8s\"",
		"mtime": "2026-09-27T23:23:11.862Z",
		"size": 1544,
		"path": "../public/assets/studio.api-B3lHhAaE.js"
	},
	"/assets/studio.mcp-DSYblLBE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"765-ZNyz8NwJrmXCuzahI0UGJmMuwq8\"",
		"mtime": "2026-09-27T23:23:11.870Z",
		"size": 1893,
		"path": "../public/assets/studio.mcp-DSYblLBE.js"
	},
	"/assets/textarea-Cg9cokWa.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"233-zlXxVyqic751Nu/Abk4knS3ktvU\"",
		"mtime": "2026-09-27T23:23:11.890Z",
		"size": 563,
		"path": "../public/assets/textarea-Cg9cokWa.js"
	},
	"/assets/studio.webhooks-CRwuBbSi.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"41f-iKp20FZ5Dt9TfXQc1uS/qVkBr8U\"",
		"mtime": "2026-09-27T23:23:11.880Z",
		"size": 1055,
		"path": "../public/assets/studio.webhooks-CRwuBbSi.js"
	},
	"/assets/switch-CmTqQTMV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"112e-a+lm2zrsg4PIOxVq0RM/sD5IVcw\"",
		"mtime": "2026-09-27T23:23:11.886Z",
		"size": 4398,
		"path": "../public/assets/switch-CmTqQTMV.js"
	},
	"/assets/tesouraria-Bz7bGlua.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"cb5-vFxjdEkhFETPwkDSFlVyH904KDQ\"",
		"mtime": "2026-09-27T23:23:11.888Z",
		"size": 3253,
		"path": "../public/assets/tesouraria-Bz7bGlua.js"
	},
	"/assets/styles-CfapwpV2.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"1a66a-Jr6up3jnG59Jj3Sg/+AYADE1wqw\"",
		"mtime": "2026-09-27T23:23:11.946Z",
		"size": 108138,
		"path": "../public/assets/styles-CfapwpV2.css"
	},
	"/assets/Tooltip-BaO0utyc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"256a6-lnqUqw9gJLQS6P70Nv394afscxk\"",
		"mtime": "2026-09-27T23:23:11.436Z",
		"size": 153254,
		"path": "../public/assets/Tooltip-BaO0utyc.js"
	},
	"/assets/tones-BI0kk9rF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3ea-4xgdNmt4VpatCV07aH8u717GG08\"",
		"mtime": "2026-09-27T23:23:11.892Z",
		"size": 1002,
		"path": "../public/assets/tones-BI0kk9rF.js"
	},
	"/assets/Tooltip-vh-t_kPv.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"3af7-hJRdDJQQrsTdSxJ69xb7a611WZ4\"",
		"mtime": "2026-09-27T23:23:11.942Z",
		"size": 15095,
		"path": "../public/assets/Tooltip-vh-t_kPv.css"
	},
	"/assets/truck-D6pJMQdH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"196-IB31N2OC2rdEygkR5K5mhOhoHVo\"",
		"mtime": "2026-09-27T23:23:11.892Z",
		"size": 406,
		"path": "../public/assets/truck-D6pJMQdH.js"
	},
	"/assets/trash-2-Djp0zjDE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"148-iPM0H5jJxnzmylgIK3fDmgk8DnM\"",
		"mtime": "2026-09-27T23:23:11.892Z",
		"size": 328,
		"path": "../public/assets/trash-2-Djp0zjDE.js"
	},
	"/assets/typeof-B5XbjTb1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10f-yPXEOGyFHb1Ws7OoWyWNEEBz4mQ\"",
		"mtime": "2026-09-27T23:23:11.892Z",
		"size": 271,
		"path": "../public/assets/typeof-B5XbjTb1.js"
	},
	"/assets/useRouter-CvmHl-Py.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c3-kHSUwrnPBWwQM9KHxWYMH/aex1A\"",
		"mtime": "2026-09-27T23:23:11.938Z",
		"size": 195,
		"path": "../public/assets/useRouter-CvmHl-Py.js"
	},
	"/assets/useMutation-nLYsvbUZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"953-Lu/Q/lgLGrVYlP8QButsYviakS8\"",
		"mtime": "2026-09-27T23:23:11.894Z",
		"size": 2387,
		"path": "../public/assets/useMutation-nLYsvbUZ.js"
	},
	"/icons/apple-touch-icon.png": {
		"type": "image/png",
		"etag": "\"2872-zbEaiOXE6WK7Yg0TZz+HOwiKKK8\"",
		"mtime": "2026-09-27T20:12:26.760Z",
		"size": 10354,
		"path": "../public/icons/apple-touch-icon.png"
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
	"/assets/useStore-BgG63uGI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4aba-a9QW06CF9RXendmGFRkar7dYjig\"",
		"mtime": "2026-09-27T23:23:11.940Z",
		"size": 19130,
		"path": "../public/assets/useStore-BgG63uGI.js"
	},
	"/assets/veiculos-C0rQ9LBi.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1848-hBLD985Mxl2+S634TWnnP9CwK2s\"",
		"mtime": "2026-09-27T23:23:11.942Z",
		"size": 6216,
		"path": "../public/assets/veiculos-C0rQ9LBi.js"
	},
	"/assets/zonas-2pQZ5YrD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2a9d-fnpbiBlnPbqBVIkq9LMkzidy55M\"",
		"mtime": "2026-09-27T23:23:11.942Z",
		"size": 10909,
		"path": "../public/assets/zonas-2pQZ5YrD.js"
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
