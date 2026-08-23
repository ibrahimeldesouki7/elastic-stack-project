# 🔍 Elastic Stack & APM Observability on Kubernetes (ECK)

[![Elasticsearch](https://img.shields.io/badge/Elasticsearch-8.15.0-005571?style=for-the-badge&logo=elasticsearch&logoColor=white)](https://www.elastic.co/elasticsearch)
[![Kibana](https://img.shields.io/badge/Kibana-8.15.0-E8478C?style=for-the-badge&logo=kibana&logoColor=white)](https://www.elastic.co/kibana)
[![Elastic APM](https://img.shields.io/badge/Elastic_APM-Tracing-005571?style=for-the-badge&logo=elastic&logoColor=white)](https://www.elastic.co/observability/application-performance-monitoring)
[![ECK Operator](https://img.shields.io/badge/ECK_Operator-Kubernetes-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white)](https://www.elastic.co/guide/en/cloud-on-k8s/current/index.html)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-Java_8-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Node.js](https://img.shields.io/badge/Node.js-elastic--apm--node-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![GitLab CI/CD](https://img.shields.io/badge/GitLab_CI%2FCD-Ready-FC6D26?style=for-the-badge&logo=gitlab&logoColor=white)](https://docs.gitlab.com/ee/ci/)

An enterprise-grade **Observability, Distributed Tracing, and Centralized Logging Platform** deployed on Kubernetes using **Elastic Cloud on Kubernetes (ECK Operator)**, **Elasticsearch 8.15.0**, **Kibana**, **APM Server**, and instrumented multi-language microservices (**Java Spring Boot** and **Node.js Express**).

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Architecture & Distributed Tracing Flow](#-architecture--distributed-tracing-flow)
- [Technologies & Tools Matrix](#-technologies--tools-matrix)
- [Repository Structure](#-repository-structure)
- [ECK Operator Custom Resources (CRDs)](#-eck-operator-custom-resources-crds)
  - [1. Elasticsearch Cluster](#1-elasticsearch-cluster)
  - [2. Kibana & Ingress Routing](#2-kibana--ingress-routing)
  - [3. Elastic APM Server](#3-elastic-apm-server)
- [Application APM Instrumentation](#-application-apm-instrumentation)
  - [Java Spring Boot Application](#java-spring-boot-application)
  - [Node.js Express Application](#nodejs-express-application)
- [Structured JSON Logging](#-structured-json-logging)
- [Step-by-Step Deployment Guide](#-step-by-step-deployment-guide)
- [GitLab CI/CD Pipeline Automation](#-gitlab-cicd-pipeline-automation)
- [Security, Tokens & Hardening](#-security-tokens--hardening)
- [Troubleshooting & Diagnostics](#-troubleshooting--diagnostics)
- [License](#-license)

---

## 💡 Overview

Distributed microservices architectures require unified telemetry across **Logs**, **Metrics**, and **Traces** to quickly diagnose bottlenecks, identify error root causes, and monitor service dependencies.

This repository implements a fully automated, Kubernetes-native Elastic Stack architecture:
- **Elastic Cloud on Kubernetes (ECK):** Manages the full lifecycle of Elasticsearch, Kibana, and APM Server via official Elastic Custom Resource Definitions (CRDs).
- **End-to-End Distributed Tracing:** Ingests transaction spans, latency breakdowns, and error stack traces from instrumented microservices into APM Server and Elasticsearch.
- **Microservices Telemetry:**
  - **Java Spring Boot:** Uses the official Elastic APM Java Agent (`elastic-apm-agent-1.37.0.jar`) with JVM bytecode instrumentation and Logstash JSON Logback encoding.
  - **Node.js Express:** Implements the `elastic-apm-node` SDK initialized at process startup alongside high-performance `pino` structured logging.
- **Secure Token-Based Authentication:** Manages APM ingestion authentication using Kubernetes Secrets (`quickstart-apm-token`).
- **Ingress Traffic Management:** Exposes Kibana through Nginx Ingress at `kibana.local` for developer dashboard access.

---

## 🏗 Architecture & Distributed Tracing Flow

```mermaid
flowchart TD
    subgraph Clients ["End Users & Traffic"]
        User["Web Browser / API Client"]
    end

    subgraph IngressLayer ["Ingress & Gateway"]
        K8sIngress["Nginx Ingress Controller\n(kibana.local)"]
    end

    subgraph AppWorkloads ["Kubernetes Workloads (Namespace: default)"]
        JavaApp["☕ Java Spring Boot App\n- Port: 8080\n- Agent: elastic-apm-agent.jar\n- JSON Logback"]
        NodeApp["🟢 Node.js Express App\n- Port: 3000\n- Agent: elastic-apm-node\n- Pino JSON Logger"]
        SecretToken["🔑 K8s Secret: quickstart-apm-token\n(ELASTIC_APM_SECRET_TOKEN)"]
    end

    subgraph ElasticSystem ["Elastic Cloud on K8s (Namespace: elastic-system)"]
        APM["🚀 Elastic APM Server v8.15.0\n(quickstart-apm-http:8200)"]
        ES["💾 Elasticsearch Cluster v8.15.0\n(Single-Node, 5Gi PVC, JVM: 1G)"]
        KB["📊 Kibana Dashboard v8.15.0\n(quickstart-kb-http:5601)"]
    end

    %% Ingress Flow
    User -->|HTTP GET kibana.local| K8sIngress
    K8sIngress -->|Proxy port 5601| KB

    %% Secret Injection
    SecretToken -.->|Injects Token| JavaApp
    SecretToken -.->|Injects Token| NodeApp

    %% APM Tracing Flow
    JavaApp -->|Sends Traces & Spans :8200| APM
    NodeApp -->|Sends Traces & Spans :8200| APM

    %% Core Data Flow
    APM -->|Ingests Documents| ES
    KB -->|Queries Indexes & Renders APM Views| ES
```

---

## 🛠 Technologies & Tools Matrix

| Category | Technology / Tool | Version / Scope | Role & Purpose in Project |
| :--- | :--- | :--- | :--- |
| **Storage & Search** | **[Elasticsearch](https://www.elastic.co/elasticsearch)** | `8.15.0` | Distributed search and analytics engine storing APM transactions, traces, and application logs. |
| **Visualization** | **[Kibana](https://www.elastic.co/kibana)** | `8.15.0` | Centralized visualization platform with dedicated APM, Service Maps, and Log Discover UI. |
| **APM Ingestion** | **[Elastic APM Server](https://www.elastic.co/apm)** | `8.15.0` | Receives trace data from agents, validates secret tokens, and indexes into Elasticsearch. |
| **Kubernetes Operator** | **[ECK Operator](https://www.elastic.co/guide/en/cloud-on-k8s/current/index.html)** | `v2.x` | Manages automated provisioning, scaling, configuration, and rolling upgrades of Elastic resources. |
| **Java APM Agent** | **[elastic-apm-agent](https://www.elastic.co/guide/en/apm/agent/java/current/index.html)** | `1.37.0` | JVM agent for automatic bytecode instrumentation of Spring Boot requests, queries, and exceptions. |
| **Node.js APM Agent** | **[elastic-apm-node](https://www.elastic.co/guide/en/apm/agent/nodejs/current/index.html)** | `4.15.0` | Node.js agent capturing incoming HTTP transactions, outgoing requests, and error traces. |
| **Java Framework** | **[Spring Boot](https://spring.io/)** | `2.2.2.RELEASE / Java 8` | Backend REST API service. |
| **Java Logging** | **[Logstash Logback Encoder](https://github.com/logfellow/logstash-logback-encoder)** | `5.2` | Emits structured JSON logs containing timestamp, class, log level, thread, and stack traces. |
| **Node.js Logging** | **[Pino](https://getpino.io/)** | `6.3.1` | Ultra-fast, low-overhead JSON logger formatting standard output for log aggregators. |
| **Orchestration** | **[Kubernetes](https://kubernetes.io/)** | `1.28+` | Target container platform hosting all Elastic and application workloads. |
| **Ingress** | **[Nginx Ingress](https://kubernetes.github.io/ingress-nginx/)** | `networking.k8s.io/v1` | Reverse proxy routing `kibana.local` traffic to Kibana service. |

---

## 📂 Repository Structure

```text
15.elastic_stack/
├── apm-secret.yaml           # Kubernetes Secret containing the APM Server authorization token
├── apm-server.yaml           # ECK ApmServer Custom Resource definition (v8.15.0)
├── elasticsearch.yaml        # ECK Elasticsearch Custom Resource definition (v8.15.0, PVC, Perms)
├── kibana.yaml               # ECK Kibana Custom Resource definition (v8.15.0, X-Pack encryption)
├── kibana-ingress.yaml       # Kubernetes Ingress routing kibana.local to quickstart-kb-http
├── .gitignore                # Professional gitignore excluding build outputs, JARs, secrets
├── README.md                 # Complete GitLab documentation
├── java-app/                 # Java Spring Boot Microservice with Elastic APM Agent
│   ├── build.gradle          # Gradle build script with Logstash Logback encoder
│   ├── Dockerfile            # Container build with Java agent download & JVM flags
│   ├── deployment.yaml       # K8s Deployment & Service injecting APM Secret Token
│   ├── README.md             # Java service build and container run instructions
│   └── src/
│       └── main/
│           ├── java/com/example/App.java        # Spring Boot main class generating error traces
│           └── resources/logback.xml            # Logstash JSON structured logging configuration
└── node-app/                 # Node.js Express Microservice with elastic-apm-node
    ├── Dockerfile            # Node.js Alpine container definition
    ├── deployment.yaml       # K8s Deployment & Service injecting APM env variables
    ├── package.json          # Express, Pino, and elastic-apm-node dependencies
    ├── Readme.md             # Node.js service run guide
    └── app/
        └── server.js         # Express server initializing elastic-apm-node and Pino logger
```

---

## ⚙️ ECK Operator Custom Resources (CRDs)

---

### 1. Elasticsearch Cluster
📁 **File:** [`elasticsearch.yaml`](file:///e:/DevOps_projects/15.elastic_stack/elasticsearch.yaml)

Deploys a standalone Elasticsearch node managed by ECK in `elastic-system`:
```yaml
apiVersion: elasticsearch.k8s.elastic.co/v1
kind: Elasticsearch
metadata:
  name: quickstart
  namespace: elastic-system
spec:
  version: 8.15.0
  nodeSets:
    - name: default
      count: 1
      podTemplate:
        spec:
          securityContext:
            fsGroup: 1000
            runAsUser: 1000
            runAsGroup: 1000
          initContainers:
            - name: fix-perms
              image: busybox:1.36
              command: ["sh", "-c", "chown -R 1000:1000 /usr/share/elasticsearch/data && chmod -R 0750 /usr/share/elasticsearch/data"]
              securityContext:
                runAsUser: 0
              volumeMounts:
                - name: elasticsearch-data
                  mountPath: /usr/share/elasticsearch/data
          containers:
            - name: elasticsearch
              resources:
                requests:
                  memory: 2Gi
                limits:
                  memory: 2Gi
              env:
                - name: ES_JAVA_OPTS
                  value: "-Xms1g -Xmx1g"
      volumeClaimTemplates:
        - metadata:
            name: elasticsearch-data
          spec:
            accessModes: ["ReadWriteOnce"]
            resources:
              requests:
                storage: 5Gi
```
- **Permission Fix InitContainer:** Ensures the persistent volume directory `/usr/share/elasticsearch/data` has correct UID `1000` ownership.
- **Memory Allocation:** Pins JVM heap to `1GB` (`-Xms1g -Xmx1g`) within a `2Gi` container memory limit.

---

### 2. Kibana & Ingress Routing
📁 **Files:** [`kibana.yaml`](file:///e:/DevOps_projects/15.elastic_stack/kibana.yaml) & [`kibana-ingress.yaml`](file:///e:/DevOps_projects/15.elastic_stack/kibana-ingress.yaml)

- Links automatically to Elasticsearch via `elasticsearchRef: name: quickstart`.
- Configures X-Pack encryption keys for security, saved objects, and reporting.
- Exposes port `5601` via Nginx Ingress for host `kibana.local`:
```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: kibana-ingress
  namespace: elastic-system
  annotations:
    nginx.ingress.kubernetes.io/ssl-redirect: "false"
spec:
  rules:
    - host: kibana.local
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: quickstart-kb-http
                port:
                  number: 5601
```

---

### 3. Elastic APM Server
📁 **File:** [`apm-server.yaml`](file:///e:/DevOps_projects/15.elastic_stack/apm-server.yaml)

- Links to Elasticsearch (`elasticsearchRef: quickstart`) and Kibana (`kibanaRef: quickstart`).
- Exposes plain HTTP on internal port `8200` (`selfSignedCertificate: disabled: true`) for lightweight in-cluster telemetry transport.
- Accessible across namespaces via DNS: `http://quickstart-apm-http.elastic-system.svc:8200`.

---

## 🧩 Application APM Instrumentation

---

### Java Spring Boot Application
📁 **Directory:** [`java-app/`](file:///e:/DevOps_projects/15.elastic_stack/java-app)

#### 1. Dockerfile Instrumentation
The Dockerfile downloads the official Elastic APM agent directly into `/usr/app/elastic-apm-agent.jar`:
```dockerfile
FROM eclipse-temurin:8-jre
WORKDIR /usr/app
COPY ./build/libs/java-app-1.0-SNAPSHOT.jar ./java-app.jar
RUN curl -L -o elastic-apm-agent.jar https://repo1.maven.org/maven2/co/elastic/apm/elastic-apm-agent/1.37.0/elastic-apm-agent-1.37.0.jar
```

#### 2. Kubernetes Deployment (`deployment.yaml`)
Injects JVM arguments and references the secret token from `quickstart-apm-token`:
```yaml
env:
  - name: ELASTIC_APM_SECRET_TOKEN
    valueFrom:
      secretKeyRef:
        name: quickstart-apm-token
        key: secret-token
command: ["java"]
args:
  - "-javaagent:/usr/app/elastic-apm-agent.jar"
  - "-Delastic.apm.service_name=java-app"
  - "-Delastic.apm.server_urls=http://quickstart-apm-http.elastic-system.svc:8200"
  - "-Delastic.apm.secret_token=$(ELASTIC_APM_SECRET_TOKEN)"
  - "-Delastic.apm.environment=k8s"
  - "-Delastic.apm.application_packages=com.example"
  - "-jar"
  - "java-app.jar"
```

---

### Node.js Express Application
📁 **Directory:** [`node-app/`](file:///e:/DevOps_projects/15.elastic_stack/node-app)

#### 1. Agent Initialization (`app/server.js`)
The `elastic-apm-node` agent is imported and initialized **before** any other module:
```javascript
require('elastic-apm-node').start({
  serviceName: process.env.ELASTIC_APM_SERVICE_NAME || 'node-app',
  serverUrl: process.env.ELASTIC_APM_SERVER_URL || 'http://quickstart-apm-http.elastic-system.svc:8200',
  secretToken: process.env.ELASTIC_APM_SECRET_TOKEN,
  environment: process.env.ELASTIC_APM_ENVIRONMENT || 'production'
});

const express = require('express');
const pino = require('pino');
const app = express();
```

#### 2. Kubernetes Deployment (`deployment.yaml`)
```yaml
env:
  - name: ELASTIC_APM_SERVICE_NAME
    value: "node-app"
  - name: ELASTIC_APM_SERVER_URL
    value: "http://quickstart-apm-http.elastic-system.svc:8200"
  - name: ELASTIC_APM_SECRET_TOKEN
    valueFrom:
      secretKeyRef:
        name: quickstart-apm-token
        key: secret-token
  - name: ELASTIC_APM_ENVIRONMENT
    value: "production"
```

---

## 📜 Structured JSON Logging

Both applications emit production-grade **structured JSON logs** to stdout, enabling automated log ingestion and parsing.

### 1. Java Logback (`java-app/src/main/resources/logback.xml`)
Uses `LoggingEventCompositeJsonEncoder` producing JSON records:
```json
{
  "app": "java-app",
  "time": "2026-08-24T00:55:00.123Z",
  "logger": "com.example.App",
  "level": "ERROR",
  "class": "com.example.App",
  "method": "init",
  "line": "29",
  "thread": "main",
  "msg": "Error occurred!",
  "stack": "java.lang.NullPointerException: Ooh noes! Something bad happened..."
}
```

### 2. Node.js Pino Logger (`node-app/app/server.js`)
```json
{
  "level": 30,
  "time": "2026-08-24T00:55:00.456Z",
  "pid": 1,
  "hostname": "node-app-7b8f9c-xyz",
  "msg": "Handling GET /"
}
```

---

## 🚀 Step-by-Step Deployment Guide

### Step 1: Install Elastic Cloud on Kubernetes (ECK) Operator
```bash
# Install ECK CRDs and operator in default namespace
kubectl apply -f https://download.elastic.co/downloads/eck/2.14.0/crds.yaml
kubectl apply -f https://download.elastic.co/downloads/eck/2.14.0/operator.yaml

# Create dedicated namespace
kubectl create namespace elastic-system
```

### Step 2: Deploy Elasticsearch, Kibana, and Ingress
```bash
# Deploy Elasticsearch cluster
kubectl apply -f elasticsearch.yaml

# Deploy Kibana
kubectl apply -f kibana.yaml

# Deploy Kibana Ingress
kubectl apply -f kibana-ingress.yaml
```

### Step 3: Deploy APM Server and Secret Token
```bash
# Deploy APM Server
kubectl apply -f apm-server.yaml

# Deploy APM authorization Secret in the default namespace
kubectl apply -f apm-secret.yaml
```

### Step 4: Retrieve Default `elastic` Superuser Password
```bash
PASSWORD=$(kubectl get secret quickstart-es-elastic-user -n elastic-system -o go-template='{{.data.elastic | base64decode}}')
echo "Elasticsearch Password: $PASSWORD"
```

### Step 5: Deploy Instrumented Applications
```bash
# Deploy Java Spring Boot Microservice
kubectl apply -f java-app/deployment.yaml

# Deploy Node.js Express Microservice
kubectl apply -f node-app/deployment.yaml
```

### Step 6: Access Kibana & APM Dashboard
1. Add `kibana.local` to your local `/etc/hosts` or `C:\Windows\System32\drivers\etc\hosts`:
   ```text
   <K8S_INGRESS_IP_OR_MINIKUBE_IP> kibana.local
   ```
2. Navigate to `http://kibana.local` in your browser.
3. Login with username `elastic` and the retrieved password.
4. Go to **Observability > APM** to inspect service traces, throughput, latency percentiles, and error traces.

---

## 🦊 GitLab CI/CD Pipeline Automation

Add the following `.gitlab-ci.yml` to automate builds, container packaging, and deployment:

```yaml
stages:
  - build
  - containerize
  - deploy

variables:
  DOCKER_DRIVER: overlay2

# Build Java Application with Gradle
build-java:
  stage: build
  image: gradle:7.5-jdk8
  script:
    - cd java-app
    - ./gradlew clean build -x test
  artifacts:
    paths:
      - java-app/build/libs/*.jar
    expire_in: 1 hour

# Containerize Microservices
build-images:
  stage: containerize
  image: docker:24
  services:
    - docker:24-dind
  before_script:
    - echo "$REGISTRY_PASSWORD" | docker login -u "$REGISTRY_USER" --password-stdin
  script:
    - docker build -t $REGISTRY_USER/demo-app:java-apm java-app/
    - docker build -t $REGISTRY_USER/demo-app:node-apm node-app/
    - docker push $REGISTRY_USER/demo-app:java-apm
    - docker push $REGISTRY_USER/demo-app:node-apm

# Deploy to Kubernetes
deploy-elastic-stack:
  stage: deploy
  image: dtzar/helm-kubectl:latest
  script:
    - kubectl apply -f elasticsearch.yaml
    - kubectl apply -f kibana.yaml
    - kubectl apply -f kibana-ingress.yaml
    - kubectl apply -f apm-server.yaml
    - kubectl apply -f apm-secret.yaml
    - kubectl apply -f java-app/deployment.yaml
    - kubectl apply -f node-app/deployment.yaml
  rules:
    - if: '$CI_COMMIT_BRANCH == "main"'
      when: manual
```

---

## 🔒 Security, Tokens & Hardening

1. **APM Secret Tokens:** Always enforce secret tokens (`secret-token`) on the APM Server to prevent unauthorized telemetry injection.
2. **Encrypted Saved Objects:** The Kibana configuration contains predefined X-Pack encryption keys (`xpack.security.encryptionKey`, `xpack.encryptedSavedObjects.encryptionKey`). In production, store these in Kubernetes Secrets.
3. **Resource Limits & JVM Tuning:** The Elasticsearch cluster is configured with JVM heap `-Xms1g -Xmx1g` inside a `2Gi` container. In production multi-node clusters, allocate $50\%$ of container memory to JVM heap (up to 31GB).

---

## 🩺 Troubleshooting & Diagnostics

### 1. Elasticsearch Pod in `CrashLoopBackOff` or Permission Denied
- **Cause:** Incorrect file ownership on the mounted volume.
- **Solution:** Verify the `initContainers: fix-perms` block runs `chown -R 1000:1000 /usr/share/elasticsearch/data`.

### 2. Applications Cannot Connect to APM Server
- **Cause:** Namespace DNS resolution failure or incorrect port.
- **Solution:** Check that applications target the fully qualified service DNS name:
  `http://quickstart-apm-http.elastic-system.svc:8200`

### 3. APM Agent Rejects Secret Token (HTTP 401)
- **Check APM Token Secret:**
  ```bash
  kubectl get secret quickstart-apm-token -n default -o jsonpath='{.data.secret-token}' | base64 -d
  ```

---

## 👥 Authors & Maintainers

- **DevOps & Observability Team**
- **Project:** Elastic Cloud on Kubernetes (ECK) APM & Tracing Suite

---

## 📄 License

This project is licensed under the [Apache 2.0 License](https://www.apache.org/licenses/LICENSE-2.0). Elasticsearch and Kibana are trademarks of Elasticsearch B.V.
