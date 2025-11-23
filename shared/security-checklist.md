# Security Checklist

Before deploying or promoting any API to production, verify each point below has been addressed.

---

## Authentication
- [ ] All endpoints require authentication unless explicitly public
- [ ] Strong password policies and secure password storage (bcrypt or argon2)
- [ ] API keys/tokens are long, random, rotated, and revokeable

---

## Authorization
- [ ] Role-based or attribute-based access applied to all routes
- [ ] No privilege escalation possible (test admin/user boundaries)

---

## Data Handling
- [ ] All user input is validated and sanitized server-side
- [ ] No sensitive info exposed in URLs, logs, or error messages
- [ ] Secure handling of uploads (type/size limits, antivirus if needed)

---

## HTTPS and Transport
- [ ] HTTPS enforced (no HTTP allowed)
- [ ] HSTS headers set
- [ ] Valid TLS certificates (no self-signed in prod)

---

## CORS & Headers
- [ ] CORS is locked down to trusted origins
- [ ] Security headers set: 
    - Content-Security-Policy
    - X-Frame-Options
    - X-XSS-Protection
    - X-Content-Type-Options
    - Referrer-Policy
- [ ] No identifying headers (remove X-Powered-By, Server)

---

## Rate Limiting
- [ ] Per-IP and Per-user rate limits in place
- [ ] 429 error with Retry-After header returned on limit exceeded

---

## Error Handling & Logging
- [ ] Central logging enabled with request context
- [ ] No stack traces or debug info in responses
- [ ] Sensitive data is never logged

---

## Dependencies
- [ ] No known vulnerabilities in dependencies (use npm audit, pip-audit, etc.)
- [ ] Dependency versions pinned
- [ ] Automatic checks (Snyk, Dependabot)

---

## Miscellaneous
- [ ] Health and readiness endpoints available
- [ ] Monitoring, logging, alerting in place
- [ ] Backups and disaster recovery tested

---

Always review [Security Guidelines](../docs/security-guidelines.md) for details and update this checklist as threats evolve.