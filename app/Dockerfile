# Imagem base enxuta (alpine = Linux mínimo)
FROM node:20-alpine
# Pasta de trabalho dentro da imagem
WORKDIR /app
# Copia só os arquivos de dependências primeiro (aproveita o cache de camadas)
COPY package*.json ./
# Instala só dependências de produção
RUN npm install --omit=dev
# Copia o código
COPY . .
# Roda como usuário comum (não root) por segurança
USER node
# Documenta a porta usada
EXPOSE 3000
# Comando de inicialização
CMD ["node", "server.js"]
