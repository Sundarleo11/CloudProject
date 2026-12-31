FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /workspace
COPY API-Gateway-Microservice/pom.xml .
COPY API-Gateway-Microservice/src ./src
RUN mvn -B -DskipTests package

FROM eclipse-temurin:17-jre
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=build /workspace/target/API-Gateway-Microservice-0.0.1-SNAPSHOT.jar app.jar
EXPOSE 8155
HEALTHCHECK --interval=10s --timeout=3s --start-period=20s --retries=12 \
    CMD curl --fail --silent http://localhost:8156/actuator/health || exit 1
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
