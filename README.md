# Pension Management System

A cloud-ready pension management application built with an Angular frontend
and Spring Boot microservices.

## System Overview

| Component | Application name | Port |
|---|---|---:|
| API Gateway + Eureka Registry | `API-GATEWAY` | 8155 |
| Authorization | `AUTHORIZATION-SERVICE` | 8000 |
| Pensioner Detail | `PENSIONER-DETAIL-SERVICE` | 6001 |
| Process Pension | `PROCESS-PENSION-SERVICE` | 5000 |
| Pension Disbursement | `PENSION-DISBURSEMENT-SERVICE` | 7000 |
| Angular Frontend | - | 4200 |

## Component READMEs

- [API Gateway](API-Gateway-Microservice/README.md)
- [Authorization](Authorization-Microservice/README.md)
- [Pensioner Detail](PensionerDetail-Microservice/README.md)
- [Process Pension](ProcessPension-Microservice/README.md)
- [Pension Disbursement](PensionDisbursement-Microservice/README.md)
- [Angular Frontend](Angular/README.md)

## Architecture

```mermaid
flowchart LR
    Browser["Angular Frontend<br/>:4200"]

    subgraph GatewayLayer["Gateway and Registry"]
        Gateway["Spring Cloud Gateway"]
        Eureka["Eureka Registry"]
    end

    Browser -->|HTTP| Gateway

    Gateway -->|login, health, or token validation| Auth["Authorization<br/>:8000"]
    Gateway -->|valid token: /pensioner/**| Detail["Pensioner Detail<br/>:6001"]
    Gateway -->|valid token: /process/**| Process["Process Pension<br/>:5000"]
    Gateway -->|valid token: /disbursement/**| Disburse["Pension Disbursement<br/>:7000"]

    Gateway -->|resolve service instances| Eureka
    Auth --> Eureka
    Detail --> Eureka
    Process --> Eureka
    Disburse --> Eureka

    Process -->|Feign| Auth
    Process -->|Feign| Detail
    Process -->|Feign| Disburse
    Disburse -->|Feign| Auth
    Disburse -->|Feign| Detail
    Detail -->|Feign| Auth
```

## Authentication and Request Flow

```mermaid
sequenceDiagram
    actor User
    participant Angular
    participant Gateway as API Gateway
    participant Eureka
    participant Auth as Authorization Service
    participant Service as Requested Microservice

    User->>Angular: Submit login credentials
    Angular->>Gateway: POST /auth/api/authenticate
    Gateway->>Auth: Forward login (public route)
    Auth-->>Gateway: JWT
    Gateway-->>Angular: JWT

    User->>Angular: Request protected data
    Angular->>Gateway: API request with Bearer JWT
    alt Missing or malformed Bearer token
        Gateway-->>Angular: 401 Unauthorized
    else Bearer token present
        Gateway->>Eureka: Resolve AUTHORIZATION-SERVICE
        Eureka-->>Gateway: Authorization service instance
        Gateway->>Auth: POST /api/authorize with JWT
        Auth-->>Gateway: true or false
        alt Token is valid
            Gateway->>Eureka: Resolve the requested service
            Eureka-->>Gateway: Requested service instance
            Gateway->>Service: Forward original request
            Service-->>Gateway: Service response
            Gateway-->>Angular: Service response
            Angular-->>User: Display result
        else Token is invalid
            Gateway-->>Angular: 401 Unauthorized
        else Authorization is unavailable
            Gateway-->>Angular: 503 Service Unavailable
        end
    end
```

The backend services register with Eureka and communicate through
Eureka-discovered Feign or gateway load-balanced routes.

For protected API routes, the API Gateway sends the incoming Bearer token to
the Authorization service's `/api/authorize` endpoint before forwarding the
request. A valid token is routed to its matching microservice; a missing or
invalid token is rejected with HTTP 401, and an unavailable Authorization
service fails closed with HTTP 503. Login and health-check routes remain
public, `OPTIONS` preflight is allowed, and the verifier endpoint is not exposed
through the public gateway route.

## Service Communication

```mermaid
flowchart LR
    Angular["Angular<br/>:4200"]
    Gateway["API Gateway<br/>:8155"]
    Eureka["Eureka Registry<br/>:8155"]
    Auth["Authorization<br/>:8000"]
    Detail["Pensioner Detail<br/>:6001"]
    Process["Process Pension<br/>:5000"]
    Disburse["Pension Disbursement<br/>:7000"]

    Angular -->|HTTP| Gateway
    Gateway -->|login/health; validate protected API token| Auth
    Gateway -->|valid token: /pensioner/**| Detail
    Gateway -->|valid token: /process/**| Process
    Gateway -->|valid token: /disbursement/**| Disburse

    Gateway -->|discover service instances| Eureka
    Auth --> Eureka
    Detail --> Eureka
    Process --> Eureka
    Disburse --> Eureka

    Process -->|Feign| Auth
    Process -->|Feign| Detail
    Process -->|Feign| Disburse
    Detail -->|Feign| Auth
    Disburse -->|Feign| Auth
    Disburse -->|Feign| Detail
```

The Authorization check above applies to requests entering through the API
Gateway. Feign calls between backend services go directly through Eureka and do
not pass through the gateway filter; secure those separately if they also need
per-call authorization.

## Run Locally

### 1. Start the gateway and registry

```powershell
cd API-Gateway-Microservice
mvn spring-boot:run
```

### 2. Start the backend services

Run each command in a separate terminal:

```powershell
cd Authorization-Microservice
mvn spring-boot:run
```

```powershell
cd PensionerDetail-Microservice
mvn spring-boot:run
```

```powershell
cd ProcessPension-Microservice
mvn spring-boot:run
```

```powershell
cd PensionDisbursement-Microservice
mvn spring-boot:run
```

### 3. Start Angular

```powershell
cd Angular
npm install
npm start
```

Open:

- Frontend: `http://localhost:4200`
- Gateway and Eureka dashboard: `http://localhost:8155/`
- Eureka registry API: `http://localhost:8155/eureka/apps`

## Public API Routes

| Public path | Eureka target |
|---|---|
| `/auth/**` | `AUTHORIZATION-SERVICE` |
| `/pensioner/**` | `PENSIONER-DETAIL-SERVICE` |
| `/process/**` | `PROCESS-PENSION-SERVICE` |
| `/disbursement/**` | `PENSION-DISBURSEMENT-SERVICE` |

## Docker

Before starting the full application, create a local environment file and set
a random JWT signing key:

```powershell
Copy-Item .env.example .env
$bytes = New-Object byte[] 64
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
[Convert]::ToBase64String($bytes)
```

Put the generated value in `.env` as `JWT_SECRET`. The `.env` file is ignored
by Git. Database URL, username, and password variables are also read from this
file; the provided H2 defaults are for local development only.

Build and start the full application from the repository root:

```powershell
docker compose up --build
```

Open the frontend at `http://localhost:4200` and the gateway/Eureka dashboard at
`http://localhost:8155/`. Stop the containers with `Ctrl+C`, then run
`docker compose down`.

The backend services communicate on the Compose network and are accessed
through the gateway. The H2 databases are in-memory and reset when their
containers restart.

## AWS dev deployment

The CloudFormation development stack and GitHub Actions setup are documented
in [infra/README.md](infra/README.md). The stack deploys the Angular bundle to
private S3 behind CloudFront and the five backend services to ECS/Fargate. It
does not use Route 53: use the CloudFront-provided domain for the frontend.

```mermaid
flowchart LR
    Browser["Browser"]
    CF["CloudFront<br/>default *.cloudfront.net domain"]
    S3["Private S3 bucket<br/>Angular static files"]
    NLB["Public NLB<br/>TCP :80"]
    Gateway["ECS Fargate<br/>API Gateway :8155<br/>health :8156"]
    Discovery["Private Cloud Map DNS<br/>api-gateway.dev.local<br/>Eureka registry"]
    Auth["ECS Fargate<br/>Authorization :8000<br/>H2 in-memory"]
    Detail["ECS Fargate<br/>Pensioner Detail :6001<br/>H2 in-memory"]
    Process["ECS Fargate<br/>Process Pension :5000"]
    Disbursement["ECS Fargate<br/>Pension Disbursement :7000"]
    Secret["Secrets Manager<br/>JWT signing key"]
    ECR["ECR<br/>5 backend images"]
    Actions["GitHub Actions<br/>OIDC"]
    CFN["CloudFormation<br/>dev-stack.yaml"]
    Logs["CloudWatch Logs"]

    Browser --> CF
    CF -->|"default behavior"| S3
    CF -->|"/auth/*, /pensioner/*,<br/>/process/*, /disbursement/*"| NLB
    NLB -->|"TCP :80 → gateway :8155"| Gateway
    Gateway -->|"login/health + token check for protected calls"| Auth
    Gateway -->|"valid token: /pensioner/**"| Detail
    Gateway -->|"valid token: /process/**"| Process
    Gateway -->|"valid token: /disbursement/**"| Disbursement
    Gateway -.->|"ECS Cloud Map registration"| Discovery
    Auth -->|"Eureka client via api-gateway.dev.local"| Gateway
    Detail -->|"Eureka client via api-gateway.dev.local"| Gateway
    Process -->|"Eureka client via api-gateway.dev.local"| Gateway
    Disbursement -->|"Eureka client via api-gateway.dev.local"| Gateway
    Secret -->|"JWT_SECRET"| Auth
    Gateway --> Logs
    Auth --> Logs
    Detail --> Logs
    Process --> Logs
    Disbursement --> Logs
    Actions -->|"build and push"| ECR
    Actions -->|"deploy stack"| CFN
    Actions -->|"publish Angular + invalidate"| S3
    Actions -->|"invalidate"| CF
```

The NLB is not path-aware: CloudFront selects the API behavior, and the NLB
forwards those requests to the API Gateway. For protected paths, the gateway
validates the token with Authorization before routing to the matching backend.
Backend tasks run in private subnets; only the NLB is reachable from CloudFront.

## Monitoring

The Docker Compose stack includes Prometheus and Grafana. To test it locally:

1. Start Docker Desktop, then run this from the repository root:

    ```powershell
    docker compose up --build -d
    ```

2. Confirm the containers are running:

    ```powershell
    docker compose ps
    ```

3. Open Prometheus targets at `http://localhost:9090/targets`. All five Spring
    service targets should show `UP`.

4. Open Prometheus at `http://localhost:9090` and run the query `up`. Each
    target should return `1`. Try `jvm_memory_used_bytes` to see JVM metrics.

5. Open Grafana at `http://localhost:3000`. On a fresh local setup, sign in
    with username `admin` and password `admin`.

6. In Grafana, open **Explore**, choose the **Prometheus** data source, and run
    `up` or `http_server_requests_seconds_count`.

7. Generate a sample request, then check the metrics again:

    ```powershell
    Invoke-WebRequest http://localhost:8155/auth/api/health-check
    ```

Metrics are scraped every 15 seconds, and Grafana's Prometheus datasource is
provisioned automatically. Stop the stack with `docker compose down`.

Set `GRAFANA_ADMIN_PASSWORD` in the environment before startup to replace the
local default. Actuator metrics endpoints are available to Prometheus on the
internal Compose network; the gateway uses a separate, unpublished management
port.

## Production Improvements

- Replace the local H2 databases with managed production databases and rotate
    credentials through a secrets manager.
- Replace in-memory H2 databases with a managed relational database.
- Secure Eureka and expose it only inside a private network.
- Secure the monitoring UI and rotate the default local Grafana password.
- Harden the Docker Compose setup for production deployments.
- Add CI/CD for Maven and Angular builds.

## Logging

All five backend modules write to project-specific folders under the
repository-level `z_logs/` directory:

```text
z_logs/
|-- API-Gateway-Microservice/
|-- Authorization-Microservice/
|-- PensionDisbursement-Microservice/
|-- PensionerDetail-Microservice/
`-- ProcessPension-Microservice/
```

Each log file starts with its service name:

- `<ServiceName>-activity-YYYY-MM-DD.0.log`
- `<ServiceName>-error-YYYY-MM-DD.0.log`

Console logs use green for INFO, yellow for WARN, red for ERROR, cyan for
DEBUG, and blue for TRACE. ANSI rendering depends on the IDE console setting
and may differ in a non-ANSI terminal.
