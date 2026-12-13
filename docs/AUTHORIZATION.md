# Authorization

This document describes the access-control model of the original production Skill-Up platform. It
documents what the inspected code actually enforces; it does not claim complete isolation or a formal
security certification.

## 1. Roles

| Role | Intended scope |
|---|---|
| `admin` | Administrative access to users, system logs, certificates, and all business data |
| `staff` | Authenticated staff access to clients, tasks, and attendance, with list scoping |
| `system_user` | A distinct role present in the user model; included in admin user listings |

The `role:admin` middleware allows only the `admin` role. `system_user` is not automatically granted
admin-route access by that middleware.

## 2. Enforcement layers

```mermaid
flowchart TB
    Request[API request] --> Sanctum{auth:sanctum}
    Sanctum -- No --> U[401]
    Sanctum -- Yes --> Group{Route group}
    Group -->|admin subgroup| Role{role:admin}
    Role -- No --> F[403]
    Role -- Yes --> AdminOps[Users / logs / certificates]
    Group -->|main business group| AuthOps[Clients / tasks / attendance]
    AuthOps --> Scope{Service query scope}
    Scope -->|admin| All[All records]
    Scope -->|staff| Own[Own attendance<br/>assigned or created tasks]
    AdminOps --> Response[JSON]
    Own --> Response
    All --> Response
```

| Layer | Implementation |
|---|---|
| Authentication | `auth:sanctum` on the main API group |
| Role middleware | `role:admin` on administrative routes; `CheckRole` returns 401/403 |
| Form Request authorization | Certificate requests check `user()->role === 'admin'` |
| Service query scoping | Attendance and task listings filter by current user for non-admins |
| Resource ownership | Certificate operations use per-user private directories and signed download links |
| Frontend visibility | Token-based `PrivateRoute` and role-dependent UI controls |

## 3. Route-level access

| Area | Access |
|---|---|
| Login | Public |
| Clients | Authenticated |
| Tasks | Authenticated; listing scoped for staff |
| Attendance | Authenticated; listing scoped for staff |
| Users / employees | Admin subgroup |
| System logs | Admin subgroup |
| Certificates | Admin subgroup + ownership checks |
| Reports | Application/report routes; no separate domain policy layer found |
| Job titles | Reference-data routes registered separately from the main authenticated group |

## 4. Resource and ownership rules

- **Attendance:** non-admin listing returns only the authenticated user's records. Admin listing is
  unscoped.
- **Tasks:** non-admin listing returns tasks where the user is assignee or creator. Admin listing is
  unscoped.
- **Clients:** authenticated users can list/create/update/delete in the inspected controller; there
  is no per-client ownership check in that service.
- **Users:** admin-only routes; service hides a designated super-admin account from listings.
- **Certificates:** the operation directory includes the user id; ownership is checked before status,
  download, link, or cancel. Signed download URLs are time-limited.
- **System logs:** admin-only; logs are written by observers and include performer/target references.

## 5. Company / organization scoping

- Employees link to a client through `users.client_id`.
- Reports and company views filter employees by client.
- The production schema has no separate tenant middleware; company scope is applied by query
  parameters and service/controller filters where implemented.
- This is not equivalent to a complete multi-tenant isolation boundary.

## 6. Frontend vs server enforcement

- `PrivateRoute` only checks for a stored token.
- Role-dependent UI hides or shows controls (for example admin settings and certificate generation).
- These UI checks improve the experience but do not protect the API.
- The server's Sanctum middleware, role middleware, service scoping, and certificate ownership checks
  are the actual enforcement points.
- The inspected code does not define domain Policies or Gates; Horizon/Telescope access gates exist
  only for those dashboards.

## 7. Authorization flow

```mermaid
sequenceDiagram
    autonumber
    actor Staff
    participant SPA
    participant API
    participant Sanctum
    participant Role as CheckRole
    participant Service
    participant DB

    Staff->>SPA: open protected page
    SPA->>API: request + Bearer token
    API->>Sanctum: validate token
    Sanctum-->>API: user or 401
    API->>Role: check required role
    Role-->>API: allow or 403
    API->>Service: list/query operation
    Service->>DB: admin unscoped / staff scoped query
    DB-->>Service: rows
    Service-->>SPA: authorized response
```

## 8. Limits and non-claims

- The model is role- and route-based, with selective service scoping; it is not a universal
  per-resource policy layer.
- Client/company scoping is query-based, not a full tenant-isolation framework.
- The frontend is not a security boundary.
- No claim is made that every endpoint or mutation has been independently penetration-tested.
- The public showcase's Admin/Viewer switch is a UI simulation only.

See [Authentication](AUTHENTICATION.md) and [API Design](API-DESIGN.md) for the request-level context.
