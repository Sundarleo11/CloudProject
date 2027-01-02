FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /workspace
COPY PensionDisbursement-Microservice/pom.xml .
COPY PensionDisbursement-Microservice/src ./src
RUN mvn -B -DskipTests package

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /workspace/target/PensionDisbursement-Microservice-0.0.1-SNAPSHOT.war app.war
EXPOSE 7000
ENTRYPOINT ["java", "-jar", "/app/app.war"]
