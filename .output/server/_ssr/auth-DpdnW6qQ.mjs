import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-eCxTYpAP.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { m as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-DpdnW6qQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var GESTAO = [
	"god",
	"super_admin",
	"admin",
	"colaborador"
];
var AuthContext = (0, import_react.createContext)({
	session: null,
	user: null,
	roles: [],
	loading: true,
	isGestor: false,
	isGod: false,
	nome: ""
});
function AuthProvider({ children }) {
	const [session, setSession] = (0, import_react.useState)(null);
	const [roles, setRoles] = (0, import_react.useState)([]);
	const [nome, setNome] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
			setSession(next);
		});
		supabase.auth.getSession().then(({ data }) => {
			setSession(data.session);
			setLoading(false);
		});
		return () => sub.subscription.unsubscribe();
	}, []);
	const userId = session?.user?.id;
	(0, import_react.useEffect)(() => {
		if (!userId) {
			setRoles([]);
			setNome("");
			return;
		}
		let active = true;
		(async () => {
			const [{ data: r }, { data: p }] = await Promise.all([supabase.from("user_roles").select("role").eq("user_id", userId), supabase.from("profiles").select("nome").eq("id", userId).maybeSingle()]);
			if (!active) return;
			setRoles((r ?? []).map((x) => x.role));
			setNome(p?.nome ?? "");
		})();
		return () => {
			active = false;
		};
	}, [userId]);
	const value = (0, import_react.useMemo)(() => ({
		session,
		user: session?.user ?? null,
		roles,
		loading,
		isGestor: roles.some((r) => GESTAO.includes(r)),
		isGod: roles.includes("god"),
		nome
	}), [
		session,
		roles,
		loading,
		nome
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthContext.Provider, {
		value,
		children
	});
}
function useAuth() {
	return (0, import_react.useContext)(AuthContext);
}
//#endregion
export { useAuth as n, AuthProvider as t };
