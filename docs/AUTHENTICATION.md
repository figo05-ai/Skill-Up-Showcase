# Authentication

This document describes the authentication implementation in the original production Skill-Up
platform. No tokens, secrets, session values, or exploitable details are published.

## 1. Mechanism

| Item | Implementation |
|---|---|
| API authentication | Laravel Sanctum personal access tokens |
| Login input | Email + password |
| Credential check | Laravel `Auth::attempt` |
| Account gate | `allow_login` must not be disabled |
| Token transport | `Authorization: Bearer <token>` |
| Frontend storage | `localStorage` token + cached user |
| Protected routes | `auth:sanctum` middleware |

## 2. Login lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant SPA as React login page
    participant API as Laravel AuthController
    participant Request as LoginRequest
    participant Service as AuthService
    participant Auth as Laravel Auth
    participant DB as User store

    User->>SPA: email + password
    SPA->>API: POST login
    API->>Request: validate email/password
    Request-->>API: valid or 422
    API->>Service: login(credentials)
    Service->>Auth: attempt(credentials)
    Auth->>DB: lookup user + verify hash
    alt invalid credentials
        Auth-->>Service: false
        Service-->>API: null
        API-->>SPA: 401 invalid credentials
    else credentials valid but allow_login = 0
        Service-->>API: null
        API-->>SPA: 401 invalid/deactivated
    else allowed
        Service->>DB: create Sanctum token
        Service-->>API: user + token
        API-->>SPA: success envelope
        SPA->>SPA: store token/user, navigate to dashboard
    end
```

## 3. Login validation

`LoginRequest` requires:

- a valid email address;
- a non-empty password with a minimum length.

The controller delegates credential checking to `AuthService`, which uses Laravel's `Auth::attempt`.
A user with `allow_login = 0` is rejected even when the password is correct.

## 4. Token handling

- A successful login creates a Sanctum personal access token.
- The frontend stores the token and a cached user object in `localStorage`.
- Axios attaches the token as a Bearer header on subsequent API requests.
- No token value, format, prefix, or lifetime is reproduced in this documentation.
- The server identifies the user through Sanctum on protected routes.

## 5. Protected request lifecycle

```mermaid
flowchart TD
    Request[API request] --> Bearer{Bearer token present?}
    Bearer -- No --> Unauthorized[401 JSON]
    Bearer -- Yes --> Sanctum{Sanctum validates token}
    Sanctum -- No --> Unauthorized
    Sanctum -- Yes --> Role{Role middleware}
    Role -- Not allowed --> Forbidden[403 JSON]
    Role -- Allowed --> Controller[Controller action]
    Controller --> Response[Success/validation response]
```

- `auth:sanctum` protects the main API group.
- `role:admin` protects user, system-log, and certificate administration routes.
- The SPA interceptor clears local credentials and redirects to `/login` on `401`.
- `403` responses are surfaced to the page.

## 6. Frontend integration

- `AuthContext` restores the token/user from `localStorage` on load.
- A `PrivateRoute` component checks for a token before rendering the app shell.
- Login displays loading and inline error states.
- Logout clears the local token/user and navigates to `/login`.
- Logout clears the local token/user in the inspected frontend.
- The frontend token guard is a convenience control, not the server authorization boundary.

## 7. Account lifecycle

- Administrative users can create and update users through protected user endpoints.
- The `allow_login` flag can disable login for an account.
- User status values include active, remote, and inactive.
- Password hashing is handled by Laravel's `hashed` cast.
- Bulk employee creation exists in the backend; its operational defaults are intentionally not
  documented here.

## 8. Boundaries and non-claims

Confirmed:

- token-based API authentication;
- password verification through Laravel;
- disabled-login flag enforcement;
- protected API groups and role middleware;
- client-side token persistence and Bearer attachment.

Not confirmed / not implemented in the inspected authentication flow:

- MFA, SSO, social login, or passwordless authentication;
- email verification or password-reset UI in this repository;
- refresh-token rotation;
- device/session management UI;
- server-side logout/token-revocation route;
- a formal security certification.

The public showcase has **no authentication**. Its Admin/Viewer switch is a UI simulation and must
not be confused with this production flow.
