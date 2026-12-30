# Pension API Gateway

Combined Eureka registry and Spring Cloud Gateway Server MVC entry point for
the four Pension Management backend services. The gateway keeps public request
paths unchanged and forwards the `Authorization: Bearer ...` header to the
selected service.

## Run

Start this application first, then start all four backend services:

```shell
mvn spring-boot:run
```

The combined gateway and registry listens on `http://localhost:8155`. Eureka
is available at `http://localhost:8155/eureka/`.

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

For example, authenticate with
`POST http://localhost:8155/auth/api/authenticate`, then call
`GET http://localhost:8155/pensioner/api/getAllPensioner` with the returned
bearer token. The gateway health endpoint is
`GET http://localhost:8155/actuator/health`.

The Angular development environment is configured to use this gateway. In a
production build, `apiBaseUrl` is empty so API paths use the same origin as the
frontend; set it to the deployed gateway URL if the frontend and gateway use
different origins.
