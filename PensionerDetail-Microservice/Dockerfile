FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /workspace
COPY PensionerDetail-Microservice/pom.xml .
COPY PensionerDetail-Microservice/src ./src
RUN mvn -B -DskipTests package

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /workspace/target/PensionerDetail-Microservice-0.0.1-SNAPSHOT.war app.war
EXPOSE 6001
ENTRYPOINT ["java", "-jar", "/app/app.war"]
