# Stage 1: build the React frontend
FROM node:20-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
# Baked in at build time so the app calls the API on the same origin
ENV REACT_APP_API_URL=/api
RUN npm run build

# Stage 2: build the Spring Boot backend, embedding the frontend build
# into src/main/resources/static so it gets packaged into the jar
FROM maven:3.9.5-eclipse-temurin-17 AS backend-build
WORKDIR /app
COPY backend/pom.xml .
RUN mvn dependency:go-offline -q
COPY backend/src ./src
COPY --from=frontend-build /app/frontend/build ./src/main/resources/static
RUN mvn package -DskipTests -q

# Stage 3: run the single combined jar
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=backend-build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "-Dspring.profiles.active=prod", "app.jar"]