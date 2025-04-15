# Etapa 1: Build
FROM node:18-alpine AS builder

WORKDIR /app

# Copiar arquivos de dependências
COPY package.json yarn.lock ./

# Instalar dependências
RUN yarn install --frozen-lockfile

# Copiar o restante do código
COPY . .

# Build da aplicação (NestJS)
RUN yarn build

# Etapa 2: Produção
FROM node:18-alpine

WORKDIR /app

# Copiar apenas as dependências de produção
COPY --from=builder /app/package.json /app/yarn.lock ./
RUN yarn install --production --frozen-lockfile

# Copiar os arquivos buildados
COPY --from=builder /app/dist ./dist

# Copiar outros arquivos necessários (se houver)
COPY --from=builder /app/.env ./

# Expor a porta
EXPOSE 3000

# Comando para rodar a aplicação
CMD ["node", "dist/main"]