with open('docs/Apresentacao_Comercial_PrimeRouter.html', 'r', encoding='utf-8') as f:
    content = f.read()

import re
slides = re.findall(r'<section class="slide([^"]*)" data-slide="(\d+)">(.*?)</section>', content, re.DOTALL)

for cls, num, body in slides:
    num_i = int(num)
    if 5 <= num_i <= 21:
        # Extrair rota, titulo do card, impacto e imagem
        route = re.search(r'Rota:\s*([^\s<]+)', body)
        img = re.search(r'src="(./screenshots/[^"]+)"', body)
        tag = re.search(r'<div class="slide-tag">(.*?)</div>', body)
        title = re.search(r'<h2 class="slide-title">(.*?)</h2>', body, re.DOTALL)
        clean_title = re.sub(r'<[^>]+>', '', title.group(1)).strip() if title else ""
        print(f"Slide {num}: {tag.group(1) if tag else ''} | {clean_title} | {route.group(1) if route else ''} | {img.group(1) if img else ''}")
