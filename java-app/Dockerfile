FROM eclipse-temurin:8-jre

# Expose the app port
EXPOSE 8080

# Create app directory
WORKDIR /usr/app

# Copy your application JAR
COPY ./build/libs/java-app-1.0-SNAPSHOT.jar ./java-app.jar

# Download Elastic APM agent directly into /usr/app
RUN curl -L -o elastic-apm-agent.jar https://repo1.maven.org/maven2/co/elastic/apm/elastic-apm-agent/1.37.0/elastic-apm-agent-1.37.0.jar

# Run the Java application with Elastic APM Java agent enabled
CMD ["java", \
     "-javaagent:/usr/app/elastic-apm-agent.jar", \
     "-Delastic.apm.service_name=java-app", \
     "-Delastic.apm.server_urls=http://quickstart-apm-http.elastic-system.svc:8200", \
     "-Delastic.apm.environment=k8s", \
     "-Delastic.apm.application_packages=com.example", \
     "-jar", "java-app.jar"]
