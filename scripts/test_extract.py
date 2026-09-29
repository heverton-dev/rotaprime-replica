# -*- coding: utf-8 -*-
with open('docs/Apresentacao_Comercial_PrimeRouter.html', 'r', encoding='utf-8') as f:
    content = f.read()

import re

# Extrair cada seção de slide
pattern = r'<section class="slide([^"]*)" data-slide="(\d+)">(.*?)</section>'
slides = re.findall(pattern, content, re.DOTALL)
print(f"Total slides extraídos: {len(slides)}")

# Inspecionar detalhes de cada slide
for cls, num, body in slides:
    print(f"Slide {num}: class='{cls.strip()}', length={len(body)}")
