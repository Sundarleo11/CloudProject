# CloudProject

Project Name: Pension-Management system.

Project Overview: This project covers pensioner detail provision, calculate provision, initiate pension disbursement.

## Projects

- [API Gateway and Eureka Registry](API-Gateway-Microservice/README.md)
- [Authorization Microservice](Authorization-Microservice/README.md)
- [Pensioner Detail Microservice](PensionerDetail-Microservice/README.md)
- [Process Pension Microservice](ProcessPension-Microservice/README.md)
- [Pension Disbursement Microservice](PensionDisbursement-Microservice/README.md)
- [Angular Frontend](Angular/README.md)

The four backend services with file-based logging write to the repository-level
`logs/` directory, with a separate subdirectory per service (for example,
`logs/Authorization-Microservice/`). These service log files are excluded from
Git.


| S.NO | Microservice / Application | Eureka name | Port |
|------|----------------------------|-------------|------|
| A | Authorization Microservice | `AUTHORIZATION-SERVICE` | 8000 |
| B | Pension Disbursement Microservice | `PENSION-DISBURSEMENT-SERVICE` | 7000 |
| C | Pensioner Detail Microservice | `PENSIONER-DETAIL-SERVICE` | 6001 |
| D | Process Pension Microservice | `PROCESS-PENSION-SERVICE` | 5000 |
| E | Angular Frontend | - | 4200 |
| F | API Gateway and Eureka Registry | `API-GATEWAY` | 8155 |

## Architecture

The API Gateway now hosts both Eureka Server and Spring Cloud Gateway Server
MVC. The backend services register with Eureka and are routed using their
Eureka application names with `lb://` load-balanced URIs.

```mermaid
flowchart LR
    Browser[Angular Browser :4200] -->|HTTP requests| Gateway

    subgraph CombinedService[API Gateway and Registry]
        Gateway[Spring Cloud Gateway]
        Eureka[Eureka Registry]
    end

    Gateway -->|lb://AUTHORIZATION-SERVICE| Auth[Authorization :8000]
    Gateway -->|lb://PENSIONER-DETAIL-SERVICE| Detail[Pensioner Detail :6001]
    Gateway -->|lb://PROCESS-PENSION-SERVICE| Process[Process Pension :5000]
    Gateway -->|lb://PENSION-DISBURSEMENT-SERVICE| Disburse[Pension Disbursement :7000]

    Auth -->|register and heartbeat| Eureka
    Detail -->|register and heartbeat| Eureka
    Process -->|register and heartbeat| Eureka
    Disburse -->|register and heartbeat| Eureka

    Process -->|Feign discovery| Auth
    Process -->|Feign discovery| Detail
    Process -->|Feign discovery| Disburse
    Disburse -->|Feign discovery| Auth
    Disburse -->|Feign discovery| Detail
    Detail -->|Feign discovery| Auth
```

### Registration sequence

```mermaid
sequenceDiagram
    participant Backend as Backend Microservice
    participant Eureka as Eureka Registry :8155

    Backend->>Eureka: Register application name and instance port
    Eureka-->>Backend: HTTP 204
    loop Every renewal interval
        Backend->>Eureka: Send heartbeat
        Eureka-->>Backend: HTTP 200
    end
```

### Login sequence

```mermaid
sequenceDiagram
    participant Angular
    participant Gateway as Gateway :8155
    participant Eureka
    participant Auth as Authorization :8000

    Angular->>Gateway: POST /auth/api/authenticate
    Gateway->>Eureka: Resolve AUTHORIZATION-SERVICE
    Eureka-->>Gateway: Authorization instance
    Gateway->>Auth: Forward request
    Auth-->>Gateway: JWT token
    Gateway-->>Angular: 200 with JWT
```

### Process pension sequence

```mermaid
sequenceDiagram
    participant Angular
    participant Gateway as API Gateway :8155
    participant Process as Process Pension :5000
    participant Auth as Authorization :8000
    participant Detail as Pensioner Detail :6001
    participant Disburse as Pension Disbursement :7000

    Angular->>Gateway: POST /process/api/PensionDetail or /ProcessPension
    Gateway->>Process: Route through Eureka
    Process->>Auth: POST /auth/api/authorize
    Auth-->>Process: true or false

    alt PensionDetail request
        Process->>Detail: GET pensioner details by Aadhaar
        Detail->>Auth: POST /auth/api/authorize
        Auth-->>Detail: true
        Detail-->>Process: PensionerDetail
        Process-->>Gateway: Calculated PensionDetail
    else ProcessPension request
        Process->>Disburse: POST /disbursement/api/disbursePension
        Disburse->>Auth: POST /auth/api/authorize
        Auth-->>Disburse: true
        Disburse->>Detail: GET pensioner details by Aadhaar
        Detail->>Auth: POST /auth/api/authorize
        Auth-->>Detail: true
        Detail-->>Disburse: PensionerDetail
        Disburse-->>Process: ProcessPensionResponse
        Process-->>Gateway: ProcessPensionResponse
    end

    Gateway-->>Angular: 200 response
```

## Service communication

```mermaid
flowchart LR
    Angular[Angular :4200] -->|Gateway public API| Gateway[Gateway + Eureka :8155]

    Gateway -->|/auth/**| Auth[Authorization :8000]
    Gateway -->|/pensioner/**| Detail[Pensioner Detail :6001]
    Gateway -->|/process/**| Process[Process Pension :5000]
    Gateway -->|/disbursement/**| Disburse[Pension Disbursement :7000]

    Process -->|Feign| Auth
    Process -->|Feign| Detail
    Process -->|Feign| Disburse

    Disburse -->|Feign| Auth
    Disburse -->|Feign| Detail
    Detail -->|Feign| Auth
```

All backend Eureka clients register and discover instances through
`http://localhost:8155/eureka/`. Feign clients use Eureka service names instead
of fixed localhost URLs.

| Caller | Called service | Eureka name | Communication |
|--------|----------------|-------------|---------------|
| Angular | Authorization | `AUTHORIZATION-SERVICE` | HTTP through gateway |
| Angular | Pensioner Detail | `PENSIONER-DETAIL-SERVICE` | HTTP through gateway |
| Angular | Process Pension | `PROCESS-PENSION-SERVICE` | HTTP through gateway |
| Angular | Pension Disbursement | `PENSION-DISBURSEMENT-SERVICE` | HTTP through gateway |
| Process Pension | Authorization | `AUTHORIZATION-SERVICE` | Eureka-discovered Feign |
| Process Pension | Pensioner Detail | `PENSIONER-DETAIL-SERVICE` | Eureka-discovered Feign |
| Process Pension | Pension Disbursement | `PENSION-DISBURSEMENT-SERVICE` | Eureka-discovered Feign |
| Pension Disbursement | Authorization | `AUTHORIZATION-SERVICE` | Eureka-discovered Feign |
| Pension Disbursement | Pensioner Detail | `PENSIONER-DETAIL-SERVICE` | Eureka-discovered Feign |
| Pensioner Detail | Authorization | `AUTHORIZATION-SERVICE` | Eureka-discovered Feign |

## API Gateway and Eureka

The Java gateway project is in
[API-Gateway-Microservice](API-Gateway-Microservice/README.md).

Start the gateway first, then the backend services:

```shell
cd API-Gateway-Microservice
mvn spring-boot:run
```

The gateway and Eureka dashboard are available at:

- Gateway: `http://localhost:8155`
- Eureka registry: `http://localhost:8155/eureka/`
- Health: `http://localhost:8155/actuator/health`

| Public path | Eureka target | Backend context |
|-------------|---------------|-----------------|
| `/auth/**` | `AUTHORIZATION-SERVICE` | `/auth/**` |
| `/pensioner/**` | `PENSIONER-DETAIL-SERVICE` | `/pensioner/**` |
| `/process/**` | `PROCESS-PENSION-SERVICE` | `/process/**` |
| `/disbursement/**` | `PENSION-DISBURSEMENT-SERVICE` | `/disbursement/**` |

## Routing

| Public HTTP method and path | Eureka target | Forwarded backend path | Authentication |
|-----------------------------|---------------|------------------------|----------------|
| `POST /auth/api/authenticate` | `AUTHORIZATION-SERVICE` | `/auth/api/authenticate` | Public |
| `POST /auth/api/authorize` | `AUTHORIZATION-SERVICE` | `/auth/api/authorize` | Bearer token |
| `GET /auth/api/health-check` | `AUTHORIZATION-SERVICE` | `/auth/api/health-check` | Public |
| `GET /pensioner/api/getAllPensioner` | `PENSIONER-DETAIL-SERVICE` | `/pensioner/api/getAllPensioner` | Bearer token |
| `GET /pensioner/api/PensionerDetailByAadhaar/{aadharNumber}` | `PENSIONER-DETAIL-SERVICE` | `/pensioner/api/PensionerDetailByAadhaar/{aadharNumber}` | Bearer token |
| `POST /process/api/PensionDetail` | `PROCESS-PENSION-SERVICE` | `/process/api/PensionDetail` | Bearer token |
| `POST /process/api/ProcessPension` | `PROCESS-PENSION-SERVICE` | `/process/api/ProcessPension` | Bearer token |
| `POST /disbursement/api/disbursePension` | `PENSION-DISBURSEMENT-SERVICE` | `/disbursement/api/disbursePension` | Bearer token |

The gateway does not route `/` or `/eureka/**` to a backend application.

## Missing or incomplete project items

The following items are not currently complete and should be addressed for a
production-ready project:

1. **No production CORS or gateway origin profile**
   - Local CORS configuration exists in the gateway.
   - A deployed Angular origin must be supplied through `CORS_ALLOWED_ORIGIN`.

2. **No Eureka security**
   - `/eureka/**` is exposed on the combined application port.
   - Add authentication or restrict this endpoint to an internal network.

3. **Combined gateway failure domain**
   - The gateway and Eureka are in one process and JVM.
   - A gateway failure also removes the registry endpoint. Use a high-availability
     deployment or continue separating them if availability is critical.

4. **JWT secret is not externalized**
   - `jwt.secret=jwtsecretkey` is currently in `application.properties`.
   - Move it to an environment variable or secret manager and use a strong
     deployment-specific secret.

5. **Password storage is insecure**
   - The project uses `NoOpPasswordEncoder`.
   - Replace it with BCrypt and migrate stored passwords as bcrypt hashes.

6. **H2 is ephemeral**
   - Authorization and Pensioner Detail use in-memory H2 databases.
   - Runtime data is lost on restart. Use PostgreSQL or MySQL for deployed
     environments.

7. **Swagger 2 URLs are obsolete**
   - The project was migrated from Springfox to Springdoc.
   - Use `/swagger-ui/index.html` and `/v3/api-docs` through the gateway.

8. **No Docker Compose setup**
   - Individual Dockerfiles exist, but there is no root compose file for gateway,
     four services and Angular startup.

9. **No CI/CD workflow**
   - No `.github/workflows` configuration or Maven/Angular pipeline is present.

10. **No integration tests for Eureka routing**
    - Unit tests cover classes, but there are no tests proving Eureka discovery,
      `lb://` routing, JWT forwarding and process-pension end-to-end behavior.

11. **No gateway fallback or standardized error response**
    - Add gateway 503/502 handling and a consistent JSON error format.

12. **Deployment configuration is incomplete**
    - Dockerfiles exist, but ECS configuration, container registry details,
      health checks and Eureka hostnames need environment-specific values.



AWS + DevOps
============

Amazon ECS clusters
===================
An Amazon ECS cluster is a logical grouping of tasks or services. 
Your tasks and services are run on infrastructure that is registered to a cluster.



Amazon ECR
==========

Amazon Elastic Container Registry (Amazon ECR) is an AWS managed container image registry service that is secure, scalable, 
and reliable. Amazon ECR supports private repositories with resource-based permissions using AWS IAM.

1.pms-XXXX-auth-rep

2.pms-XXXX-pensiondisbursement

3.pms-XXXX-pensionerdetail

4.pms-penstion-pro-rep


Task definition
===============

A task definition is required to run Docker containers in Amazon ECS. 

The following are some of the parameters you can specify in a task definition: The Docker image to use with each container in your task. 
How much CPU and memory to use with each task or each container within a task.

1.pms-XXXX-auth-TD

2.pms-XXXX-pensiondisbursement-TD

3.pms-XXXX-pensionerdetail-TD

4.pms-XXXX-penstion-pro-rep-TD

Container Name
=================

1.pms-XXXX-pensiondisbursement-CTN

2.pms-XXXX-pensionerdetail-CNT

3.pms-penstionman-rep-CNT

4.pms-XXXX-penstion-pro-rep-CNT <br>
<br>


Target-group
===========
A target group tells a load balancer where to direct traffic to: EC2 instances, fixed IP addresses; amongst others. 
When creating a load balancer, you create one or more listeners and configure listener rules to direct the traffic to one target group

1.pms-auth-Target

2.XXXX-pensiondisbursement-TG

3.pms-XXXX-pensionerdetail-TG

4.pms-XXXX-penstion-pro-rep-TG


Load-balance
============

1.pms-prod-auth-lb

2.XXXX-pensiondisbursement-lb

3.XXXX-pensionerdetail-lb

4.pms-XXXX-penstion-pro-rep-lb


Amazon Elastic Container Service 
================================
Amazon Elastic Container Service (Amazon ECS) is a fully managed container orchestration service that provides the most secure, 
reliable and scalable way to run containerized applications.

1.auth-service

2.pms-XXXX-pensiondisbursement-service

3.pms-XXXX-pensionerdetail-service

4.pms-XXXX-penstion-pro-rep-service

Deployment AWS+DevOps 

`https://docs.google.com/document/d/1CeuZeekid5w8l9cuR4BxZZttabSmTSBF/edit?usp=sharing&ouid=116235969270034461644&rtpof=true&sd=true`
