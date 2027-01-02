package com.pension.gateway;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class AuthorizationServiceClientTest {

    private MockRestServiceServer server;
    private AuthorizationServiceClient authorizationServiceClient;

    @BeforeEach
    void setUp() {
        RestClient.Builder builder = RestClient.builder();
        server = MockRestServiceServer.bindTo(builder).build();
        authorizationServiceClient = new AuthorizationServiceClient(builder);
    }

    @Test
    void postsBearerTokenToAuthorizationEndpointIncludingServiceContextPath() {
        server.expect(request -> {
                    assertEquals("/auth/api/authorize", request.getURI().getPath());
                })
                .andExpect(method(HttpMethod.POST))
                .andExpect(header("Authorization", "Bearer test-token"))
                .andRespond(withSuccess("true", MediaType.APPLICATION_JSON));

        assertTrue(authorizationServiceClient.isAuthorized("Bearer test-token"));
        server.verify();
    }
}
