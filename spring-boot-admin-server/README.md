# Spring Boot Admin Server

A Spring Boot Admin monitoring dashboard for the MeMap microservices ecosystem. This service provides a centralized web-based UI for monitoring and managing all Spring Boot applications in the system.

## Overview

Spring Boot Admin Server acts as a monitoring dashboard that collects and displays health, metrics, and runtime information from all registered Spring Boot client applications. It provides real-time insights into application status, JVM metrics, environment properties, loggers, and more.

## Tech Stack

- **Java 21**
- **Spring Boot 3.5.4**
- **Spring Boot Admin 3.4.4**
- **Spring Security**
- **Spring Web**

## Key Features

- **Application Health Monitoring**: Real-time status tracking of all registered services
- **Metrics Dashboard**: JVM metrics, memory usage, thread counts, and GC statistics
- **Log Level Management**: Dynamically change log levels at runtime
- **Environment Properties**: View application configuration and environment variables
- **Thread Dump & Heap Dump**: Diagnostic tools for troubleshooting
- **HTTP Traces**: Monitor recent HTTP requests and responses
- **Scheduled Tasks**: View and manage scheduled tasks across services

## Project Structure

```
spring-boot-admin-server/
├── src/main/java/com/memap/adminserver/
│   ├── SpringBootAdminServerApplication.java   # Main entry point with @EnableAdminServer
│   └── config/
│       └── SecurityConfig.java                 # Security configuration for admin dashboard
├── src/main/resources/
│   └── application.yml                         # Application configuration
├── Dockerfile                                  # Docker containerization
├── pom.xml                                     # Maven build configuration
└── README.md                                   # This file
```

## Configuration

### Application Properties

| Property | Value | Description |
|----------|-------|-------------|
| `server.port` | `8095` | Port the admin server runs on |
| `spring.application.name` | `spring-boot-admin-server` | Application name for service discovery |
| `logging.level.de.codecentric.boot.admin` | `DEBUG` | Admin server logging level |

### Security Configuration

The security configuration (`SecurityConfig.java`) currently allows all requests without authentication. For production use, consider implementing proper authentication and authorization.

## Getting Started

### Prerequisites

- Java 21 or higher
- Maven 3.6+

### Running Locally

```bash
# Build the project
mvn clean install

# Run the application
mvn spring-boot:run
```

The admin dashboard will be available at: `http://localhost:8095`

### Running with Docker

```bash
# Build the Docker image
docker build -t spring-boot-admin-server .

# Run the container
docker run -p 8095:8095 spring-boot-admin-server
```

## Registering Client Applications

For other Spring Boot services to register with this admin server, they need to include the Spring Boot Admin Client dependency and configure the admin server URL:

```xml
<dependency>
    <groupId>de.codecentric</groupId>
    <artifactId>spring-boot-admin-starter-client</artifactId>
</dependency>
```

```yaml
spring:
  boot:
    admin:
      client:
        url: http://localhost:8095
```

## API Endpoints

The admin server exposes the following endpoints:

| Endpoint | Description |
|----------|-------------|
| `/` | Admin dashboard UI |
| `/instances` | List of registered application instances |
| `/applications` | List of registered applications |

## Monitoring Capabilities

The dashboard provides views for:

- **Wallboard**: Overview of all registered applications and their status
- **Details**: Application-specific information including:
  - Health indicators
  - JVM memory and garbage collection
  - Data sources and connection pools
  - HTTP request mappings
  - Cache statistics
  - Flyway/Liquibase migrations
  - Scheduled tasks

## Build and Test

```bash
# Build without tests
mvn clean package -DskipTests

# Run tests
mvn test

# Build and package
mvn clean install
```

## Production Considerations

- **Authentication**: Implement Spring Security with proper login credentials
- **HTTPS**: Enable SSL/TLS for secure communication
- **Service Discovery**: Integrate with Eureka, Consul, or Kubernetes for automatic service registration
- **Persistence**: Configure persistent storage for application registrations
- **Alerting**: Set up notifications for application status changes

## Troubleshooting

- Ensure client applications can reach the admin server at the configured URL
- Check that `spring.boot.admin.client.url` is correctly set in client applications
- Verify network connectivity and firewall rules on port 8095
- Enable debug logging (`logging.level.de.codecentric.boot.admin=DEBUG`) for detailed diagnostics
