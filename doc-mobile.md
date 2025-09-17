# Documentação das APIs - Route App

## Visão Geral

Este documento descreve todas as chamadas de API utilizadas no aplicativo Route, incluindo endpoints, payloads, headers e funcionalidades.

### Configuração Base

- **Base URL**: `http://10.0.2.2:8080`
- **Content-Type**: `application/json`
- **Header de Autenticação**: `x-api-key` (obtido do arquivo local.properties)

### Autenticação

O aplicativo utiliza autenticação Bearer Token com refresh automático. Tokens são enviados automaticamente para endpoints protegidos, exceto para:
- `/login`
- `/register` 
- `/accessToken`

---

## 1. Autenticação

### 1.1 Login de Usuário

**Endpoint**: `POST /login`

**Descrição**: Autentica um usuário no sistema e retorna tokens de acesso.

**Headers**:
```
Content-Type: application/json
x-api-key: {API_KEY}
```

**Payload**:
```json
{
  "email": "string",
  "password": "string"
}
```

**Resposta de Sucesso** (200):
```json
{
  "accessToken": "string",
  "refreshToken": "string", 
  "accessTokenExpirationTimestamp": "long",
  "userId": "string"
}
```

**Implementação**: `AuthRepositoryImpl.login()`

---

### 1.2 Registro de Usuário

**Endpoint**: `POST /register`

**Descrição**: Registra um novo usuário no sistema.

**Headers**:
```
Content-Type: application/json
x-api-key: {API_KEY}
```

**Payload**:
```json
{
  "email": "string",
  "password": "string"
}
```

**Resposta de Sucesso** (200): Sem conteúdo

**Implementação**: `AuthRepositoryImpl.register()`

---

### 1.3 Renovação de Token de Acesso

**Endpoint**: `POST /accessToken`

**Descrição**: Renova o token de acesso usando o refresh token.

**Headers**:
```
Content-Type: application/json
x-api-key: {API_KEY}
```

**Payload**:
```json
{
  "refreshToken": "string",
  "userId": "string"
}
```

**Resposta de Sucesso** (200):
```json
{
  "accessToken": "string",
  "expirationTimestamp": "long"
}
```

**Implementação**: `HttpClientFactory.refreshTokens()` (automático)

---

## 2. Gestão de Corridas (Runs)

### 2.1 Listar Corridas

**Endpoint**: `GET /runs`

**Descrição**: Retorna uma lista de todas as corridas do usuário autenticado.

**Headers**:
```
Content-Type: application/json
x-api-key: {API_KEY}
Authorization: Bearer {accessToken}
```

**Query Parameters**: Nenhum

**Resposta de Sucesso** (200):
```json
[
  {
    "id": "string",
    "dateTimeUtc": "string",
    "durationMillis": "long",
    "distanceMeters": "int",
    "lat": "double",
    "long": "double", 
    "avgSpeedKmh": "double",
    "maxSpeedKmh": "double",
    "totalElevationMeters": "int",
    "mapPictureUrl": "string|null"
  }
]
```

**Implementação**: `KtorRemoteRunDataSource.getRuns()`

---

### 2.2 Criar Nova Corrida

**Endpoint**: `POST /run`

**Descrição**: Cria uma nova corrida com dados e imagem do mapa.

**Headers**:
```
Content-Type: multipart/form-data
x-api-key: {API_KEY}
Authorization: Bearer {accessToken}
```

**Payload** (multipart/form-data):
- **MAP_PICTURE**: Arquivo de imagem (image/jpeg)
  - Content-Type: `image/jpeg`
  - Content-Disposition: `filename=mappicture.jpg`
- **RUN_DATA**: Dados da corrida em JSON (text/plain)
  - Content-Type: `text/plain`
  - Content-Disposition: `form-data; name="RUN_DATA"`

**Estrutura do RUN_DATA**:
```json
{
  "durationMillis": "long",
  "distanceMeters": "int", 
  "epochMillis": "long",
  "lat": "double",
  "long": "double",
  "avgSpeedKmh": "double",
  "maxSpeedKmh": "double",
  "totalElevationMeters": "int",
  "id": "string"
}
```

**Resposta de Sucesso** (200):
```json
{
  "id": "string",
  "dateTimeUtc": "string",
  "durationMillis": "long",
  "distanceMeters": "int",
  "lat": "double",
  "long": "double",
  "avgSpeedKmh": "double", 
  "maxSpeedKmh": "double",
  "totalElevationMeters": "int",
  "mapPictureUrl": "string|null"
}
```

**Implementação**: `KtorRemoteRunDataSource.postRun()`

---

### 2.3 Deletar Corrida

**Endpoint**: `DELETE /run`

**Descrição**: Remove uma corrida específica do sistema.

**Headers**:
```
Content-Type: application/json
x-api-key: {API_KEY}
Authorization: Bearer {accessToken}
```

**Query Parameters**:
- `id`: ID da corrida a ser deletada

**Resposta de Sucesso** (200): Sem conteúdo

**Implementação**: `KtorRemoteRunDataSource.deleteRun()`

---

## 3. Tratamento de Erros

### Códigos de Status HTTP

| Código | Descrição | Ação |
|--------|-----------|------|
| 200-299 | Sucesso | Processamento normal |
| 401 | Não autorizado | Token inválido/expirado |
| 408 | Timeout | Tentar novamente |
| 409 | Conflito | Dados já existem |
| 413 | Payload muito grande | Reduzir tamanho |
| 429 | Muitas requisições | Rate limiting |
| 500-599 | Erro do servidor | Tentar novamente |

### Tipos de Erro de Rede

- `NO_INTERNET`: Sem conexão com a internet
- `SERIALIZATION`: Erro na serialização/deserialização
- `UNAUTHORIZED`: Token inválido ou expirado
- `REQUEST_TIMEOUT`: Timeout na requisição
- `CONFLICT`: Conflito de dados
- `PAYLOAD_TOO_LARGE`: Payload excede limite
- `TOO_MANY_REQUESTS`: Rate limiting
- `SERVER_ERROR`: Erro interno do servidor
- `UNKNOWN`: Erro não identificado

---

## 4. Configuração Técnica

### Cliente HTTP

- **Engine**: CIO (Ktor)
- **Serialização**: Kotlinx Serialization (JSON)
- **Logging**: Timber (nível ALL)
- **Autenticação**: Bearer Token automático
- **Content Negotiation**: JSON com `ignoreUnknownKeys = true`

### Headers Padrão

Todas as requisições incluem automaticamente:
```
Content-Type: application/json
x-api-key: {API_KEY}
```

Para endpoints protegidos, também é incluído:
```
Authorization: Bearer {accessToken}
```

### Refresh Automático de Token

O sistema automaticamente renova tokens expirados usando o refresh token armazenado localmente. Se o refresh falhar, o usuário será redirecionado para a tela de login.

---

## 5. Estruturas de Dados

### RunDto (Resposta de Corrida)
```kotlin
data class RunDto(
    val id: String,
    val dateTimeUtc: String,
    val durationMillis: Long,
    val distanceMeters: Int,
    val lat: Double,
    val long: Double,
    val avgSpeedKmh: Double,
    val maxSpeedKmh: Double,
    val totalElevationMeters: Int,
    val mapPictureUrl: String?
)
```

### CreateRunRequest (Criação de Corrida)
```kotlin
data class CreateRunRequest(
    val durationMillis: Long,
    val distanceMeters: Int,
    val epochMillis: Long,
    val lat: Double,
    val long: Double,
    val avgSpeedKmh: Double,
    val maxSpeedKmh: Double,
    val totalElevationMeters: Int,
    val id: String
)
```

### LoginRequest
```kotlin
data class LoginRequest(
    val email: String,
    val password: String
)
```

### LoginResponse
```kotlin
data class LoginResponse(
    val accessToken: String,
    val refreshToken: String,
    val accessTokenExpirationTimestamp: Long,
    val userId: String
)
```

### RegisterRequest
```kotlin
data class RegisterRequest(
    val email: String,
    val password: String
)
```

### AccessTokenRequest
```kotlin
data class AccessTokenRequest(
    val refreshToken: String,
    val userId: String
)
```

### AccessTokenResponse
```kotlin
data class AccessTokenResponse(
    val accessToken: String,
    val expirationTimestamp: Long
)
```

---

## 6. Fluxo de Autenticação

1. **Login**: Usuário envia credenciais → Recebe accessToken e refreshToken
2. **Armazenamento**: Tokens são armazenados localmente de forma criptografada
3. **Requisições**: AccessToken é enviado automaticamente em headers
4. **Refresh**: Quando accessToken expira, refreshToken é usado automaticamente
5. **Logout**: Tokens são removidos do armazenamento local

---

## 7. Observações Importantes

- A Base URL `http://10.0.2.2:8080` é específica para desenvolvimento Android (emulador)
- Para produção, a URL deve ser alterada no arquivo `BuildTypes.kt`
- O API_KEY deve ser configurado no arquivo `local.properties`
- Todas as requisições são assíncronas usando Kotlin Coroutines
- O sistema implementa offline-first com sincronização automática
- Imagens de mapa são enviadas como multipart/form-data com Content-Type image/jpeg
