# Authorization Microservice

[Back to the main project README](../README.md)

## Responsibility

- Authenticates usernames and passwords.
- Generates JWT bearer tokens.
- Provides the `/authorize` endpoint used by other microservices.

## Eureka configuration

- Application name: `AUTHORIZATION-SERVICE`
- Local port: `8000`
- Registry API: `http://localhost:8155/eureka/apps`

## Run

```shell
mvn spring-boot:run
```

Gateway endpoints:

- `POST http://localhost:8155/auth/api/authenticate`
- `POST http://localhost:8155/auth/api/authorize`
- `GET http://localhost:8155/auth/api/health-check`

Direct local context: `http://localhost:8000/auth`

## Login sequence

```mermaid
sequenceDiagram
    actor User
    participant Angular
    participant Gateway as API Gateway
    participant Auth as Authorization Service

    User->>Angular: Enter username and password
    Angular->>Gateway: POST /auth/api/authenticate
    Gateway->>Auth: Forward credentials
    Auth->>Auth: Validate user and password
    Auth->>Auth: Generate JWT
    Auth-->>Gateway: 200 with JWT
    Gateway-->>Angular: JWT response
    Angular-->>User: Navigate to the application
```

## Security configuration

Passwords are checked with BCrypt. The local H2 seed users remain available
for development (`sundar` / `sundar` and `test@user` / `password`), but their
stored passwords are BCrypt hashes, not plaintext.

The JWT signing key is supplied through the `JWT_SECRET` environment
variable. For Docker Compose, copy the root `.env.example` to `.env`, replace
the placeholder with a random secret, and start the stack from the repository
root. The `.env` file is ignored by Git.

For a direct PowerShell run, set the variable in the same terminal before
starting the service:

```powershell
$env:JWT_SECRET = "<generated-random-secret>"
mvn spring-boot:run
```

In IntelliJ, open **Run → Edit Configurations**, select the Authorization
service run configuration, and add `JWT_SECRET=<generated-random-secret>` to
**Environment variables**. IntelliJ does not automatically load the root
`.env` file. Do not commit the real key or put it in `.env.example`.

The authorization and pensioner H2 connection settings can be overridden with
`AUTH_DB_URL`, `AUTH_DB_USERNAME`, `AUTH_DB_PASSWORD`, `PENSIONER_DB_URL`,
`PENSIONER_DB_USERNAME`, and `PENSIONER_DB_PASSWORD`. Defaults are intended
only for local development.

## Generate and validate a JWT

### 1. Authenticate

Send a `POST` request through the gateway:

```text
POST http://localhost:8155/auth/api/authenticate
Content-Type: application/json
```

For direct Postman testing, use
`http://localhost:8000/auth/api/authenticate` instead.

Body:

```json
{
  "userName": "test@user",
  "password": "password"
}
```

The successful response contains a JWT:

```json
{
  "token": "<jwt-token>"
}
```

Copy the token without the surrounding JSON quotation marks.

### 2. Validate the JWT

Send an authenticated `POST` request:

```text
POST http://localhost:8155/auth/api/authorize
Authorization: Bearer <jwt-token>
```

For direct Postman testing, use
`http://localhost:8000/auth/api/authorize` instead.

The response is `true` when the token is valid and `false` when it is invalid
or expired.

### 3. Health check

```text
GET http://localhost:8155/auth/api/health-check
```

Expected response:

```text
auth-Ok
```

## API documentation

- OpenAPI JSON: `http://localhost:8155/auth/v3/api-docs`
- Swagger UI: `http://localhost:8155/auth/swagger-ui/index.html`

## H2 database

- H2 console: `http://localhost:8000/auth/h2-console`
- JDBC URL: `jdbc:h2:mem:testdb`
