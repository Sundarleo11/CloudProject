package com.pension.gateway;

import java.time.Instant;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientException;
import org.springframework.web.servlet.function.HandlerFilterFunction;
import org.springframework.web.servlet.function.HandlerFunction;
import org.springframework.web.servlet.function.ServerRequest;
import org.springframework.web.servlet.function.ServerResponse;

@Component
class GatewayAuthorizationFilter implements HandlerFilterFunction<ServerResponse, ServerResponse> {

    private static final Logger LOGGER = LoggerFactory.getLogger(GatewayAuthorizationFilter.class);
    private static final String AUTHENTICATION_PATH = "/auth/api/authenticate";
    private static final String AUTHORIZATION_PATH = "/auth/api/authorize";
    private static final String HEALTH_CHECK_PATH = "/auth/api/health-check";

    private final AuthorizationServiceClient authorizationServiceClient;

    GatewayAuthorizationFilter(AuthorizationServiceClient authorizationServiceClient) {
        this.authorizationServiceClient = authorizationServiceClient;
    }

    @Override
    public ServerResponse filter(ServerRequest request, HandlerFunction<ServerResponse> next) throws Exception {
        String path = request.path();

        if (AUTHORIZATION_PATH.equals(path)) {
            return error(request, HttpStatus.NOT_FOUND, "NOT_FOUND", "Resource not found");
        }

        if (request.method() == HttpMethod.OPTIONS
                || AUTHENTICATION_PATH.equals(path)
                || HEALTH_CHECK_PATH.equals(path)) {
            return next.handle(request);
        }

        String bearerToken = request.headers().firstHeader(HttpHeaders.AUTHORIZATION);
        if (bearerToken == null || !bearerToken.startsWith("Bearer ") || bearerToken.length() == 7) {
            return unauthorized(request);
        }

        try {
            if (!authorizationServiceClient.isAuthorized(bearerToken)) {
                return unauthorized(request);
            }
        } catch (RestClientException | IllegalStateException exception) {
            LOGGER.error("Authorization service could not validate the request", exception);
            return error(
                    request,
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "AUTHORIZATION_UNAVAILABLE",
                    "Authorization service is temporarily unavailable");
        }

        return next.handle(request);
    }

    private ServerResponse unauthorized(ServerRequest request) throws Exception {
        return ServerResponse.status(HttpStatus.UNAUTHORIZED)
                .header(HttpHeaders.WWW_AUTHENTICATE, "Bearer")
                .body(new GatewayErrorResponse(
                        Instant.now(),
                        HttpStatus.UNAUTHORIZED.value(),
                        "UNAUTHORIZED",
                        "A valid Bearer token is required",
                        request.path()));
    }

    private ServerResponse error(
            ServerRequest request,
            HttpStatus status,
            String code,
            String message) throws Exception {
        return ServerResponse.status(status)
                .body(new GatewayErrorResponse(
                        Instant.now(),
                        status.value(),
                        code,
                        message,
                        request.path()));
    }
}
