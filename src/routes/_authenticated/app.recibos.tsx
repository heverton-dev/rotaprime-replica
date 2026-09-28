import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { MobileShell } from "@/components/MobileShell";
import { Card, CardContent } from "@/components/ui/card";
import { ReceiptText, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/app/recibos")({
  head: () => ({
    meta: [{ title: "Recibos — Redirecionando para Resumo" }],
  }),
  component: RecibosRedirecionamento,
});

function RecibosRedirecionamento() {
  const navigate = useNavigate();

  useEffect(() => {
    void navigate({
      to: "/app/resumo",
      search: { aba: "recibos" } as never,
      replace: true,
    });
  }, [navigate]);

  return (
    <MobileShell titulo="Recibos">
      <Card className="my-8 text-center">
        <CardContent className="py-10 space-y-4">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <ReceiptText className="size-6" />
          </div>
          <div>
            <p className="font-semibold text-base">A carregar os seus recibos...</p>
            <p className="text-xs text-muted-foreground mt-1">
              Os recibos agora encontram-se organizados no seu Resumo consolidado.
            </p>
          </div>
          <Button
            size="sm"
            onClick={() => void navigate({ to: "/app/resumo", search: { aba: "recibos" } as never })}
            className="mt-2"
          >
            Aceder ao Resumo <ArrowRight className="ml-1.5 size-4" />
          </Button>
        </CardContent>
      </Card>
    </MobileShell>
  );
}
