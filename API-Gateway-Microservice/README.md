# Pension API Gateway

Spring Cloud Gateway entry point for the four Pension Management backend services.
The gateway keeps each request path unchanged and forwards request headers,
including the `Authorization: Bearer ...` header, to the selected service.

## Run

Start the backend services, then from this directory run:

```shell
mvn spring-boot:run
```

The gateway listens on `http://localhost:8155` by default. Override service
addresses using environment variables when running the gateway:

| Environment variable | Default |
|---|---|
| `SERVER_PORT` | `8155` |
| `AUTH_SERVICE_URI` | `http://localhost:8000` |
| `DISBURSEMENT_SERVICE_URI` | `http://localhost:7000` |
| `PENSIONER_SERVICE_URI` | `http://localhost:6001` |
| `PROCESS_PENSION_SERVICE_URI` | `http://localhost:5000` |

## Routes

| Gateway path prefix | Backend service |
|---|---|
| `/auth/**` | Authorization |
| `/disbursement/**` | Pension Disbursement |
| `/pensioner/**` | Pensioner Detail |
| `/process/**` | Process Pension |

For example, authenticate with
`POST http://localhost:8155/auth/api/authenticate`, then call
`GET http://localhost:8155/pensioner/api/getAllPensioner` with the returned
bearer token. The gateway health endpoint is
`GET http://localhost:8155/actuator/health`.

The Angular development environment is configured to use this gateway. In a
production build, `apiBaseUrl` is empty so API paths use the same origin as the
frontend; set it to the deployed gateway URL if the frontend and gateway use
different origins.
