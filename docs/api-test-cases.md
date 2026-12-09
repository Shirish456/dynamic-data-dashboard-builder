# API Test Cases – Dynamic Data Dashboard Builder

## 1. Overview

This document describes the test cases executed for the User Registration API of the Dynamic Data Dashboard Builder project.

**API Details:**
- API Name: User Registration
- HTTP Method: POST
- Endpoint: `/api/users`
- Backend: Spring Boot
- Database: PostgreSQL
- Testing Tool: PowerShell (`Invoke-RestMethod`)
- Content-Type: `application/json`

## 2. Sample API Request

**Endpoint:**
```http
POST http://localhost:8080/api/users
```

**Request Body:**
```json
{
  "name": "Test User",
  "email": "testuser@example.com",
  "password": "Test@123456"
}
```

## 3. Test Cases

| Test Case ID | Test Scenario | Test Input / Condition | Expected Status | Actual Status | Result |
|---|---|---|---|---|---|
| TC01 | Valid user registration | All fields valid | 201 Created | 201 Created | PASS |
| TC02 | Duplicate email | Already registered email | 400 Bad Request | 400 Bad Request | PASS |
| TC03 | Invalid email format | `invalid-email` | 400 Bad Request | 400 Bad Request | PASS |
| TC04 | Missing name | Empty name | 400 Bad Request | 400 Bad Request | PASS |
| TC05 | Missing email | Empty email | 400 Bad Request | 400 Bad Request | PASS |
| TC06 | Missing password | Empty password | 400 Bad Request | 400 Bad Request | PASS |
| TC07 | Password below minimum length | Password with fewer than 8 characters | 400 Bad Request | 400 Bad Request | PASS |
| TC08 | Password above maximum length | Password with more than 72 characters | 400 Bad Request | 400 Bad Request | PASS |

## 4. Test Execution Summary

| Metric | Result |
|---|---:|
| Total Test Cases | 8 |
| Passed | 8 |
| Failed | 0 |
| Pending | 0 |
| Success Rate | 100% |

## 5. Testing Tool

PowerShell `Invoke-RestMethod` was used to send HTTP POST requests to the Spring Boot backend.

The API responses were checked against the expected HTTP status codes.

## 6. Conclusion

All 8 test cases for the User Registration API were executed successfully. The API correctly handles valid registration requests and rejects duplicate emails, invalid email formats, missing mandatory fields, and passwords outside the permitted length.

The User Registration API passed all executed test cases.