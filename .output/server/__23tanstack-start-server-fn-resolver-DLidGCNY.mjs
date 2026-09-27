//#region node_modules/.nitro/vite/services/ssr/assets/__23tanstack-start-server-fn-resolver-DLidGCNY.js
var manifest = { "4b28f043dc4a96c604ec0ddfd340fcbbd49461fde994021c641a9e77e78a785d": {
	functionName: "registarOcorrencia_createServerFn_handler",
	importer: () => import("./_ssr/ocorrencias.functions-B3erJ5d0.mjs")
} };
async function getServerFnById(id, access) {
	const serverFnInfo = manifest[id];
	if (!serverFnInfo) throw new Error("Server function info not found for " + id);
	const fnModule = serverFnInfo.module ?? await serverFnInfo.importer();
	if (!fnModule) throw new Error("Server function module not resolved for " + id);
	const action = fnModule[serverFnInfo.functionName];
	if (!action) throw new Error("Server function module export not resolved for serverFn ID: " + id);
	return action;
}
//#endregion
export { getServerFnById as t };
