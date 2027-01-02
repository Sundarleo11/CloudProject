package com.pension.gateway;

import jakarta.servlet.RequestDispatcher;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;

@RestController
public class GatewayFallbackController {

    @RequestMapping("/fallback/{service}")
    ResponseEntity<GatewayErrorResponse> fallback(
            @PathVariable String service,
            HttpServletRequest request) {
        Object forwardedPath = request.getAttribute(RequestDispatcher.FORWARD_REQUEST_URI);
        if (!(forwardedPath instanceof String path)) {
            return error(HttpStatus.NOT_FOUND, "NOT_FOUND", "Resource not found", request.getRequestURI());
        }

        return error(
                HttpStatus.SERVICE_UNAVAILABLE,
                "SERVICE_UNAVAILABLE",
                "The " + service + " service is temporarily unavailable",
                path);
    }

    private ResponseEntity<GatewayErrorResponse> error(
            HttpStatus status,
            String code,
            String message,
            String path) {
        return ResponseEntity.status(status).body(
                new GatewayErrorResponse(Instant.now(), status.value(), code, message, path));
    }
}
