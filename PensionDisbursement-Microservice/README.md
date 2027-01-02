# Pension Disbursement Microservice

[Back to the main project README](../README.md)

## Responsibility

- Validates the bank service charge against the pensioner bank details.
- Returns pension process status code `10` for success or `21` for failure.
- Calls Authorization and Pensioner Detail through Eureka-discovered Feign
  clients.

## Eureka configuration

- Application name: `PENSION-DISBURSEMENT-SERVICE`
- Local port: `7000`
- Registry API: `http://localhost:8155/eureka/apps`

## Run

```shell
mvn spring-boot:run
```

Gateway endpoint:

- `POST http://localhost:8155/disbursement/api/disbursePension`

Direct local context: `http://localhost:7000/disbursement`

## Disburse pension

Send a `POST` request through the gateway:

```text
POST http://localhost:8155/disbursement/api/disbursePension
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

For direct Postman testing, use
`http://localhost:7000/disbursement/api/disbursePension` instead.

Body:

```json
{
  "aadharNumber": 420559429029,
  "pensionAmount": 24400.0,
  "bankCharge": 550
}
```

The service retrieves the pensioner's bank type and compares the bank charge:

- Private bank and `bankCharge: 550`: returns
  `{"processPensionStatusCode":10}`.
- Public bank and `bankCharge: 500`: returns
  `{"processPensionStatusCode":10}`.
- A mismatch: returns `{"processPensionStatusCode":21}`.
- Missing or invalid bearer token: returns an authorization error.
- Unknown Aadhaar: returns `404 Not Found`.

This endpoint is normally called by the Process Pension microservice. It must
not require direct client access in normal application flow.

## API documentation

- OpenAPI JSON: `http://localhost:8155/disbursement/v3/api-docs`
- Swagger UI: `http://localhost:8155/disbursement/swagger-ui/index.html`
