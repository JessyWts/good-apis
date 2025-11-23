# Error Handling Patterns

Consistent error handling is crucial for robust APIs. This guide proposes standardized patterns to make errors predictable, easy to debug, and safe.

---

## Key Principles
- Use consistent error schemas across APIs
- Avoid leaking sensitive internal info in error responses
- Log all errors for diagnosis and auditing
- Surface actionable, developer-friendly messages

---

## Standard API Error Schema
- HTTP Status Code (int)
- Error Code (string, unique for type)
- Message (string, user/developer-friendly)
- Details (optional, array or object for extra info)

_Example (REST):_
```json
{
  "status": 400,
  "error": "ERR_INVALID_INPUT",
  "message": "Invalid input data",
  "details": {
    "field": "email",
    "reason": "Must be a valid email address"
  }
}
```

---

## HTTP Status Codes

### Success Responses
- **200 OK**: General success. Request succeeded and response body contains the result.
- **201 Created**: Resource created successfully (typically response to POST request).
- **204 No Content**: Success with no response body (typically response to DELETE or PATCH request).

### Client Error Responses
- **400 Bad Request**: Client-side validation error. Request body is malformed or invalid.
- **401 Unauthorized**: Not authenticated. Token is missing, invalid, or expired.
- **403 Forbidden**: Authenticated but not authorized to access this resource.
- **404 Not Found**: Requested resource does not exist.
- **429 Too Many Requests**: Rate limit exceeded. Client is making too many requests.

### Server Error Responses
- **500 Internal Server Error**: Unhandled server exception. Should be avoided; prefer specific 5xx codes.
- **502 Bad Gateway**: Invalid response from upstream service.
- **503 Service Unavailable**: Server temporarily unavailable (maintenance, overload).
- **504 Gateway Timeout**: Upstream service did not respond in time.

---

## Error Classification

### Client Errors (4xx)
- **Validation Errors**: Provide detailed field feedback with actionable corrections
- **Authentication Errors**: Use 401 precisely when credentials are missing or invalid
- **Authorization Errors**: Use 403 when user lacks permission (not 401)
- **Not Found**: Use 404 when resource does not exist

### Server Errors (5xx)
- Log complete stack traces for debugging (not exposed to clients)
- Provide generic error message to client
- Include a request ID for support tracking
- Alert monitoring systems immediately

---

## Error Response Structure

Ensure consistency across all error responses:

```json
{
  "status": 400,
  "error": "ERR_VALIDATION_FAILED",
  "message": "Request validation failed",
  "request_id": "req-12345-abcde",
  "timestamp": "2025-11-16T19:30:23Z",
  "details": {
    "field": "email",
    "reason": "Invalid email format",
    "received": "not-an-email"
  }
}
```

Fields explanation:
- `status`: HTTP status code (integer)
- `error`: Machine-readable error code (uppercase with underscores)
- `message`: Human-readable message
- `request_id`: Unique identifier for tracing
- `timestamp`: ISO8601 UTC timestamp
- `details`: Additional context (optional, varies by error type)

---

## Language-Specific Patterns

### Node.js / Express
```javascript
// Custom error class
class APIError extends Error {
  constructor(status, code, message, details = null) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

// Error middleware
app.use((err, req, res, next) => {
  if (err instanceof APIError) {
    res.status(err.status).json({
      status: err.status,
      error: err.code,
      message: err.message,
      request_id: req.id,
      details: err.details
    });
  } else {
    res.status(500).json({
      status: 500,
      error: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred",
      request_id: req.id
    });
  }
});
```

### Python / FastAPI
```python
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse

class APIError(HTTPException):
    def __init__(self, status_code: int, error_code: str, message: str, details: dict = None):
        self.status_code = status_code
        self.error_code = error_code
        self.message = message
        self.details = details

@app.exception_handler(APIError)
async def api_error_handler(request: Request, exc: APIError):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "status": exc.status_code,
            "error": exc.error_code,
            "message": exc.message,
            "request_id": request.headers.get("X-Request-ID"),
            "details": exc.details
        }
    )
```

### Go
```go
type APIError struct {
    Status    int         `json:"status"`
    ErrorCode string      `json:"error"`
    Message   string      `json:"message"`
    RequestID string      `json:"request_id"`
    Details   interface{} `json:"details,omitempty"`
}

func (e APIError) Error() string {
    return e.Message
}

// In middleware/handlers
func errorHandler(c *gin.Context, err error) {
    if apiErr, ok := err.(APIError); ok {
        c.JSON(apiErr.Status, apiErr)
    } else {
        c.JSON(500, APIError{
            Status:    500,
            ErrorCode: "INTERNAL_SERVER_ERROR",
            Message:   "An unexpected error occurred",
            RequestID: c.GetString("request_id"),
        })
    }
}
```

### Java / Spring Boot
```java
@ControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(APIException.class)
    public ResponseEntity<ErrorResponse> handleAPIException(APIException ex, HttpServletRequest request) {
        ErrorResponse error = new ErrorResponse(
            ex.getStatus(),
            ex.getErrorCode(),
            ex.getMessage(),
            request.getAttribute("requestId").toString(),
            ex.getDetails()
        );
        return ResponseEntity.status(ex.getStatus()).body(error);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGenericException(Exception ex, HttpServletRequest request) {
        ErrorResponse error = new ErrorResponse(
            500,
            "INTERNAL_SERVER_ERROR",
            "An unexpected error occurred",
            request.getAttribute("requestId").toString(),
            null
        );
        return ResponseEntity.status(500).body(error);
    }
}
```

---

## Logging Errors
- Log complete stack traces for server-side exceptions (not exposed to clients)
- Correlate error logs with request identifiers (X-Request-ID) for traceability
- Notify monitoring tools (Sentry, Datadog, ELK, etc.) for high-severity errors
- Include context: endpoint, method, user, timestamp, error code

---

## Error Responses Best Practices
- Use friendly, actionable messages whenever possible
- Internationalize messages if supporting multi-language clients
- Remove all internal references, stack traces, and implementation details from client responses
- Provide request IDs to help developers track issues
- For validation errors, always specify which field failed and why

---

## Testing Error Handling
- Write tests for each error scenario (invalid input, auth failure, downstream outages)
- Verify correct HTTP status codes are returned
- Ensure error response schema is consistent
- Mock failures in integration tests; verify error handling chain
- Test rate limiting and timeout scenarios

---

## References
- [REST API Error Handling Best Practices](https://www.vinaysahni.com/best-practices-for-a-pragmatic-restful-api#errors)
- [OWASP Error Handling](https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html)
- [HTTP Status Codes](https://httpwg.org/specs/rfc9110.html#status.codes)

---
