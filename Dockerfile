# Etapa 1: Build
FROM node:23-slim AS builder

WORKDIR /app

# Instalar o pnpm
RUN npm install -g pnpm

# Instalar OpenSSL e pacotes necessários para o Prisma
RUN apt-get update && apt-get install -y \
  openssl \
  libssl-dev \
  && rm -rf /var/lib/apt/lists/*

# Copiar apenas os arquivos de dependências primeiro
COPY package.json pnpm-lock.yaml ./
COPY prisma ./prisma
COPY public ./public

# Instalar dependências, incluindo devDependencies
RUN pnpm install --frozen-lockfile --dev

# Gerar o Prisma Client
RUN npx prisma generate

# Copiar o restante do código
COPY . .

# Build da aplicação (NestJS)
RUN pnpm run build

# Etapa 2: Produção
FROM node:23-slim

WORKDIR /app

# Instalar o pnpm na imagem de produção
RUN npm install -g pnpm

# Instalar OpenSSL e pacotes necessários para o Prisma na imagem de produção
RUN apt-get update && apt-get install -y \
  openssl \
  libssl-dev \
  && rm -rf /var/lib/apt/lists/*

# Copiar apenas as dependências de produção
COPY --from=builder /app/package.json /app/pnpm-lock.yaml ./
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/public ./public

# Instalar dependências de produção
RUN pnpm install --production --frozen-lockfile

# Copiar os arquivos buildados
COPY --from=builder /app/dist ./dist

# Expor a porta
EXPOSE 3000

# Comando para rodar a aplicação
CMD ["node", "dist/src/main.js"]
