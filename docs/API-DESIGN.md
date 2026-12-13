# RESTful API Design

This document describes the API approach used by the production Laravel backend. Endpoint examples
are **illustrative**, not a complete or guaranteed inventory. Private paths, signed URLs, and internal
operational details are intentionally omitted.

## 1. Resource organization

The API is organized around business resources:

| Resource group | Operations | Access boundary |
|---|---|---|
| Authentication | Login | Public |
| Users / employees | List, view, create, update, delete, bulk create | `auth:sanctum`; admin-only for management |
| Clients | List, view, create, update, delete | `auth:sanctum` |
| Tasks | List, view, create, update, delete | `auth:sanctum`; list scoped for staff |
| Attendance | List, view, create, update, delete, range seed/delete | `auth:sanctum`; list scoped for staff |
| Job titles | Read catalogue, admin list, create, update, delete | Reference-data routes; admin UI for management |
| Reports | Data retrieval, PDF/Excel downloads, generated-file delivery | Application routes; admin/report UI |
| Certificates | Inspect upload, start, status, download/link, mark downloaded, cancel | Admin role + operation ownership |
| System logs | List, view, per-user history | Admin role |

The API is resource-oriented, but it is not a strict uniform CRUD API: reports and certificates add
workflow actions and file-download semantics.

## 2. HTTP semantics

| Method | Use |
|---|---|
| `GET` | Read a collection or resource, download a generated file |
| `POST` | Create a resource, start a workflow, upload a spreadsheet, seed a range |
| `PUT` | Full/partial update of an existing resource in the current implementation |
| `DELETE` | Delete a resource or a range of records |

`PATCH` is not consistently used; the frontend uses `PUT` for updates. API versioning is not present
in the inspected routes. No OpenAPI/Swagger specification was found.

## 3. Request/response lifecycle

```mermaid
sequenceDiagram
    autonumber
    participant SPA as React SPA
    participant Route as Laravel route
    participant Auth as Sanctum / role
    participant Form as Form Request
    participant Controller
    participant Service
    participant DB as Eloquent / database
    participant Resource as API Resource

    SPA->>Route: HTTP request + Bearer token
    Route->>Auth: authenticate and authorize
    alt unauthenticated / forbidden
        Auth-->>SPA: 401 / 403 JSON
    else allowed
        Route->>Form: validate input
        alt invalid
            Form-->>SPA: 422 JSON + field errors
        else valid
            Form->>Controller: validated data
            Controller->>Service: business operation
            Service->>DB: query or mutation
            DB-->>Service: model/result
            Service-->>Controller: result
            Controller->>Resource: transform
            Resource-->>SPA: 2xx JSON envelope
        end
    end
```

## 4. Response envelope

Successful controller responses use a shared envelope:

```json
{
  "status": "Success",
  "message": "Operation completed.",
  "data": {}
}
```

Errors use the same shape with an error status:

```json
{
  "status": "Error",
  "message": "Validation Error.",
  "data": {
    "field": ["The field is invalid."]
  }
}
```

Illustrative only. Field names and messages vary by resource.

API Resources convert snake_case model attributes into the camelCase shape expected by the SPA
(for example `job_title` → `jobTitle`, `work_hours` → `workHours`). Some resources also expose `_id`
for legacy frontend compatibility.

## 5. Validation

Validation happens in Laravel Form Requests before controller logic:

- required fields, string length, email format, phone pattern;
- uniqueness for user/client email and job-title name;
- enum checks for roles, user status, and task status;
- existence checks for related users/clients;
- date ordering and numeric bounds;
- file type/size and admin authorization for certificate uploads.

The frontend performs convenience checks, but server-side Form Requests are authoritative.

## 6. Authentication and authorization boundaries

- Login is public and returns a Sanctum token.
- The main business route group is protected by `auth:sanctum`.
- Admin-only operations are additionally protected by `role:admin`.
- Service queries apply staff scoping for attendance and task listings.
- Certificate operations require admin access and are scoped to the requesting user's operation
  directory; downloads use short-lived signed URLs.
- Frontend route guards and role-dependent UI are not the authorization boundary.

See [Authentication](AUTHENTICATION.md) and [Authorization](AUTHORIZATION.md).

## 7. Pagination and filtering

Confirmed behavior:

- system logs use Laravel pagination (15 per page);
- attendance supports `startDate` / `endDate` query filters;
- tasks support `startDate` / `endDate` filters on creation time;
- users support a `type` filter for admin/staff listing;
- most other collections are returned without server pagination in the inspected code.

The SPA performs additional client-side filtering, sorting, and pagination for some views.

## 8. Error responses

`bootstrap/app.php` renders JSON for `api/*`:

| Status | Meaning |
|---|---|
| `401` | Missing/invalid token or deactivated account |
| `403` | Role not permitted |
| `404` | Resource or certificate operation not found |
| `422` | Validation failure or invalid workflow state |
| `500` | Unexpected server error; details hidden outside debug mode |

Some controllers translate database exceptions into domain-specific messages. The certificate
controller maps domain `RuntimeException`s to `422` or `404` depending on the operation.

## 9. Data transformation and consistency

- API Resources are the main transformation boundary.
- The frontend Axios interceptor unwraps the envelope and normalizes legacy path names.
- The backend converts camelCase request keys to snake_case model fields.
- Some report endpoints use query-builder projections rather than API Resources.
- Response shapes are not fully uniform across every legacy endpoint; the SPA contains compatibility
  mappings.

## 10. File and workflow endpoints

- Reports can return PDF/XLSX downloads or generated files from private storage.
- Certificates use a multi-step workflow: upload/inspect → start → poll status → download/link →
  mark downloaded/cancel.
- Certificate downloads are protected by admin role, operation ownership, and signed URLs.
- These are workflow endpoints rather than pure CRUD resources.

## 11. Frontend integration

- Same-origin `/api` base URL.
- Bearer token attached from `localStorage`.
- Request payloads converted to snake_case.
- `401` clears credentials and redirects to login.
- Page-level loading and error states handle slow/failed requests.
- No generated API client or OpenAPI schema is used; the frontend calls the API directly with Axios.

## 12. Known limits

- No API versioning.
- No OpenAPI/Swagger contract in the repository.
- Not every collection is paginated.
- Response shapes include legacy compatibility fields.
- The API is not a public integration surface; this document is a sanitized engineering overview.
