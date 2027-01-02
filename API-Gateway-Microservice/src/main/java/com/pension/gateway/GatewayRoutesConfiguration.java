package com.pension.gateway;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.function.RouterFunction;
import org.springframework.web.servlet.function.ServerResponse;

import static org.springframework.cloud.gateway.server.mvc.filter.CircuitBreakerFilterFunctions.circuitBreaker;
import static org.springframework.cloud.gateway.server.mvc.filter.LoadBalancerFilterFunctions.lb;
import static org.springframework.cloud.gateway.server.mvc.handler.GatewayRouterFunctions.route;
import static org.springframework.cloud.gateway.server.mvc.handler.HandlerFunctions.http;
import static org.springframework.cloud.gateway.server.mvc.predicate.GatewayRequestPredicates.path;

@Configuration(proxyBeanMethods = false)
class GatewayRoutesConfiguration {

    private final GatewayAuthorizationFilter authorizationFilter;

    GatewayRoutesConfiguration(GatewayAuthorizationFilter authorizationFilter) {
        this.authorizationFilter = authorizationFilter;
    }

    @Bean
    RouterFunction<ServerResponse> gatewayRoutes() {
        return route("authorization")
                .route(path("/auth/**"), http())
                .filter(authorizationFilter)
                .filter(circuitBreaker(config -> config
                        .setId("authorizationCircuitBreaker")
                        .setFallbackUri("forward:/fallback/authorization")))
                .filter(lb("AUTHORIZATION-SERVICE"))
                .build()
                .and(route("pension-disbursement")
                        .route(path("/disbursement/**"), http())
                        .filter(authorizationFilter)
                        .filter(circuitBreaker(config -> config
                                .setId("disbursementCircuitBreaker")
                                .setFallbackUri("forward:/fallback/disbursement")))
                        .filter(lb("PENSION-DISBURSEMENT-SERVICE"))
                        .build())
                .and(route("pensioner-details")
                        .route(path("/pensioner/**"), http())
                                .filter(authorizationFilter)
                        .filter(circuitBreaker(config -> config
                                .setId("pensionerCircuitBreaker")
                                .setFallbackUri("forward:/fallback/pensioner")))
                        .filter(lb("PENSIONER-DETAIL-SERVICE"))
                        .build())
                .and(route("process-pension")
                        .route(path("/process/**"), http())
                                .filter(authorizationFilter)
                        .filter(circuitBreaker(config -> config
                                .setId("processPensionCircuitBreaker")
                                .setFallbackUri("forward:/fallback/process")))
                        .filter(lb("PROCESS-PENSION-SERVICE"))
                        .build());
    }
}
