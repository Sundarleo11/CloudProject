package com.pension.gateway;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
class AuthorizationServiceClient {

    private final RestClient restClient;

    AuthorizationServiceClient(
            @Qualifier("loadBalancedAuthorizationRestClientBuilder")
            RestClient.Builder loadBalancedRestClientBuilder) {
        this.restClient = loadBalancedRestClientBuilder.build();
    }

    boolean isAuthorized(String bearerToken) {
        Boolean authorized = restClient.post()
                .uri("http://AUTHORIZATION-SERVICE/auth/api/authorize")
                .header(HttpHeaders.AUTHORIZATION, bearerToken)
                .retrieve()
                .body(Boolean.class);
        return Boolean.TRUE.equals(authorized);
    }
}
