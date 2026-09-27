//#region node_modules/.nitro/vite/services/ssr/assets/domain-BgAOnWux.js
var STOP_ESTADOS = {
	pendente: {
		label: "Pendente",
		tone: "muted"
	},
	em_curso: {
		label: "Em curso",
		tone: "info"
	},
	concluida: {
		label: "Concluída",
		tone: "success"
	},
	insucesso: {
		label: "Insucesso",
		tone: "destructive"
	},
	reversa: {
		label: "Logística reversa",
		tone: "warning"
	}
};
var ROUTE_ESTADOS = {
	planeada: {
		label: "Planeada",
		tone: "muted"
	},
	em_curso: {
		label: "Em curso",
		tone: "info"
	},
	concluida: {
		label: "Concluída",
		tone: "success"
	}
};
var VEHICLE_ESTADOS = {
	ativa: {
		label: "Ativa",
		tone: "success"
	},
	manutencao: {
		label: "Em manutenção",
		tone: "warning"
	},
	inativa: {
		label: "Inativa",
		tone: "muted"
	}
};
var EXPENSE_TIPOS = {
	combustivel: "Combustível",
	portagem: "Portagem",
	estacionamento: "Estacionamento",
	outro: "Outro"
};
var ROLE_LABELS = {
	god: "Utilizador GOD",
	super_admin: "Super Admin",
	admin: "Admin-Empresa",
	colaborador: "Colaborador",
	estafeta: "Estafeta"
};
var TIME_TIPOS = {
	checkin: "Início de dia",
	pausa_inicio: "Início da pausa",
	pausa_fim: "Fim da pausa",
	checkout: "Fim de expediente"
};
/** Motivos do alerta de emergência emitido pelo estafeta. */
var ALERTA_MOTIVOS = {
	acidente: {
		label: "Acidente",
		descricao: "Colisão ou incidente na via"
	},
	avaria: {
		label: "Avaria",
		descricao: "Carrinha imobilizada ou com problema"
	},
	agressao: {
		label: "Agressão ou ameaça",
		descricao: "Situação de risco pessoal"
	},
	saude: {
		label: "Problema de saúde",
		descricao: "Mal-estar ou emergência médica"
	},
	roubo: {
		label: "Roubo ou assalto",
		descricao: "Carga, carrinha ou pertences"
	},
	outro: {
		label: "Outro",
		descricao: "Descreva na nota"
	}
};
/** Estados do custo em rota. */
var EXPENSE_ESTADOS = {
	pendente: {
		label: "Por aprovar",
		tone: "warning"
	},
	aprovado: {
		label: "Aprovado",
		tone: "info"
	},
	rejeitado: {
		label: "Rejeitado",
		tone: "destructive"
	},
	pago: {
		label: "Pago",
		tone: "success"
	}
};
var PERIODICIDADES = {
	diario: "Diário",
	semanal: "Semanal",
	quinzenal: "Quinzenal",
	mensal: "Mensal"
};
function euro(valor) {
	return new Intl.NumberFormat("pt-PT", {
		style: "currency",
		currency: "EUR"
	}).format(valor || 0);
}
function hora(iso) {
	if (!iso) return "—";
	return new Intl.DateTimeFormat("pt-PT", {
		hour: "2-digit",
		minute: "2-digit"
	}).format(new Date(iso));
}
function dataCurta(iso) {
	if (!iso) return "—";
	return new Intl.DateTimeFormat("pt-PT", {
		day: "2-digit",
		month: "short"
	}).format(new Date(iso));
}
/** Distância em metros entre duas coordenadas (Haversine). */
function distanciaM(a, b) {
	const R = 6371e3;
	const dLat = (b.lat - a.lat) * Math.PI / 180;
	const dLng = (b.lng - a.lng) * Math.PI / 180;
	const la1 = a.lat * Math.PI / 180;
	const la2 = b.lat * Math.PI / 180;
	const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
	return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}
function minutosEntre(inicio, fim) {
	if (!inicio) return null;
	const end = fim ? new Date(fim).getTime() : Date.now();
	return Math.max(0, Math.round((end - new Date(inicio).getTime()) / 6e4));
}
//#endregion
export { ROLE_LABELS as a, TIME_TIPOS as c, distanciaM as d, euro as f, PERIODICIDADES as i, VEHICLE_ESTADOS as l, minutosEntre as m, EXPENSE_ESTADOS as n, ROUTE_ESTADOS as o, hora as p, EXPENSE_TIPOS as r, STOP_ESTADOS as s, ALERTA_MOTIVOS as t, dataCurta as u };
