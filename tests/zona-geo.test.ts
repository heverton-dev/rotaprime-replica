import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  centroGeometria,
  comporFreguesias,
  conflitosZona,
  cpsSobrepoem,
  freguesiasOcupadas,
  lerGeometria,
  obterCodigosPostaisDeFreguesias,
  sincronizarCodigosPostais,
  type Freguesia,
} from "../src/lib/geo/zonaGeo.ts";

const catalogo = (
  JSON.parse(readFileSync("src/lib/geo/freguesias-lisboa.json", "utf8")) as {
    freguesias: Freguesia[];
  }
).freguesias;
const id = (nome: string) => {
  const f = catalogo.find((x) => x.nome === nome);
  assert.ok(f, `freguesia ${nome} existe no catálogo`);
  return f.id;
};

describe("catálogo de freguesias de Lisboa", () => {
  it("tem as 24 freguesias com anéis válidos", () => {
    assert.equal(catalogo.length, 24);
    for (const f of catalogo) assert.ok(f.anel.length > 2, f.nome);
  });

  it("está recortado pela margem do Tejo (não entra na água)", () => {
    const minLat = (nome: string) =>
      Math.min(...catalogo.find((f) => f.nome === nome)!.anel.map((p) => p[0]));
    // A CAOP em bruto leva Belém até 38.680 (meio do rio); a margem fica a ~38.692.
    assert.ok(minLat("Belém") > 38.69);
    assert.ok(minLat("Santa Maria Maior") > 38.703);
  });
});

describe("comporFreguesias", () => {
  it("une freguesias contíguas num só contorno", () => {
    const r = comporFreguesias([id("Alvalade"), id("Areeiro")], catalogo);
    assert.equal(r.length, 1);
  });

  it("mantém contornos separados para freguesias não contíguas", () => {
    const r = comporFreguesias([id("Ajuda"), id("Parque das Nações")], catalogo);
    assert.equal(r.length, 2);
  });

  it("devolve vazio sem freguesias ou com ids desconhecidos", () => {
    assert.deepEqual(comporFreguesias([], catalogo), []);
    assert.deepEqual(comporFreguesias(["999999"], catalogo), []);
  });

  it("devolve vértices em [lat, lng] dentro de Lisboa", () => {
    const [p] = comporFreguesias([id("Belém")], catalogo);
    const [lat, lng] = p![0]![0]!;
    assert.ok(lat > 38.6 && lat < 38.9);
    assert.ok(lng > -9.3 && lng < -9.0);
  });
});

describe("lerGeometria", () => {
  it("lê o formato antigo (lista de vértices)", () => {
    const g = lerGeometria([
      [38.7, -9.1],
      [38.71, -9.1],
      [38.71, -9.11],
    ]);
    assert.equal(g.poligonos.length, 1);
    assert.deepEqual(g.freguesias, []);
  });

  it("ignora polígonos degenerados e lixo", () => {
    assert.deepEqual(lerGeometria([[38.7, -9.1]]).poligonos, []);
    assert.deepEqual(lerGeometria(null), { freguesias: [], poligonos: [] });
    assert.deepEqual(lerGeometria({ freguesias: [1, "a"], poligonos: "x" }), {
      freguesias: ["a"],
      poligonos: [],
    });
  });

  it("faz ida e volta com o formato por freguesias", () => {
    const poligonos = comporFreguesias([id("Estrela")], catalogo);
    const g = lerGeometria(JSON.parse(JSON.stringify({ freguesias: [id("Estrela")], poligonos })));
    assert.deepEqual(g, { freguesias: [id("Estrela")], poligonos });
  });
});

describe("freguesiasOcupadas", () => {
  it("mapeia freguesias de outras zonas e exclui a zona em edição", () => {
    const zonas = [
      { id: "a", nome: "Zona A", poligono: { freguesias: ["1", "2"], poligonos: [] } },
      { id: "b", nome: "Zona B", poligono: { freguesias: ["3"], poligonos: [] } },
    ];
    const m = freguesiasOcupadas(zonas, "a");
    assert.deepEqual([...m], [["3", "Zona B"]]);
  });
});

describe("centroGeometria", () => {
  it("é nulo sem polígonos e fica dentro da freguesia com um polígono", () => {
    assert.equal(centroGeometria([]), null);
    const c = centroGeometria(comporFreguesias([id("Benfica")], catalogo));
    assert.ok(c && c[0] > 38.7 && c[0] < 38.8);
  });
});

describe("regra de exclusividade (conflitosZona)", () => {
  const belem = id("Belém");
  const ajuda = id("Ajuda");
  const existente = {
    id: "z1",
    nome: "Ocidental",
    poligono: { freguesias: [belem], poligonos: comporFreguesias([belem], catalogo) },
    codigos_postais: ["1400"],
  };
  const nova = (freguesias: string[], cps: string[] = []) => ({
    freguesias,
    poligonos: comporFreguesias(freguesias, catalogo),
    codigos_postais: cps,
  });

  it("bloqueia freguesia já atribuída", () => {
    const c = conflitosZona(nova([belem, ajuda]), [existente], catalogo);
    assert.equal(c.length, 1);
    assert.match(c[0]!, /Belém já pertence a Ocidental/);
  });

  it("bloqueia código postal repetido ou sobreposto por prefixo", () => {
    assert.equal(conflitosZona(nova([ajuda], ["1400-123"]), [existente], catalogo).length, 1);
    assert.ok(cpsSobrepoem("1800", "1800-"));
    assert.ok(!cpsSobrepoem("1800", "1850"));
  });

  it("aceita freguesia vizinha (fronteira partilhada não é sobreposição)", () => {
    assert.deepEqual(conflitosZona(nova([ajuda], ["1300"]), [existente], catalogo), []);
  });

  it("não conta a própria zona em edição", () => {
    assert.deepEqual(conflitosZona({ ...nova([belem], ["1400"]), id: "z1" }, [existente]), []);
  });

  it("bloqueia sobreposição de área com zona antiga desenhada à mão", () => {
    const [anel] = comporFreguesias([belem], catalogo)[0]!;
    const antiga = { id: "z2", nome: "Antiga", poligono: anel, codigos_postais: [] };
    assert.equal(conflitosZona(nova([belem]), [antiga], catalogo).length, 1);
    assert.deepEqual(conflitosZona(nova([id("Olivais")]), [antiga], catalogo), []);
  });
});

describe("auto-preenchimento de códigos postais por área do mapa", () => {
  it("obtém códigos postais da freguesia pelo catálogo ou mapeamento canónico", () => {
    const cpsOlivais = obterCodigosPostaisDeFreguesias([id("Olivais")], catalogo);
    assert.deepEqual(cpsOlivais, ["1800"]);

    const cpsParqueNacoes = obterCodigosPostaisDeFreguesias([id("Parque das Nações")], catalogo);
    assert.deepEqual(cpsParqueNacoes, ["1990"]);
  });

  it("insere automaticamente os códigos postais ao marcar área no mapa", () => {
    const resultado = sincronizarCodigosPostais("", [], [id("Olivais")], catalogo);
    assert.equal(resultado, "1800");

    const resultadoMulti = sincronizarCodigosPostais(
      resultado,
      [id("Olivais")],
      [id("Olivais"), id("Parque das Nações")],
      catalogo,
    );
    assert.equal(resultadoMulti, "1800, 1990");
  });

  it("remove o código postal ao desmarcar a área do mapa", () => {
    const atual = "1800, 1990";
    const resultado = sincronizarCodigosPostais(
      atual,
      [id("Olivais"), id("Parque das Nações")],
      [id("Parque das Nações")],
      catalogo,
    );
    assert.equal(resultado, "1990");
  });

  it("preserva códigos postais inseridos manualmente ao adicionar nova área", () => {
    const manual = "1800-123";
    const resultado = sincronizarCodigosPostais(manual, [], [id("Parque das Nações")], catalogo);
    assert.equal(resultado, "1800-123, 1990");
  });

  it("limpa códigos das áreas ao desselecionar tudo", () => {
    const atual = "1800, 1990";
    const resultado = sincronizarCodigosPostais(
      atual,
      [id("Olivais"), id("Parque das Nações")],
      [],
      catalogo,
    );
    assert.equal(resultado, "");
  });
});
