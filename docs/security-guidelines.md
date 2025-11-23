# Security Guidelines

This document provides comprehensive security guidelines for API design and development.

## Core Principles
- **Principle of Least Privilege**: Restrict access rights for users and services to the minimum necessary.
- **Defense in Depth**: Layer security across application, data, and infrastructure.
- **Fail Safe Defaults**: Deny by default unless explicitly permitted.
- **Regular Auditing**: Continuously review and update security controls.

---

## Authentication
- Use stateless tokens (JWT, OAuth2) for APIs
- Secure secrets (API keys, tokens) in environment variables or vault
- Implement multi-factor authentication for sensitive endpoints
- Rotate credentials periodically

---

## Authorization
- Prefer role-based access control (RBAC)
- Enforce context-sensitive permissions (ABAC where needed)
- Check authorization on every API route

---

## Input Validation & Sanitization
- Consistently validate payloads (type, length, format)
- Sanitize user input to prevent SQL injection/XSS
- Whitelist allowed fields, avoid blacklisting

---

## API Design
- Use HTTPS/TLS everywhere (force HTTPS, HSTS headers)
- Implement and test CORS appropriately
- Limit payload/body sizes
- Prefer POST/PUT/PATCH for mutations, GET for queries (RESTful conventions)
- Avoid exposing sensitive data in URLs or responses

---

## Protection Mechanisms
- Throttle requests and enforce rate limiting (per IP, user, token)
- Implement circuit breakers and retries for reliability
- Use CAPTCHAs or honeypots on public endpoints

---

## Security Headers
- Set Content-Security-Policy, X-Frame-Options, X-XSS-Protection, X-Content-Type-Options
- Remove fingerprinting headers (Server, X-Powered-By)

---

## Error Handling
- Never leak stack traces or sensitive details in API errors
- Log errors securely and monitor for abuse patterns

---

## Secure Deployment
- Update dependencies regularly
- Pin dependency versions
- Automate security scans (Snyk, OWASP Dependency Check)
- Isolate secrets and credentials

---

## Testing & Auditing
- Write security-focused tests for authentication/authorization flows
- Regularly run vulnerability scans (OWASP, static analysis)
- Perform penetration tests for critical apps

---

## Libraries & Tools (per stack)
- Node.js: helmet, express-rate-limit, jsonwebtoken
- Python: python-jose, pydantic, fastapi-security, flask-talisman
- Go: jwt-go, go-validator, gorilla/csrf
- Java: Spring Security, JWT, Apache Shiro

---

## Reference Links
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OAuth2 Best Practices](https://www.oauth.com/oauth2-servers/best-practices/)
- [JWT Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html)
- [Secure REST API Guide](https://restfulapi.net/security-essentials/)

---

For a step-by-step deployment checklist, see our [security checklist](../shared/security-checklist.md).
