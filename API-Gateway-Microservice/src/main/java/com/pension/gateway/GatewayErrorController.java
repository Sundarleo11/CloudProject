package com.pension.gateway;

import jakarta.servlet.RequestDispatcher;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.boot.web.servlet.error.ErrorController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;

@RestController
public class GatewayErrorController implements ErrorController {

    @RequestMapping("/error")
    ResponseEntity<GatewayErrorResponse> handleError(HttpServletRequest request) {
        Object statusAttribute = request.getAttribute(RequestDispatcher.ERROR_STATUS_CODE);
        int statusCode = statusAttribute instanceof Integer value
                ? value
                : HttpStatus.INTERNAL_SERVER_ERROR.value();
        HttpStatusCode status = HttpStatusCode.valueOf(statusCode);
        Object errorPath = request.getAttribute(RequestDispatcher.ERROR_REQUEST_URI);
        String path = errorPath instanceof String value ? value : request.getRequestURI();

        boolean notFound = statusCode == HttpStatus.NOT_FOUND.value();
        String code = notFound ? "NOT_FOUND" : "REQUEST_FAILED";
        String message = notFound ? "Resource not found" : "Request could not be completed";
        GatewayErrorResponse response = new GatewayErrorResponse(
                Instant.now(), statusCode, code, message, path);
        return ResponseEntity.status(status).body(response);
    }
}
