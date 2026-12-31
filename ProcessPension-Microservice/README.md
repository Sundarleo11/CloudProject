# Process Pension Microservice

[Back to the main project README](../README.md)

## Responsibility

- Calculates pension details.
- Processes pension disbursement requests.
- Calls Authorization, Pensioner Detail and Pension Disbursement through
  Eureka-discovered Feign clients.

## Eureka configuration

- Application name: `PROCESS-PENSION-SERVICE`
- Local port: `5000`
- Registry API: `http://localhost:8155/eureka/apps`

## Run

```shell
mvn spring-boot:run
```

Gateway endpoints:

- `POST http://localhost:8155/process/api/PensionDetail`
- `POST http://localhost:8155/process/api/ProcessPension`

Direct local context: `http://localhost:5000/process`

## Calculate pension details

Send a `POST` request through the gateway:

```text
POST http://localhost:8155/process/api/PensionDetail
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

For direct Postman testing, use
`http://localhost:5000/process/api/PensionDetail` instead.

Body:

```json
{
  "aadharNumber": 210034523767,
  "name": "kiriti",
  "dateOfBirth": "1998-07-15",
  "pan": "MBHER12436",
  "pensionType": "self"
}
```

With valid authorization and pensioner data, the service calculates and
returns the pension amount.

## Process pension

Send a `POST` request through the gateway:

```text
POST http://localhost:8155/process/api/ProcessPension
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

For direct Postman testing, use
`http://localhost:5000/process/api/ProcessPension` instead.

Body:

```json
{
  "aadharNumber": 420559429029,
  "pensionAmount": 24400.0,
  "bankCharge": 500
}
```

Expected `ProcessPensionResponse`:

- `processPensionStatusCode: 10` when the bank charge matches the pensioner's
  bank type.
- `processPensionStatusCode: 21` when the bank charge does not match.
- An authorization error when the bearer token is missing or invalid.
- `404` or an Aadhaar-not-found response when the Aadhaar number is unknown.

Examples:

- Private bank and `bankCharge: 550`: status `10`.
- Public bank and `bankCharge: 500`: status `10`.
- A different charge: status `21`.

## Process pension sequence

```mermaid
sequenceDiagram
    actor User
    participant Angular
    participant Gateway as API Gateway
    participant Process as Process Pension
    participant Auth as Authorization
    participant Detail as Pensioner Detail
    participant Disburse as Pension Disbursement

    User->>Angular: Submit pension process request
    Angular->>Gateway: POST /process/api/ProcessPension + JWT
    Gateway->>Process: Forward request and bearer token
    Process->>Auth: Validate JWT through Feign
    Auth-->>Process: true or false

    alt Valid JWT
        Process->>Disburse: POST /disbursePension
        Disburse->>Auth: Validate JWT through Feign
        Auth-->>Disburse: Valid
        Disburse->>Detail: Get pensioner by Aadhaar
        Detail-->>Disburse: Pensioner bank details
        Disburse->>Disburse: Compare bank charge
        Disburse-->>Process: Status 10 or 21
        Process-->>Gateway: Process pension response
        Gateway-->>Angular: JSON response
    else Invalid JWT
        Process-->>Gateway: Authorization error
        Gateway-->>Angular: Authorization error
    end
```

## API documentation

- OpenAPI JSON: `http://localhost:8155/process/v3/api-docs`
- Swagger UI: `http://localhost:8155/process/swagger-ui/index.html`
