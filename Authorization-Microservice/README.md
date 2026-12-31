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
