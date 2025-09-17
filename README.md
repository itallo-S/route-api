# Route API - Backend (NestJS)

Backend API para o aplicativo Route mobile, desenvolvido em NestJS com TypeScript, MongoDB e integração com S3 LocalStack.

## 🚀 Funcionalidades

- **Autenticação JWT**: Login, registro e renovação de tokens
- **Gestão de Corridas**: CRUD completo para corridas com upload de imagens
- **Upload de Imagens**: Integração com S3 LocalStack para armazenamento
- **Rate Limiting**: Proteção contra spam e ataques
- **Validação**: Validação robusta de dados de entrada
- **Tratamento de Erros**: Sistema completo de tratamento de erros

## 📋 Pré-requisitos

- Node.js (v16 ou superior)
- TypeScript
- Docker e Docker Compose
- LocalStack rodando na porta 4566

## 🛠️ Instalação

1. **Clone o repositório e instale as dependências:**
```bash
npm install
```

2. **Configure as variáveis de ambiente:**
```bash
cp env.example .env
```

Edite o arquivo `.env` com suas configurações:
```env
# Server Configuration
PORT=8080
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://admin:password123@localhost:27017/route_db?authSource=admin

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d

# API Key (for mobile app authentication)
API_KEY=your-api-key-here

# AWS S3 LocalStack Configuration
AWS_ACCESS_KEY_ID=test
AWS_SECRET_ACCESS_KEY=test
AWS_REGION=us-east-1
S3_ENDPOINT=http://localhost:4566
S3_BUCKET_NAME=route-images
```

3. **Inicie o MongoDB com Docker:**
```bash
docker-compose up -d
```

4. **Certifique-se de que o LocalStack está rodando:**
```bash
# LocalStack deve estar rodando na porta 4566
# Você pode iniciar com: localstack start
```

5. **Inicie o servidor:**
```bash
# Desenvolvimento
npm run start:dev

# Desenvolvimento com Swagger
npm run start:swagger

# Produção
npm run start:prod

# Debug
npm run start:debug
```

## 📚 API Endpoints

### Autenticação

#### POST /login
Autentica um usuário no sistema.

**Headers:**
```
Content-Type: application/json
x-api-key: {API_KEY}
```

**Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "accessToken": "string",
  "refreshToken": "string",
  "accessTokenExpirationTimestamp": 1234567890000,
  "userId": "string"
}
```

#### POST /register
Registra um novo usuário.

**Headers:**
```
Content-Type: application/json
x-api-key: {API_KEY}
```

**Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### POST /accessToken
Renova o token de acesso.

**Headers:**
```
Content-Type: application/json
x-api-key: {API_KEY}
```

**Body:**
```json
{
  "refreshToken": "string",
  "userId": "string"
}
```

### Corridas

#### GET /runs
Lista todas as corridas do usuário autenticado.

**Headers:**
```
Content-Type: application/json
x-api-key: {API_KEY}
Authorization: Bearer {accessToken}
```

#### POST /run
Cria uma nova corrida com imagem do mapa.

**Headers:**
```
Content-Type: multipart/form-data
x-api-key: {API_KEY}
Authorization: Bearer {accessToken}
```

**Form Data:**
- `MAP_PICTURE`: Arquivo de imagem (image/jpeg)
- `RUN_DATA`: Dados da corrida em JSON

**RUN_DATA:**
```json
{
  "durationMillis": 3600000,
  "distanceMeters": 5000,
  "epochMillis": 1234567890000,
  "lat": -23.5505,
  "long": -46.6333,
  "avgSpeedKmh": 12.5,
  "maxSpeedKmh": 18.0,
  "totalElevationMeters": 100,
  "id": "unique-run-id"
}
```

#### DELETE /run?id={runId}
Remove uma corrida específica.

**Headers:**
```
Content-Type: application/json
x-api-key: {API_KEY}
Authorization: Bearer {accessToken}
```

## 🐳 Docker

### MongoDB
```bash
# Iniciar MongoDB
docker-compose up -d

# Parar MongoDB
docker-compose down

# Ver logs
docker-compose logs -f mongodb
```

### Acesso ao MongoDB
- **Host:** localhost:27017
- **Username:** admin
- **Password:** password123
- **Database:** route_db

### Mongo Express (Interface Web)
- **URL:** http://localhost:8081
- **Username:** admin
- **Password:** admin123

## 🔧 Desenvolvimento

### Estrutura do Projeto
```
src/
├── common/
│   ├── dto/                 # Data Transfer Objects
│   ├── filters/             # Exception filters
│   ├── guards/              # Authentication guards
│   ├── interceptors/        # Request/Response interceptors
│   ├── interfaces/          # TypeScript interfaces
│   ├── pipes/               # Validation pipes
│   ├── services/            # Shared services (S3)
│   └── strategies/           # Passport strategies
├── modules/
│   ├── auth/                # Authentication module
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   └── auth.module.ts
│   ├── users/               # Users module
│   │   ├── users.service.ts
│   │   ├── users.module.ts
│   │   └── schemas/user.schema.ts
│   └── runs/                # Runs module
│       ├── runs.controller.ts
│       ├── runs.service.ts
│       ├── runs.module.ts
│       └── schemas/run.schema.ts
├── app.module.ts             # Root module
└── main.ts                   # Application entry point
```

### Scripts Disponíveis
```bash
npm run start:dev     # Inicia o servidor em desenvolvimento (watch mode)
npm run start:prod    # Inicia o servidor em produção
npm run start:debug   # Inicia o servidor em modo debug
npm run build         # Compila o projeto TypeScript
npm run test          # Executa os testes
npm run test:e2e      # Executa testes end-to-end
npm run lint          # Executa o linter
npm run format        # Formata o código
```

## 🔒 Segurança

- **JWT Tokens**: Autenticação segura com tokens JWT
- **Rate Limiting**: Proteção contra spam e ataques
- **Helmet**: Headers de segurança
- **CORS**: Configuração de CORS adequada
- **Validação**: Validação robusta de dados
- **Senhas**: Hash com bcrypt (12 rounds)

## 📊 Monitoramento

### Health Check
```bash
curl http://localhost:8080/health
```

### Logs
O servidor registra logs detalhados incluindo:
- Conexões de banco de dados
- Erros de autenticação
- Uploads de imagens
- Erros de validação

## 🚨 Tratamento de Erros

A API retorna erros padronizados com os seguintes códigos:

| Código | Descrição |
|--------|-----------|
| 200-299 | Sucesso |
| 400 | Bad Request - Dados inválidos |
| 401 | Unauthorized - Token inválido/expirado |
| 404 | Not Found - Recurso não encontrado |
| 409 | Conflict - Dados já existem |
| 413 | Payload Too Large - Arquivo muito grande |
| 429 | Too Many Requests - Rate limiting |
| 500 | Server Error - Erro interno |

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.
