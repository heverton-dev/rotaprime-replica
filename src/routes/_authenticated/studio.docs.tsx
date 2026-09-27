import { createFileRoute } from "@tanstack/react-router";
import { Section, StatusBadge, Logo } from "@/shared";
import { ROTAS_APP, TABELAS, TOKENS, EVENTOS } from "@/lib/studio";
import { ROLE_LABELS, GEOFENCE_RAIO_M, SLA_PARADA_MIN } from "@/lib/domain";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/studio/docs")({
  head: () => ({
    meta: [
      { title: "Studio Doc — Prime Router" },
      { name: "description", content: "Documentação completa da plataforma e design system." },
    ],
  }),
  component: StudioDocs,
});

const secoes = [
  "Visão geral",
  "Papéis",
  "Páginas",
  "Dados",
  "Regras de negócio",
  "Offline",
  "Eventos",
  "Design system",
];

function StudioDocs() {
  return (
    <div className="grid gap-6 lg:grid-cols-[180px_1fr]">
      <nav className="hidden space-y-1 text-sm lg:block">
        {secoes.map((s) => (
          <a
            key={s}
            href={`#${s}`}
            className="block rounded px-2 py-1 text-muted-foreground hover:bg-muted"
          >
            {s}
          </a>
        ))}
      </nav>
      <div className="space-y-6">
        <Section id="Visão geral" titulo="Visão geral">
          <p>
            Plataforma híbrida de gestão de entregas em Portugal: área de gestão (web) e app do
            estafeta (telemóvel, instalável), com base de dados única, permissões por papel, mapas
            OpenStreetMap, geofencing e funcionamento sem rede.
          </p>
        </Section>
        <Section id="Papéis" titulo="Papéis">
          <ul className="grid gap-1 sm:grid-cols-2">
            {Object.entries(ROLE_LABELS).map(([k, v]) => (
              <li key={k}>
                <code>{k}</code> — {v}
              </li>
            ))}
          </ul>
          <p className="text-muted-foreground">
            Acessos criados só pela administração. Sem registo público nem login social. E-mail
            confirmado automaticamente.
          </p>
        </Section>
        <Section id="Páginas" titulo="Páginas">
          <table className="w-full text-left text-sm">
            <tbody>
              {ROTAS_APP.map((r) => (
                <tr key={r.caminho} className="border-b border-border">
                  <td className="py-1.5 font-mono">{r.caminho}</td>
                  <td>{r.area}</td>
                  <td className="text-muted-foreground">{r.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>
        <Section id="Dados" titulo="Dados">
          {TABELAS.map((t) => (
            <div key={t.nome} className="mb-3">
              <p className="font-mono font-semibold">{t.nome}</p>
              <p className="text-muted-foreground">
                {t.desc} {t.acesso}
              </p>
              <p className="font-mono text-xs">{t.colunas.map((c) => c.nome).join(", ")}</p>
            </div>
          ))}
        </Section>
        <Section id="Regras de negócio" titulo="Regras de negócio">
          <ul className="list-disc space-y-1 pl-5">
            <li>Pagamento por parada atendida (valor_por_parada × entregues).</li>
            <li>Geofencing: a parada só inicia dentro de {GEOFENCE_RAIO_M} m.</li>
            <li>SLA de permanência: {SLA_PARADA_MIN} min por parada.</li>
            <li>Otimização da ordem por vizinho mais próximo.</li>
            <li>Insucesso exige motivo (logística reversa).</li>
          </ul>
        </Section>
        <Section id="Offline" titulo="Offline">
          <p>
            Atualizações de paradas e ponto sem rede ficam numa fila no aparelho e são enviadas por
            ordem quando a ligação volta.
          </p>
        </Section>
        <Section id="Eventos" titulo="Eventos">
          <p>{EVENTOS.length} eventos catalogados — ver Studio Webhook.</p>
        </Section>
        <Section id="Design system" titulo="Design system">
          <p className="text-muted-foreground">
            Corporativo, minimalista, sem elementos lúdicos. Tipografia Inter. Alvos de toque ≥ 48
            px. Modo escuro automático.
          </p>
          <div className="flex flex-wrap items-center gap-6 rounded-md border border-border p-4 bg-card">
            <Logo size="lg" />
            <Logo size="md" />
            <Logo size="sm" />
            <Logo size="md" iconOnly />
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {TOKENS.map((t) => (
              <div
                key={t.nome}
                className="flex items-center gap-3 rounded-md border border-border p-2"
              >
                <span
                  className="h-10 w-10 shrink-0 rounded-md border border-border"
                  style={{ background: `var(${t.nome})` }}
                />
                <div className="text-xs">
                  <p className="font-mono font-semibold">{t.nome}</p>
                  <p className="text-muted-foreground">{t.uso}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <Button>Primário</Button>
            <Button variant="secondary">Secundário</Button>
            <Button variant="outline">Contorno</Button>
            <Button variant="destructive">Remover</Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatusBadge label="Pendente" />
            <StatusBadge label="Em curso" tone="warning" />
            <StatusBadge label="Entregue" tone="success" />
            <StatusBadge label="Insucesso" tone="destructive" />
            <StatusBadge label="Info" tone="info" />
          </div>
          <p className="numeric-data text-2xl font-bold">1 234,56 €</p>
        </Section>
      </div>
    </div>
  );
}
