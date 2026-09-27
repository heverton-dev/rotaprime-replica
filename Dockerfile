# Multi-stage build para SPA Lovable/Vite
FROM node:20-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci --prefer-offline || npm install

COPY . .
# .env.production deve existir no diretÃ³rio antes do build:
# contÃ©m VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY
# gerado automaticamente por aidd-bridge (generate_env_production)
RUN npm run build

# EstÃ¡gio de ProduÃ§Ã£o com Nginx Alpine
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
