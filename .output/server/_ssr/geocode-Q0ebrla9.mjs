//#region node_modules/.nitro/vite/services/ssr/assets/geocode-Q0ebrla9.js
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
export { geocodificar as t };
