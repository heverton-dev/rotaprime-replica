export function renderErrorPage(): string {
  return `<!doctype html>
<html lang="pt-PT">
  <head>
    <meta charset="utf-8" />
    <title>Esta página não carregou — Prime Router</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { font: 14px/1.5 "Public Sans", system-ui, -apple-system, sans-serif; background: oklch(0.975 0.002 285); color: oklch(0.19 0.003 285); display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1.5rem; }
      .card { max-width: 28rem; width: 100%; text-align: center; padding: 2rem; background: oklch(1 0 0); border: 1px solid oklch(0.905 0.003 285); border-radius: 8px; box-shadow: 0 1px 2px oklch(0.19 0.003 285 / 0.06); }
      h1 { font-size: 1.5rem; margin: 0 0 0.5rem; font-weight: 700; color: oklch(0.19 0.003 285); }
      p { color: oklch(0.46 0.006 285); margin: 0 0 1.5rem; font-size: 0.875rem; }
      .actions { display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap; }
      a, button { padding: 0.5rem 1rem; border-radius: 6px; font: inherit; font-size: 0.875rem; font-weight: 500; cursor: pointer; text-decoration: none; border: 1px solid transparent; }
      .primary { background: oklch(0.555 0.215 27.5); color: oklch(0.99 0 0); }
      .secondary { background: oklch(1 0 0); color: oklch(0.19 0.003 285); border-color: oklch(0.905 0.003 285); }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>Esta página não carregou</h1>
      <p>Ocorreu uma falha no carregamento. Pode tentar recarregar ou voltar à página inicial.</p>
      <div class="actions">
        <button class="primary" onclick="location.reload()">Tentar novamente</button>
        <a class="secondary" href="/">Voltar ao início</a>
      </div>
    </div>
  </body>
</html>`;
}
