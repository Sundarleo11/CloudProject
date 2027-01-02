# Pension API Gateway

[Back to the main project README](../README.md)

Combined Eureka registry and Spring Cloud Gateway Server MVC entry point for
the four Pension Management backend services. The gateway keeps public request
paths unchanged and forwards the `Authorization: Bearer ...` header to the
selected service.

## Run

Start this application first, then start all four backend services:

```shell
mvn spring-boot:run
```

The combined gateway and Eureka dashboard are available at
`http://localhost:8155/`. The registry API is available at
`http://localhost:8155/eureka/apps`.

Backend services register using these canonical application names:

| Eureka service name | Local port |
|---|---:|
| `AUTHORIZATION-SERVICE` | 8000 |
| `PENSION-DISBURSEMENT-SERVICE` | 7000 |
| `PENSIONER-DETAIL-SERVICE` | 6001 |
| `PROCESS-PENSION-SERVICE` | 5000 |

## Routes

| Gateway path prefix | Backend service |
|---|---|
| `/auth/**` | `AUTHORIZATION-SERVICE` |
| `/disbursement/**` | `PENSION-DISBURSEMENT-SERVICE` |
| `/pensioner/**` | `PENSIONER-DETAIL-SERVICE` |
| `/process/**` | `PROCESS-PENSION-SERVICE` |

## Fallback and error responses

Each service route has a Resilience4j circuit breaker. If the gateway cannot
reach a registered service, it returns HTTP `503 Service Unavailable` with a
consistent JSON body:

```json
{
  "timestamp": "2026-12-31T12:00:00Z",
  "status": 503,
  "code": "SERVICE_UNAVAILABLE",
  "message": "The process service is temporarily unavailable",
  "path": "/process/api/ProcessPension"
}
```

Unknown routes also use the same JSON shape with HTTP `404` and code
`NOT_FOUND`. Backend business responses are otherwise forwarded unchanged.

Run the gateway integration tests from this directory:

```shell
mvn test
```

## Service registration sequence

```mermaid
sequenceDiagram
    participant Backend as Backend Microservice
    participant Eureka as Eureka Registry
    participant Gateway as Spring Cloud Gateway

    Backend->>Eureka: Start application
    Backend->>Eureka: Register application name and instance
    Eureka-->>Backend: Registration confirmed
    Backend->>Eureka: Send periodic heartbeats
    Gateway->>Eureka: Resolve registered application name
    Eureka-->>Gateway: Return available instance
    Gateway->>Backend: Forward the HTTP request
```

For example, authenticate with
`POST http://localhost:8155/auth/api/authenticate`, then call
`GET http://localhost:8155/pensioner/api/getAllPensioner` with the returned
bearer token. The gateway health endpoint is
`GET http://localhost:8155/actuator/health`.

All frontend calls should use the gateway origin. Configure the frontend
gateway URL separately if it is deployed on a different origin.
