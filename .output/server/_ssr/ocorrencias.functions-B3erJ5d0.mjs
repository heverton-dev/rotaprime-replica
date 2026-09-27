import { c as createServerFn, i as TSS_SERVER_FUNCTION } from "./createServerFn-BFFE07zL.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-UH_Jp6hR.mjs";
import { a as stringType, r as objectType } from "../_libs/zod.mjs";
import processModule from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/ocorrencias.functions-B3erJ5d0.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var SCHEMA = {
	type: "object",
	additionalProperties: false,
	required: [
		"categoria",
		"gravidade",
		"resumo",
		"proximos_passos"
	],
	properties: {
		categoria: {
			type: "string",
			enum: [
				"destinatario_ausente",
				"morada_incorreta",
				"encomenda_danificada",
				"recusa",
				"atraso",
				"acidente_veiculo",
				"seguranca",
				"outro"
			]
		},
		gravidade: {
			type: "string",
			enum: [
				"baixa",
				"media",
				"alta",
				"critica"
			]
		},
		resumo: { type: "string" },
		proximos_passos: {
			type: "array",
			items: { type: "string" }
		}
	}
};
var INSTRUCOES = "És um coordenador de operações de entregas em Portugal. Classifica a ocorrência descrita pelo gestor de frota. Responde em português de Portugal. O resumo tem no máximo 25 palavras. Dá entre 2 e 5 próximos passos concretos, curtos e acionáveis, por ordem de prioridade.";
async function classificar(descricao, apiKey) {
	const res = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			"Lovable-API-Key": apiKey,
			"X-Lovable-AIG-SDK": "fetch"
		},
		body: JSON.stringify({
			model: "openai/gpt-6-astra",
			instructions: INSTRUCOES,
			input: descricao,
			stream: true,
			store: false,
			reasoning: {
				effort: "low",
				summary: "auto"
			},
			include: ["reasoning.encrypted_content"],
			text: { format: {
				type: "json_schema",
				name: "ocorrencia",
				strict: true,
				schema: SCHEMA
			} }
		})
	});
	if (!res.ok || !res.body) {
		const txt = await res.text().catch(() => "");
		if (res.status === 402) throw new Error("Sem créditos de IA disponíveis no espaço de trabalho.");
		if (res.status === 429) throw new Error("Demasiados pedidos. Tente novamente dentro de instantes.");
		if (res.status === 403) throw new Error("Acesso ao modelo de IA negado para este espaço de trabalho.");
		console.error("AI gateway", res.status, txt);
		throw new Error("Não foi possível classificar a ocorrência.");
	}
	const reader = res.body.getReader();
	const dec = new TextDecoder();
	let buf = "";
	let texto = "";
	let recusa = false;
	for (;;) {
		const { value, done } = await reader.read();
		if (done) break;
		buf += dec.decode(value, { stream: true });
		let i;
		while ((i = buf.indexOf("\n\n")) >= 0) {
			const frame = buf.slice(0, i);
			buf = buf.slice(i + 2);
			for (const linha of frame.split("\n")) {
				if (!linha.startsWith("data:")) continue;
				const d = linha.slice(5).trim();
				if (!d || d === "[DONE]") continue;
				try {
					const ev = JSON.parse(d);
					if (ev.type === "response.output_text.delta") texto += ev.delta ?? "";
					if (ev.type === "response.refusal.delta") recusa = true;
					if (ev.type === "error" || ev.type === "response.failed") throw new Error("A IA não conseguiu concluir a classificação.");
				} catch (e) {
					if (e instanceof Error && e.message.startsWith("A IA")) throw e;
				}
			}
		}
	}
	if (recusa || !texto) throw new Error("A IA recusou ou não devolveu classificação.");
	return JSON.parse(texto);
}
var registarOcorrencia_createServerFn_handler = createServerRpc({
	id: "4b28f043dc4a96c604ec0ddfd340fcbbd49461fde994021c641a9e77e78a785d",
	name: "registarOcorrencia",
	filename: "src/lib/ocorrencias.functions.ts"
}, (opts) => registarOcorrencia.__executeServer(opts));
var registarOcorrencia = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	descricao: stringType().trim().min(10).max(4e3),
	stop_id: stringType().uuid().nullable()
}).parse(d)).handler(registarOcorrencia_createServerFn_handler, async ({ data, context }) => {
	const { data: gestor } = await context.supabase.rpc("is_gestor", { _user_id: context.userId });
	if (!gestor) throw new Error("Apenas gestores podem registar ocorrências.");
	const apiKey = processModule.env["LOVABLE_API_KEY"];
	if (!apiKey) throw new Error("Configuração de IA em falta.");
	const r = await classificar(data.descricao, apiKey);
	const { data: row, error } = await context.supabase.from("incidents").insert({
		descricao: data.descricao,
		stop_id: data.stop_id,
		categoria: r.categoria,
		gravidade: r.gravidade,
		resumo: r.resumo,
		proximos_passos: r.proximos_passos,
		created_by: context.userId
	}).select("*").single();
	if (error) throw new Error(error.message);
	return row;
});
//#endregion
export { registarOcorrencia_createServerFn_handler };
