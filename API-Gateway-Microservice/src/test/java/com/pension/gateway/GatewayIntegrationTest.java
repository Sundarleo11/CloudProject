package com.pension.gateway;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.SpringBootConfiguration;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.net.ServerSocket;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest(classes = ApiGatewayApplication.class, webEnvironment = WebEnvironment.DEFINED_PORT)
class GatewayIntegrationTest {

    private static final int GATEWAY_PORT = findAvailablePort();
    private static final String EUREKA_URL = "http://localhost:" + GATEWAY_PORT + "/eureka/";
    private static final HttpClient HTTP_CLIENT = HttpClient.newHttpClient();
    private static ConfigurableApplicationContext backend;

    @DynamicPropertySource
    static void gatewayProperties(DynamicPropertyRegistry registry) {
        registry.add("server.port", () -> GATEWAY_PORT);
        registry.add("management.server.port", () -> 0);
        registry.add("eureka.client.service-url.defaultZone", () -> EUREKA_URL);
        registry.add("eureka.client.registry-fetch-interval-seconds", () -> 1);
        registry.add("eureka.server.wait-time-in-ms-when-sync-empty", () -> 0);
        registry.add("eureka.server.response-cache-update-interval-ms", () -> 1000);
    }

    @BeforeEach
    void startRegisteredBackend() {
        backend = new SpringApplicationBuilder(DiscoveryTestBackend.class)
                .web(WebApplicationType.SERVLET)
                .run(
                        "--server.port=0",
                        "--management.server.port=0",
                        "--spring.application.name=PROCESS-PENSION-SERVICE",
                        "--eureka.client.service-url.defaultZone=" + EUREKA_URL,
                        "--eureka.client.register-with-eureka=true",
                        "--eureka.client.fetch-registry=false",
                        "--eureka.client.jersey.enabled=false",
                        "--eureka.client.restclient.enabled=true",
                        "--eureka.client.initial-instance-info-replication-interval-seconds=1",
                        "--eureka.instance.prefer-ip-address=true");
    }

    @AfterEach
    void stopRegisteredBackend() {
        if (backend != null) {
            backend.close();
        }
    }

    @Test
    void discoversRegisteredServiceAndRoutesRequest() throws Exception {
        HttpResponse<String> response = awaitResponse("/process/integration-test", 200);

        assertEquals(200, response.statusCode());
        assertTrue(response.body().contains("registered-process-service"));
    }

    @Test
    void returnsConsistentJsonWhenServiceIsUnavailable() throws Exception {
        HttpResponse<String> response = get("/auth/integration-test");

        assertEquals(503, response.statusCode());
        assertTrue(response.body().contains("\"status\":503"));
        assertTrue(response.body().contains("\"code\":\"SERVICE_UNAVAILABLE\""));
        assertTrue(response.body().contains("\"path\":\"/auth/integration-test\""));
    }

    @Test
    void returnsConsistentJsonForUnknownRoutes() throws Exception {
        HttpResponse<String> response = get("/not-a-route");

        assertEquals(404, response.statusCode());
        assertTrue(response.body().contains("\"status\":404"));
        assertTrue(response.body().contains("\"code\":\"NOT_FOUND\""));
    }

    private static HttpResponse<String> awaitResponse(String path, int expectedStatus) throws Exception {
        long deadline = System.nanoTime() + Duration.ofSeconds(30).toNanos();
        HttpResponse<String> response = null;
        while (System.nanoTime() < deadline) {
            response = get(path);
            if (response.statusCode() == expectedStatus) {
                return response;
            }
            Thread.sleep(250);
        }
        return response;
    }

    private static HttpResponse<String> get(String path) throws Exception {
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create("http://localhost:" + GATEWAY_PORT + path))
                .timeout(Duration.ofSeconds(5))
                .GET()
                .build();
        return HTTP_CLIENT.send(request, HttpResponse.BodyHandlers.ofString());
    }

    private static int findAvailablePort() {
        try (ServerSocket socket = new ServerSocket(0)) {
            return socket.getLocalPort();
        } catch (IOException exception) {
            throw new IllegalStateException("Could not allocate a test port", exception);
        }
    }

    @SpringBootConfiguration
    @EnableAutoConfiguration
    @RestController
    static class DiscoveryTestBackend {
        @GetMapping("/process/integration-test")
        String processRequest() {
            return "registered-process-service";
        }
    }
}
