# Logging Standards

Logging is essential for API observability, debugging, incident response, and audit trails. This guide lists standardized logging recommendations for Good_APIs.

---

## Principles
- Prefer structured logging (JSON)
- Log both application and infrastructure events
- Include context in every log (request ID, user ID, API endpoint)
- Do not log sensitive/PII data
- Stream logs to centralized systems (ELK, Datadog, etc.)

---

## Log Levels
- DEBUG: Detailed diagnostic info (dev only, never in prod)
- INFO: Routine application events (startup, shutdown, actions)
- WARN: Unexpected conditions not blocking execution
- ERROR: Execution failures (exceptions, downstream outages)
- FATAL: Application crash, unrecoverable failures

---

## Log Format
- Use JSON for data interoperability
- Timestamp (ISO8601 UTC), log level, message, metadata/context

_Example:_
```json
{
  "timestamp": "2025-11-16T19:30:23Z",
  "level": "error",
  "message": "DB connection failed",
  "request_id": "x12345",
  "user_id": "user-003",
  "endpoint": "/api/orders",
  "stack": "..."
}
```

---

## Language-Specific Recommendations
- **Node.js**: Use 'pino', 'winston', or 'bunyan' with automatic child loggers
- **Python**: Use 'structlog' or 'logging' module in JSON mode
- **Go**: Use 'zap' or 'logrus' for structured logs
- **Java**: Use 'Logback' or 'SLF4J' with JSON layout

---

## Best Practices
- Always log errors with stack traces
- Attach request context (ID, user, endpoint)
- Log incoming requests and outgoing responses with minimal payload
- Anonymize/take care of PII (do not log passwords, tokens, sensitive fields)
- Centralize logs (log shipper, cloud logging)

---

## Observability & Monitoring
- Attach trace IDs for distributed tracing (OpenTelemetry)
- Integrate logging with metrics and alerting
- Log health check results, deployment events

---

## References
- [Logging Best Practices](https://12factor.net/logs)
- [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)
