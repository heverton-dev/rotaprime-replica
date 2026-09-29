# -*- coding: utf-8 -*-
import re
import json

with open('docs/Apresentacao_Comercial_PrimeRouter.html', 'r', encoding='utf-8') as f:
    raw_content = f.read()

# 1. Extrair os slides
slide_pattern = r'<section class="slide([^"]*)" data-slide="(\d+)">(.*?)</section>'
raw_slides = re.findall(slide_pattern, raw_content, re.DOTALL)

slides_data = []

for cls, num_str, body in raw_slides:
    num = int(num_str)
    
    tag_m = re.search(r'<div class="slide-tag">(.*?)</div>', body)
    title_m = re.search(r'<h2 class="slide-title">(.*?)</h2>', body, re.DOTALL)
    
    tag = tag_m.group(1).strip() if tag_m else ""
    raw_title = title_m.group(1).strip() if title_m else ""
    clean_title = re.sub(r'<[^>]+>', '', raw_title).strip()
    
    # Extrair corpo interno
    body_content_m = re.search(r'<div class="slide-body">(.*?)(?:</div>\s*<div class="slide-footer">|</div>\s*$)', body, re.DOTALL)
    body_content = body_content_m.group(1).strip() if body_content_m else ""
    
    # Ajustes nos slides 5 a 21 (transformar para split-layout)
    if 5 <= num <= 21:
        route_m = re.search(r'class="route-pill"[^>]*>([^<]+)</span>', body_content)
        route_text = route_m.group(1).strip() if route_m else ""
        
        feature_title_m = re.search(r'<h4[^>]*>([^<]+)</h4>', body_content)
        feature_title = feature_title_m.group(1).strip() if feature_title_m else "Funcionalidades Principais"
        
        ul_m = re.search(r'<ul[^>]*>(.*?)</ul>', body_content, re.DOTALL)
        ul_items = ul_m.group(1).strip() if ul_m else ""
        
        impact_tag_m = re.search(r'<div style="font-size: 10px; font-weight: 700; color: #D32729[^"]*">([^<]+)</div>', body_content)
        impact_tag = impact_tag_m.group(1).strip() if impact_tag_m else "Impacto Direto no Negócio"
        
        impact_desc_m = re.search(r'<div style="font-size: 12px; font-weight: 600; color: #1F2937[^"]*">([^<]+)</div>', body_content)
        impact_desc = impact_desc_m.group(1).strip() if impact_desc_m else ""
        
        img_m = re.search(r'<img\s+src="([^"]+)"\s+alt="([^"]*)"', body_content)
        img_src = img_m.group(1).strip() if img_m else ""
        img_alt = img_m.group(2).strip() if img_m else clean_title
        
        new_body = f"""
            <div class="split-layout">
              <div class="split-content">
                <div class="card">
                  <span class="route-pill">{route_text}</span>
                  <h4 class="card-feature-title">{feature_title}</h4>
                  <ul class="feature-list">
                    {ul_items}
                  </ul>
                </div>

                <div class="impact-card">
                  <div class="impact-tag">{impact_tag}</div>
                  <div class="impact-desc">{impact_desc}</div>
                </div>
              </div>

              <div class="split-media" onclick="openLightbox('{img_src}', '{img_alt}')" title="Toque para ampliar em tela cheia">
                <div class="media-zoom-badge">🔍 Toque para ampliar</div>
                <img class="screenshot-img" src="{img_src}" alt="{img_alt}" loading="lazy" />
              </div>
            </div>
        """
        body_content = new_body
    elif num == 1:
        new_body = """
            <div class="hero-wrapper">
              <div class="hero-brand">
                <img src="./favicon.svg" alt="PRIME ROUTER" class="hero-logo" />
                <span class="hero-badge">Logistics & DSP Dispatch Platform</span>
              </div>
              
              <h1 class="hero-lead">
                A plataforma unificada de gestão de entregas last-mile, despacho em tempo real e conciliação financeira de alta precisão desenvolvida sob medida para parceiros operacionais de transporte (CTT, DPD, Paack, Amazon).
              </h1>
              
              <div class="palette-box">
                <h3 class="palette-title">Paleta de Cores Oficial do Design System</h3>
                <div class="palette-grid">
                  <div class="palette-item" style="border-left-color: #D32729;">
                    <div class="color-name" style="color: #D32729;">Vermelho CTT</div>
                    <div class="color-hex">#D32729 | Ação & Marca</div>
                  </div>
                  <div class="palette-item" style="border-left-color: #4B5563;">
                    <div class="color-name" style="color: #F3F4F6;">Grafite Sede</div>
                    <div class="color-hex">#22252A | Estrutura</div>
                  </div>
                  <div class="palette-item" style="border-left-color: #10B981;">
                    <div class="color-name" style="color: #10B981;">Verde Esmeralda</div>
                    <div class="color-hex">Entregue / Concluído</div>
                  </div>
                  <div class="palette-item" style="border-left-color: #0284C7;">
                    <div class="color-name" style="color: #0284C7;">Azul Cobalto</div>
                    <div class="color-hex">Em Curso / Info</div>
                  </div>
                </div>
              </div>

              <div class="hero-tags-row">
                <div class="hero-tag-item red-tag">
                  <span>24 Slides Corporativos com Registros Reais Autenticados</span>
                </div>
                <div class="hero-tag-item green-tag">
                  <span>Blindagem Jurídica Completa: ACT (PT), CLT (BR), LGPD & GDPR</span>
                </div>
              </div>
            </div>
        """
        body_content = new_body
    elif num == 2:
        # slide 2 - Dores
        # preservar cartões
        pass
    elif num == 4:
        # slide 4 - Motores
        pass
    elif num == 22:
        # slide 22 - Blindagem
        pass
    elif num == 23:
        # slide 23 - Tabela comparativa
        body_content = re.sub(r'<div style="display: flex; align-items: center; height: 100%;">\s*<table class="data-table">', 
                              r'<div class="table-responsive-wrapper"><div class="table-responsive"><table class="data-table">', body_content)
        body_content = re.sub(r'</table>\s*</div>', r'</table></div></div>', body_content)
    elif num == 24:
        # slide 24 - Métricas e ROI
        pass
    
    slides_data.append({
        "num": num,
        "class": cls.strip(),
        "tag": tag,
        "title": clean_title,
        "raw_title": raw_title,
        "body": body_content
    })

# Gerar HTML final com CSS e JS Mobile-First
html_template = """<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">
  <meta name="theme-color" content="#16181B">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <meta name="description" content="PRIME ROUTER Enterprise — Apresentação Comercial Mobile-First & Pitch de Vendas">
  <title>PRIME ROUTER — Apresentação Comercial & Pitch de Vendas</title>
  
  <!-- Favicon Oficial da Aplicação -->
  <link rel="icon" type="image/svg+xml" href="./favicon.svg">
  <link rel="alternate icon" type="image/x-icon" href="./favicon.ico">
  <link rel="apple-touch-icon" href="./favicon-192x192.png">

  <!-- Tipografia Profissional -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
  
  <style>
    /* ==========================================================================
       DESIGN SYSTEM & TOKENS OFICIAIS — PRIME ROUTER (CTT)
       ========================================================================== */
    :root {
      --color-primary: #D32729; /* Vermelho CTT */
      --color-primary-dark: #A81B1D;
      --color-primary-light: #FFEDED;
      --color-graphite: #22252A; /* Grafite Sede */
      --color-graphite-dark: #16181B;
      --color-card-bg: #FFFFFF;
      --color-bg-light: #F8F9FA;
      --color-text-dark: #1A1D20;
      --color-text-muted: #6C757D;
      --color-border: #E5E7EB;
      --color-success: #10B981;
      --color-info: #0284C7;
      --color-warning: #F59E0B;
      --safe-bottom: env(safe-area-inset-bottom, 0px);
      --safe-top: env(safe-area-inset-top, 0px);
      --safe-left: env(safe-area-inset-left, 0px);
      --safe-right: env(safe-area-inset-right, 0px);
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-tap-highlight-color: transparent;
    }

    /* ==========================================================================
       LAYOUT BASE (MOBILE-FIRST)
       ========================================================================== */
    html, body {
      width: 100%;
      height: 100dvh;
      min-height: 100dvh;
      margin: 0;
      padding: 0;
      overflow: hidden !important;
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: var(--color-graphite-dark);
      color: var(--color-text-dark);
      display: flex;
      flex-direction: column;
      touch-action: pan-y;
      user-select: none;
      -webkit-user-select: none;
    }

    /* Barra de Progresso Superior */
    #progress-container {
      width: 100%;
      height: 4px;
      background: rgba(255, 255, 255, 0.1);
      position: fixed;
      top: 0;
      left: 0;
      z-index: 1000;
    }

    #progress-bar {
      height: 100%;
      background: linear-gradient(90deg, var(--color-primary), #FF5A5D);
      width: 4.16%;
      transition: width 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    }

    /* Viewport do Deck */
    .deck-viewport {
      flex: 1;
      min-height: 0;
      display: flex;
      align-items: stretch;
      justify-content: center;
      padding: 8px 8px 6px;
      position: relative;
      overflow: hidden !important;
    }

    /* Card do Slide */
    .slide {
      width: 100%;
      height: 100%;
      background: var(--color-bg-light);
      border-radius: 12px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.4);
      display: none;
      flex-direction: column;
      position: relative;
      overflow: hidden !important;
      border: 1px solid rgba(255,255,255,0.08);
      opacity: 0;
      transform: translateY(4px);
      transition: opacity 0.22s ease-out, transform 0.22s ease-out;
    }

    .slide.active {
      display: flex;
      opacity: 1;
      transform: translateY(0);
    }

    .slide.dark-theme {
      background: var(--color-graphite);
      color: #FFFFFF;
    }

    /* Header do Slide */
    .slide-header {
      padding: 10px 14px 6px;
      position: relative;
      flex-shrink: 0;
    }

    .slide-tag {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.8px;
      text-transform: uppercase;
      color: var(--color-primary);
      margin-bottom: 2px;
      display: inline-block;
    }

    .dark-theme .slide-tag {
      color: var(--color-warning);
    }

    .slide-title {
      font-size: clamp(15px, 4vw, 19px);
      font-weight: 800;
      color: var(--color-graphite);
      display: flex;
      align-items: center;
      gap: 8px;
      line-height: 1.25;
    }

    .dark-theme .slide-title {
      color: #FFFFFF;
    }

    .slide-title img {
      width: 20px;
      height: 20px;
      flex-shrink: 0;
    }

    .accent-bar {
      width: 32px;
      height: 3px;
      background: var(--color-primary);
      border-radius: 2px;
      margin-top: 4px;
    }

    /* Corpo do Slide com Rolagem Vertical Suave no Mobile */
    .slide-body {
      flex: 1;
      min-height: 0;
      padding: 8px 14px 10px;
      overflow-y: auto !important;
      -webkit-overflow-scrolling: touch;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      user-select: text;
      -webkit-user-select: text;
    }

    /* Scrollbar sutil e ergonômica */
    .slide-body::-webkit-scrollbar {
      width: 4px;
      height: 4px;
    }
    .slide-body::-webkit-scrollbar-thumb {
      background: rgba(0, 0, 0, 0.15);
      border-radius: 4px;
    }
    .dark-theme .slide-body::-webkit-scrollbar-thumb {
      background: rgba(255, 255, 255, 0.18);
    }

    /* Footer do Slide */
    .slide-footer {
      padding: 6px 14px;
      border-top: 1px solid var(--color-border);
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 10px;
      color: var(--color-text-muted);
      flex-shrink: 0;
      background: inherit;
    }

    .dark-theme .slide-footer {
      border-top-color: rgba(255,255,255,0.08);
      color: #8E95A0;
    }

    /* ==========================================================================
       COMPONENTES RESPONSIVOS — CARDS, GRIDS E TABELAS
       ========================================================================== */
    .card {
      background: var(--color-card-bg);
      border: 1px solid var(--color-border);
      border-radius: 8px;
      padding: 12px 14px;
      box-shadow: 0 2px 5px rgba(0,0,0,0.03);
      display: flex;
      flex-direction: column;
    }

    .dark-theme .card {
      background: #2D3138;
      border-color: #3C424C;
      color: #F0F2F5;
    }

    .card-title {
      font-size: 13.5px;
      font-weight: 700;
      color: var(--color-primary);
      margin-bottom: 6px;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .dark-theme .card-title {
      color: #FF5A5D;
    }

    .card-feature-title {
      font-size: 13px;
      font-weight: 700;
      color: var(--color-primary);
      margin-bottom: 8px;
    }

    .card-badge {
      font-size: 10px;
      background: var(--color-primary-light);
      color: var(--color-primary);
      padding: 2px 6px;
      border-radius: 4px;
      font-weight: 600;
      display: inline-block;
      margin-bottom: 6px;
      align-self: flex-start;
    }

    .card-text {
      font-size: 11.5px;
      line-height: 1.45;
      color: var(--color-text-muted);
    }

    .dark-theme .card-text {
      color: #D1D5DB;
    }

    .feature-list {
      font-size: 11.5px;
      color: #4B5563;
      padding-left: 18px;
      line-height: 1.45;
    }

    .dark-theme .feature-list {
      color: #D1D5DB;
    }

    .feature-list li {
      margin-bottom: 5px;
    }

    .route-pill {
      font-family: 'JetBrains Mono', monospace;
      font-size: 10px;
      font-weight: 700;
      color: var(--color-primary);
      background: var(--color-primary-light);
      padding: 2px 7px;
      border-radius: 4px;
      display: inline-block;
      align-self: flex-start;
      margin-bottom: 6px;
    }

    .impact-card {
      background: #FEF2F2;
      border: 1px solid #FECACA;
      border-left: 4px solid var(--color-primary);
      border-radius: 6px;
      padding: 10px 12px;
    }

    .dark-theme .impact-card {
      background: rgba(211, 39, 41, 0.12);
      border-color: rgba(211, 39, 41, 0.35);
      border-left-color: var(--color-primary);
    }

    .impact-tag {
      font-size: 9.5px;
      font-weight: 700;
      color: var(--color-primary);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .impact-desc {
      font-size: 11.5px;
      font-weight: 600;
      color: #1F2937;
      margin-top: 2px;
      line-height: 1.35;
    }

    .dark-theme .impact-desc {
      color: #F3F4F6;
    }

    /* Grids Padrão Mobile First (1 coluna) */
    .grid-3 {
      display: flex;
      flex-direction: column;
      gap: 10px;
      width: 100%;
    }

    .grid-2 {
      display: flex;
      flex-direction: column;
      gap: 10px;
      width: 100%;
    }

    .metrics-row {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
    }

    .metric-card {
      background: #2D3138;
      border: 1px solid #3C424C;
      border-top: 3px solid var(--color-primary);
      padding: 10px 8px;
      border-radius: 8px;
      text-align: center;
    }

    .metric-val {
      font-size: clamp(18px, 4.5vw, 24px);
      font-weight: 800;
      color: var(--color-primary);
      margin-bottom: 2px;
    }

    .metric-title {
      font-size: 11px;
      font-weight: 700;
      color: #FFFFFF;
      margin-bottom: 3px;
    }

    .metric-desc {
      font-size: 9.5px;
      color: #9CA3AF;
      line-height: 1.35;
    }

    /* Tabela Responsiva com Scroll Horizontal */
    .table-responsive-wrapper {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: auto 0;
    }

    .table-responsive {
      width: 100%;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
      border-radius: 8px;
      border: 1px solid var(--color-border);
      box-shadow: 0 2px 6px rgba(0,0,0,0.05);
    }

    .data-table {
      width: 100%;
      min-width: 620px;
      border-collapse: collapse;
      font-size: 11px;
      background: #FFFFFF;
    }

    .data-table th {
      background: var(--color-graphite);
      color: #FFFFFF;
      padding: 9px 12px;
      text-align: left;
      font-weight: 600;
      white-space: nowrap;
    }

    .data-table td {
      padding: 8px 12px;
      border-bottom: 1px solid var(--color-border);
      vertical-align: middle;
    }

    .data-table tr:last-child td {
      border-bottom: none;
    }

    .data-table tr:nth-child(even) {
      background: #F9FAFB;
    }

    /* ==========================================================================
       SPLIT LAYOUT (SLIDES 5 A 21 COM SCREENSHOTS)
       ========================================================================== */
    .split-layout {
      display: flex;
      flex-direction: column;
      gap: 12px;
      width: 100%;
      margin: auto 0;
    }

    .split-content {
      display: flex;
      flex-direction: column;
      gap: 8px;
      width: 100%;
    }

    .split-media {
      position: relative;
      width: 100%;
      background: #181A1E;
      border-radius: 8px;
      padding: 6px;
      border: 1px solid #374151;
      box-shadow: 0 6px 18px rgba(0,0,0,0.25);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      transition: transform 0.2s, border-color 0.2s;
    }

    .split-media:active {
      transform: scale(0.99);
      border-color: var(--color-primary);
    }

    .screenshot-img {
      width: 100%;
      height: auto;
      max-height: 250px;
      object-fit: contain;
      border-radius: 4px;
      display: block;
    }

    .media-zoom-badge {
      position: absolute;
      bottom: 8px;
      right: 8px;
      background: rgba(22, 24, 27, 0.85);
      backdrop-filter: blur(4px);
      color: #FFFFFF;
      font-size: 9.5px;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 4px;
      border: 1px solid rgba(255,255,255,0.25);
      pointer-events: none;
      box-shadow: 0 2px 6px rgba(0,0,0,0.4);
    }

    /* ==========================================================================
       HERO SLIDE (SLIDE 1)
       ========================================================================== */
    .hero-wrapper {
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 12px;
      margin: auto 0;
      width: 100%;
    }

    .hero-brand {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .hero-logo {
      width: 32px;
      height: 32px;
    }

    .hero-badge {
      font-size: 11px;
      font-weight: 700;
      color: var(--color-primary);
      letter-spacing: 1.2px;
      text-transform: uppercase;
    }

    .hero-lead {
      font-size: clamp(14px, 3.8vw, 17px);
      font-weight: 500;
      color: #D1D5DB;
      line-height: 1.45;
    }

    .palette-box {
      background: #2D3138;
      border: 1px solid #3C424C;
      border-radius: 8px;
      padding: 12px 14px;
    }

    .palette-title {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #F59E0B;
      margin-bottom: 8px;
      font-weight: 700;
    }

    .palette-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
    }

    .palette-item {
      background: #1F2227;
      padding: 8px 10px;
      border-radius: 6px;
      border-left: 3px solid;
    }

    .color-name {
      font-weight: 700;
      font-size: 11px;
      margin-bottom: 1px;
    }

    .color-hex {
      color: #9CA3AF;
      font-size: 9.5px;
    }

    .hero-tags-row {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .hero-tag-item {
      padding: 8px 12px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 600;
      color: #FFFFFF;
    }

    .hero-tag-item.red-tag {
      background: rgba(211, 39, 41, 0.15);
      border: 1px solid var(--color-primary);
    }

    .hero-tag-item.green-tag {
      background: rgba(16, 185, 129, 0.15);
      border: 1px solid var(--color-success);
    }

    /* ==========================================================================
       BARRA DE NAVEGAÇÃO INFERIOR (THUMB ZONE)
       ========================================================================== */
    .nav-bar {
      height: 52px;
      background: var(--color-graphite);
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 10px calc(var(--safe-bottom) + 0px);
      color: #FFFFFF;
      flex-shrink: 0;
      z-index: 100;
    }

    .nav-controls {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .brand-mini {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-right: 4px;
    }

    .brand-mini img {
      width: 18px;
      height: 18px;
    }

    .brand-name {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.5px;
      display: none;
    }

    .btn-nav {
      background: #2D3138;
      border: 1px solid rgba(255,255,255,0.15);
      color: #FFFFFF;
      padding: 6px 10px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 4px;
      min-height: 38px;
      min-width: 38px;
      justify-content: center;
      transition: all 0.15s ease;
      touch-action: manipulation;
    }

    .btn-nav:active {
      transform: scale(0.95);
      background: var(--color-primary);
      border-color: var(--color-primary);
    }

    .btn-primary-action {
      background: var(--color-primary);
      border-color: var(--color-primary);
    }

    .slide-counter-btn {
      background: rgba(255,255,255,0.06);
      border: 1px solid rgba(255,255,255,0.12);
      color: #E5E7EB;
      padding: 5px 9px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 5px;
      min-height: 36px;
    }

    .slide-counter-btn:active {
      background: rgba(255,255,255,0.12);
    }

    .keyboard-hint {
      display: none;
      font-size: 10px;
      color: #8E95A0;
      gap: 8px;
    }

    .kbd {
      background: #2D3138;
      padding: 1px 5px;
      border-radius: 3px;
      border: 1px solid rgba(255,255,255,0.2);
      font-family: monospace;
      color: #FFFFFF;
    }

    /* ==========================================================================
       MODAL DE SUMÁRIO / ÍNDICE DOS SLIDES (BOTTOM SHEET)
       ========================================================================== */
    .drawer-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.75);
      backdrop-filter: blur(4px);
      z-index: 2000;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.25s ease;
    }

    .drawer-overlay.open {
      opacity: 1;
      pointer-events: auto;
    }

    .drawer-panel {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      max-height: 82dvh;
      background: #1F2227;
      border-top: 1px solid rgba(255,255,255,0.15);
      border-radius: 16px 16px 0 0;
      z-index: 2001;
      transform: translateY(100%);
      transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1);
      display: flex;
      flex-direction: column;
      box-shadow: 0 -10px 40px rgba(0,0,0,0.6);
      padding-bottom: max(10px, var(--safe-bottom));
    }

    .drawer-overlay.open .drawer-panel {
      transform: translateY(0);
    }

    .drawer-header {
      padding: 12px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid rgba(255,255,255,0.08);
    }

    .drawer-handle {
      width: 40px;
      height: 4px;
      background: rgba(255,255,255,0.3);
      border-radius: 2px;
      margin: 0 auto 8px;
    }

    .drawer-title {
      font-size: 14px;
      font-weight: 800;
      color: #FFFFFF;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .btn-close-drawer {
      background: #2D3138;
      border: 1px solid rgba(255,255,255,0.15);
      color: #FFFFFF;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
    }

    .drawer-list {
      padding: 10px 14px;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .drawer-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 12px;
      border-radius: 8px;
      background: #282C34;
      border: 1px solid rgba(255,255,255,0.06);
      color: #FFFFFF;
      cursor: pointer;
      transition: background 0.15s;
    }

    .drawer-item:active {
      background: #323842;
    }

    .drawer-item.active {
      border-color: var(--color-primary);
      background: rgba(211, 39, 41, 0.18);
    }

    .drawer-item-num {
      width: 24px;
      height: 24px;
      border-radius: 6px;
      background: rgba(255,255,255,0.08);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 800;
      color: var(--color-primary);
      flex-shrink: 0;
    }

    .drawer-item.active .drawer-item-num {
      background: var(--color-primary);
      color: #FFFFFF;
    }

    .drawer-item-info {
      flex: 1;
      min-width: 0;
    }

    .drawer-item-tag {
      font-size: 9px;
      color: #9CA3AF;
      text-transform: uppercase;
      letter-spacing: 0.6px;
      margin-bottom: 1px;
    }

    .drawer-item-title {
      font-size: 12px;
      font-weight: 700;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      color: #F3F4F6;
    }

    /* ==========================================================================
       MODAL LIGHTBOX (ZOOM SCREENSHOTS)
       ========================================================================== */
    .lightbox-modal {
      position: fixed;
      inset: 0;
      background: rgba(10, 11, 14, 0.94);
      backdrop-filter: blur(8px);
      z-index: 3000;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.22s ease;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 14px;
    }

    .lightbox-modal.open {
      opacity: 1;
      pointer-events: auto;
    }

    .lightbox-header {
      width: 100%;
      max-width: 1200px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 0 12px;
      color: #FFFFFF;
    }

    .lightbox-caption {
      font-size: 13px;
      font-weight: 700;
      color: #F3F4F6;
    }

    .btn-close-lightbox {
      background: #22252A;
      border: 1px solid rgba(255,255,255,0.2);
      color: #FFFFFF;
      padding: 6px 14px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }

    .lightbox-content {
      flex: 1;
      width: 100%;
      max-width: 1200px;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }

    .lightbox-img {
      max-width: 100%;
      max-height: calc(100vh - 100px);
      object-fit: contain;
      border-radius: 8px;
      box-shadow: 0 12px 40px rgba(0,0,0,0.8);
      border: 1px solid rgba(255,255,255,0.12);
    }

    /* ==========================================================================
       MEDIA QUERIES: MODO PAISAGEM MOBILE (LANDSCAPE COMPACT)
       ========================================================================== */
    @media (orientation: landscape) and (max-height: 520px) {
      .deck-viewport {
        padding: 4px 6px 3px;
      }

      .slide {
        border-radius: 8px;
      }

      .slide-header {
        padding: 5px 12px 3px;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .slide-tag {
        margin-bottom: 0;
        font-size: 9px;
      }

      .slide-title {
        font-size: 13.5px;
      }

      .slide-title img {
        width: 16px;
        height: 16px;
      }

      .accent-bar {
        display: none;
      }

      .slide-body {
        padding: 4px 12px 6px;
      }

      .slide-footer {
        padding: 4px 12px;
        font-size: 9px;
      }

      .split-layout {
        display: grid;
        grid-template-columns: 1.05fr 1fr;
        gap: 10px;
        height: 100%;
        align-items: center;
      }

      .split-content {
        gap: 6px;
      }

      .split-media {
        max-height: calc(100vh - 110px);
        padding: 4px;
      }

      .screenshot-img {
        max-height: calc(100vh - 125px);
      }

      .grid-3 {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
      }

      .grid-2 {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 8px;
      }

      .metrics-row {
        grid-template-columns: repeat(4, 1fr);
        gap: 8px;
      }

      .nav-bar {
        height: 42px;
        padding: 0 8px;
      }

      .btn-nav {
        min-height: 32px;
        padding: 4px 8px;
        font-size: 10.5px;
      }

      .brand-name {
        display: inline;
      }

      .hero-wrapper {
        gap: 8px;
      }

      .hero-lead {
        font-size: 13px;
      }

      .palette-grid {
        grid-template-columns: repeat(4, 1fr);
        gap: 6px;
      }

      .hero-tags-row {
        flex-direction: row;
      }
    }

    /* ==========================================================================
       MEDIA QUERIES: TABLET E DESKTOP (WIDESCREEN EXPANDIDO)
       ========================================================================== */
    @media (min-width: 768px) {
      .deck-viewport {
        padding: 12px 18px;
      }

      .brand-name {
        display: inline;
      }

      .slide-header {
        padding: 12px 24px 6px;
      }

      .slide-title {
        font-size: 20px;
      }

      .slide-body {
        padding: 8px 24px 14px;
      }

      .slide-footer {
        padding: 8px 24px;
        font-size: 11px;
      }

      .palette-grid {
        grid-template-columns: repeat(4, 1fr);
        gap: 12px;
      }

      .hero-tags-row {
        flex-direction: row;
      }

      .metrics-row {
        grid-template-columns: repeat(4, 1fr);
        gap: 12px;
      }

      .grid-2 {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 16px;
        height: 100%;
      }
    }

    @media (min-width: 1024px) {
      .deck-viewport {
        padding: 14px 28px;
      }

      .slide {
        max-width: 1380px;
        max-height: calc(100vh - 76px);
        margin: auto;
      }

      .split-layout {
        display: grid;
        grid-template-columns: minmax(360px, 440px) 1fr;
        gap: 22px;
        height: 100%;
        align-items: center;
      }

      .split-media {
        max-height: calc(100vh - 190px);
      }

      .screenshot-img {
        max-height: calc(100vh - 205px);
      }

      .grid-3 {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 14px;
        height: 100%;
      }

      .keyboard-hint {
        display: flex;
      }

      .drawer-panel {
        max-width: 600px;
        left: 50%;
        transform: translate(-50%, 100%);
        border-radius: 16px;
        bottom: 20px;
      }

      .drawer-overlay.open .drawer-panel {
        transform: translate(-50%, 0);
      }
    }
  </style>
</head>
<body>

  <!-- Barra de Progresso Superior -->
  <div id="progress-container">
    <div id="progress-bar"></div>
  </div>

  <!-- Viewport Principal de Apresentação -->
  <main class="deck-viewport" id="deck-viewport">
"""

# Renderizar cada slide
for s in slides_data:
    active_cls = " active" if s["num"] == 1 else ""
    dark_cls = " " + s["class"] if s["class"] else ""
    
    html_template += f"""
    <!-- SLIDE {s["num"]} -->
    <section class="slide{dark_cls}{active_cls}" data-slide="{s["num"]}">
      <div class="slide-header">
        <div class="slide-tag">{s["tag"]}</div>
        <h2 class="slide-title">
          <img src="./favicon.svg" alt="PRIME ROUTER" />
          {s["title"]}
        </h2>
        <div class="accent-bar"></div>
      </div>
      <div class="slide-body">
        {s["body"]}
      </div>
      <div class="slide-footer">
        <span>PRIME ROUTER Enterprise — Apresentação Técnica & Comercial</span>
        <span>Slide {s["num"]} de {len(slides_data)}</span>
      </div>
    </section>
"""

# Fechar main e adicionar componentes móveis
html_template += f"""
  </main>

  <!-- Barra de Controles Inferior (Thumb-Zone Friendly) -->
  <footer class="nav-bar">
    <div class="nav-controls">
      <div class="brand-mini">
        <img src="./favicon.svg" alt="PRIME ROUTER" />
        <span class="brand-name">PRIME ROUTER</span>
      </div>
      <button class="btn-nav" id="btn-prev" onclick="prevSlide()" aria-label="Slide Anterior">
        ◀ Ant
      </button>
      <button class="btn-nav btn-primary-action" id="btn-next" onclick="nextSlide()" aria-label="Próximo Slide">
        Próx ▶
      </button>
    </div>

    <!-- Botão Central Interativo que Abre o Sumário -->
    <button class="slide-counter-btn" onclick="toggleDrawer()" title="Clique para abrir índice de slides">
      📑 Slide <span id="current-slide-num">1</span> de {len(slides_data)}
    </button>

    <div class="nav-controls">
      <button class="btn-nav" onclick="toggleFullScreen()" title="Modo Ecrã Completo" aria-label="Tela Cheia">
        ⛶
      </button>
      <div class="keyboard-hint">
        <span><span class="kbd">←</span> <span class="kbd">→</span> Navegar</span>
        <span><span class="kbd">F</span> Ecrã</span>
      </div>
    </div>
  </footer>

  <!-- Drawer / Bottom Sheet de Sumário dos 24 Slides -->
  <div class="drawer-overlay" id="drawer-overlay" onclick="closeDrawer(event)">
    <div class="drawer-panel" onclick="event.stopPropagation()">
      <div class="drawer-handle"></div>
      <div class="drawer-header">
        <div class="drawer-title">
          <img src="./favicon.svg" alt="PRIME ROUTER" style="width: 18px; height: 18px;" />
          Índice da Apresentação (24 Slides)
        </div>
        <button class="btn-close-drawer" onclick="closeDrawer()" aria-label="Fechar">✕</button>
      </div>
      <div class="drawer-list" id="drawer-list">
"""

# Adicionar itens do drawer
for s in slides_data:
    active_item = " active" if s["num"] == 1 else ""
    html_template += f"""
        <div class="drawer-item{active_item}" data-slide-target="{s["num"]}" onclick="goToSlide({s["num"]})">
          <div class="drawer-item-num">{s["num"]}</div>
          <div class="drawer-item-info">
            <div class="drawer-item-tag">{s["tag"]}</div>
            <div class="drawer-item-title">{s["title"]}</div>
          </div>
        </div>
"""

html_template += """
      </div>
    </div>
  </div>

  <!-- Modal Lightbox para Zoom em Alta Resolução -->
  <div class="lightbox-modal" id="lightbox-modal" onclick="closeLightbox(event)">
    <div class="lightbox-header">
      <div class="lightbox-caption" id="lightbox-caption">Captura de Tela do Sistema</div>
      <button class="btn-close-lightbox" onclick="closeLightbox()">✕ Fechar</button>
    </div>
    <div class="lightbox-content">
      <img class="lightbox-img" id="lightbox-img" src="" alt="Captura ampliada" onclick="event.stopPropagation()" />
    </div>
  </div>

  <!-- JavaScript Unificado e Autônomo -->
  <script>
    let currentSlide = 1;
    const totalSlides = 24;
    const progressBar = document.getElementById('progress-bar');
    const currentNumSpan = document.getElementById('current-slide-num');
    const drawerOverlay = document.getElementById('drawer-overlay');
    const lightboxModal = document.getElementById('lightbox-modal');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');

    // Exibir Slide
    function showSlide(n) {
      if (n < 1) n = 1;
      if (n > totalSlides) n = totalSlides;
      currentSlide = n;

      document.querySelectorAll('.slide').forEach((s) => {
        s.classList.remove('active');
      });

      const activeSlide = document.querySelector(`.slide[data-slide="${currentSlide}"]`);
      if (activeSlide) {
        activeSlide.classList.add('active');
        // Reset scroll position to top
        const bodyEl = activeSlide.querySelector('.slide-body');
        if (bodyEl) bodyEl.scrollTop = 0;
      }

      const pct = (currentSlide / totalSlides) * 100;
      progressBar.style.width = pct + '%';
      currentNumSpan.textContent = currentSlide;

      document.getElementById('btn-prev').style.opacity = currentSlide === 1 ? '0.4' : '1';
      document.getElementById('btn-next').style.opacity = currentSlide === totalSlides ? '0.4' : '1';

      // Atualizar item ativo no Drawer
      document.querySelectorAll('.drawer-item').forEach((item) => {
        const target = parseInt(item.getAttribute('data-slide-target'), 10);
        if (target === currentSlide) {
          item.classList.add('active');
          item.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        } else {
          item.classList.remove('active');
        }
      });
    }

    function nextSlide() {
      if (currentSlide < totalSlides) {
        showSlide(currentSlide + 1);
      }
    }

    function prevSlide() {
      if (currentSlide > 1) {
        showSlide(currentSlide - 1);
      }
    }

    function goToSlide(n) {
      showSlide(n);
      closeDrawer();
    }

    // Gestão do Drawer de Sumário
    function toggleDrawer() {
      drawerOverlay.classList.toggle('open');
    }

    function closeDrawer(e) {
      if (e && e.target !== drawerOverlay && !e.target.classList.contains('btn-close-drawer')) return;
      drawerOverlay.classList.remove('open');
    }

    // Gestão do Lightbox de Zoom
    function openLightbox(src, caption) {
      if (!src) return;
      lightboxImg.src = src;
      lightboxCaption.textContent = caption || 'Captura de Tela do Sistema';
      lightboxModal.classList.add('open');
    }

    function closeLightbox(e) {
      if (e && e.target === lightboxImg) return;
      lightboxModal.classList.remove('open');
      setTimeout(() => {
        lightboxImg.src = '';
      }, 250);
    }

    // Tela Cheia Nativa
    function toggleFullScreen() {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        if (document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
      }
    }

    // Suporte Completo a Gestos Touch (Swipe)
    let touchStartX = 0;
    let touchStartY = 0;
    let touchEndX = 0;
    let touchEndY = 0;

    const deckViewport = document.getElementById('deck-viewport');

    deckViewport.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
      touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    deckViewport.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      touchEndY = e.changedTouches[0].screenY;
      handleSwipeGesture();
    }, { passive: true });

    function handleSwipeGesture() {
      const deltaX = touchEndX - touchStartX;
      const deltaY = touchEndY - touchStartY;
      const minSwipeDistance = 45; // Pixels mínimos para considerar gesto intencional

      // Garante que o movimento foi predominantemente horizontal
      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > minSwipeDistance) {
        if (deltaX < 0) {
          // Deslizou para esquerda -> Próximo slide
          nextSlide();
        } else {
          // Deslizou para direita -> Slide anterior
          prevSlide();
        }
      }
    }

    // Atalhos de Teclado
    document.addEventListener('keydown', (e) => {
      // Ignorar teclas se o drawer ou lightbox estiverem abertos
      if (drawerOverlay.classList.contains('open')) {
        if (e.key === 'Escape') closeDrawer();
        return;
      }
      if (lightboxModal.classList.contains('open')) {
        if (e.key === 'Escape') closeLightbox();
        return;
      }

      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
        e.preventDefault();
        nextSlide();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        prevSlide();
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullScreen();
      } else if (e.key === 'Home') {
        showSlide(1);
      } else if (e.key === 'End') {
        showSlide(totalSlides);
      } else if (e.key === 'm' || e.key === 'M') {
        toggleDrawer();
      }
    });

    // Inicialização
    showSlide(1);
  </script>
</body>
</html>
"""

with open('docs/Apresentacao_Comercial_PrimeRouter.html', 'w', encoding='utf-8') as f:
    f.write(html_template)

print("Apresentação comercial Mobile-First regravada com sucesso!")
