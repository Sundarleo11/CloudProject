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

    Gateway -->|auth route| Auth["Authorization<br/>:8000"]
    Gateway -->|pensioner route| Detail["Pensioner Detail<br/>:6001"]
    Gateway -->|process route| Process["Process Pension<br/>:5000"]
    Gateway -->|disbursement route| Disburse["Pension Disbursement<br/>:7000"]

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

The diagram is generated from Mermaid Markdown by GitHub or an IDE Mermaid
extension. It is not an image stored in the repository.

## Request Flow

```mermaid
sequenceDiagram
    actor User
    participant Angular
    participant Gateway as API Gateway
    participant Eureka
    participant Service as Pension Service

    User->>Angular: Submit pension request
    Angular->>Gateway: HTTP request with bearer token
    Gateway->>Eureka: Resolve Eureka application name
    Eureka-->>Gateway: Available service instance
    Gateway->>Service: Forward request
    Service-->>Gateway: JSON response
    Gateway-->>Angular: JSON response
    Angular-->>User: Display result
```

The backend services register with Eureka and communicate through
Eureka-discovered Feign or gateway load-balanced routes.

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

## Production Improvements

- Externalize the JWT secret and database credentials.
- Replace `NoOpPasswordEncoder` with BCrypt.
- Replace in-memory H2 databases with a managed relational database.
- Secure Eureka and expose it only inside a private network.
- Harden the Docker Compose setup for production deployments.
- Add gateway fallback handling and a consistent JSON error response.
- Add CI/CD for Maven and Angular builds.
- Add integration tests for Eureka discovery and gateway routing.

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
