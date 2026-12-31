# Pensioner Detail Microservice

[Back to the main project README](../README.md)

## Responsibility

- Stores pensioner records in H2.
- Returns one pensioner by Aadhaar number.
- Returns all pensioner records.
- Calls the Authorization service to validate JWT bearer tokens.

## Eureka configuration

- Application name: `PENSIONER-DETAIL-SERVICE`
- Local port: `6001`
- Registry API: `http://localhost:8155/eureka/apps`

## Run

```shell
mvn spring-boot:run
```

Gateway endpoints:

- `GET http://localhost:8155/pensioner/api/getAllPensioner`
- `GET http://localhost:8155/pensioner/api/PensionerDetailByAadhaar/{aadharNumber}`

Direct local context: `http://localhost:6001/pensioner`

## Get all pensioners

Send a `GET` request with the bearer token:

```text
GET http://localhost:8155/pensioner/api/getAllPensioner
Authorization: Bearer <jwt-token>
```

For direct Postman testing, use
`http://localhost:6001/pensioner/api/getAllPensioner` instead.

A valid token returns a JSON array containing the pensioner records.

## Get a pensioner by Aadhaar number

```text
GET http://localhost:8155/pensioner/api/PensionerDetailByAadhaar/420559429029
Authorization: Bearer <jwt-token>
```

For direct Postman testing, use
`http://localhost:6001/pensioner/api/PensionerDetailByAadhaar/420559429029`
instead.

Expected behavior:

- Valid token and Aadhaar: returns the matching `PensionerDetail`.
- Valid token and unknown Aadhaar: returns `404 Not Found`.
- Missing or invalid token: returns an authorization error.

## API documentation

- OpenAPI JSON: `http://localhost:8155/pensioner/v3/api-docs`
- Swagger UI: `http://localhost:8155/pensioner/swagger-ui/index.html`

## H2 database

- H2 console: `http://localhost:6001/pensioner/db`
- JDBC URL: `jdbc:h2:mem:ipms_db`
