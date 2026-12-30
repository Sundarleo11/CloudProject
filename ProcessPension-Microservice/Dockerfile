FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /workspace
COPY ProcessPension-Microservice/pom.xml .
COPY ProcessPension-Microservice/src ./src
RUN mvn -B -DskipTests package

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /workspace/target/ProcessPension-Microservice-0.0.1-SNAPSHOT.war app.war
EXPOSE 5000
ENTRYPOINT ["java", "-jar", "/app/app.war"]
