# Usar uma imagem base do Node.js para build e servir a aplicação
FROM node:18

# Definir o diretório de trabalho dentro do contêiner
WORKDIR /app

# Copiar os arquivos do projeto para o contêiner
COPY . .

# Instalar dependências
RUN npm install

# Expor a porta 4200
EXPOSE 4200

# Comando para iniciar a aplicação Angular no modo de desenvolvimento
CMD ["npm", "start", "--", "--host", "0.0.0.0"]