# Etapa 1: Build
FROM node:18-alpine AS builder

WORKDIR /app

# Instalar o pnpm
RUN npm install -g pnpm

# Copiar arquivos de dependências
COPY package.json pnpm-lock.yaml ./

# Instalar dependências
RUN pnpm install --frozen-lockfile

# Copiar o restante do código
COPY . .

# Build da aplicação (NestJS)
RUN pnpm run build

# Etapa 2: Produção
FROM node:18-alpine

WORKDIR /app

# Instalar o pnpm na imagem de produção
RUN npm install -g pnpm

# Copiar apenas as dependências de produção
COPY --from=builder /app/package.json /app/pnpm-lock.yaml ./
RUN pnpm install --production --frozen-lockfile

# Copiar os arquivos buildados
COPY --from=builder /app/dist ./dist

# Expor a porta
EXPOSE 3000

# Comando para rodar a aplicação
CMD ["node", "dist/src/main.js"]
