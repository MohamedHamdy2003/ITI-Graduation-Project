# Admin API

This document describes the admin endpoints exposed by the backend. It covers
the admin user-management extension (delete, search/filter/sorting,
statistics, and profile updates) and the dashboard overview statistics.

## Authentication

Every endpoint in this document is protected by `AdminGuard`. The request must
carry a valid Better Auth session cookie for a user whose `role` is `ADMIN`.
Non-admin sessions and unauthenticated requests are rejected.

Send cookies on every request:

```ts
const response = await fetch(`${API_BASE_URL}/api/admin/users`, {
  credentials: 'include',
});
```

Possible guard errors:

| Status | Situation |
| --- | --- |
| `401` | No valid session (`Authentication required`) |
| `403` | Session exists but the user is not an admin (`Admin access required`) |

## Base URL

All admin user endpoints use the global `/api` prefix:

```text
http://localhost:3000/api/admin/users
```

## Endpoint summary

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/admin/users` | List users with search, filter, sorting, pagination |
| `GET` | `/api/admin/users/statistics` | Total users and users grouped by role |
| `GET` | `/api/admin/users/:id` | Get one user |
| `PATCH` | `/api/admin/users/:id` | Update a user's profile (name/image) |
| `PATCH` | `/api/admin/users/:id/role` | Change a user's role |
| `DELETE` | `/api/admin/users/:id` | Delete a user (blocked for self-deletion) |

## Roles

The `role` field is stored as a database enum with two values:

| Value | Meaning |
| --- | --- |
| `USER` | Regular user |
| `ADMIN` | Administrator |

## Common response models

### User

```json
{
  "id": "usr_01JABC123",
  "name": "Jane Doe",
  "email": "jane@example.com",
  "emailVerified": true,
  "image": null,
  "role": "USER",
  "createdAt": "2026-08-03T15:00:00.000Z",
  "updatedAt": "2026-08-03T15:05:00.000Z",
  "generationCreditsUsed": 2,
  "generationCreditLimit": 10,
  "generationCreditPlanCode": "pro-monthly",
  "generationCreditPeriodStart": "2026-08-01T00:00:00.000Z",
  "generationCreditPeriodEnd": "2026-08-31T23:59:59.000Z"
}
```

`image`, `generationCreditPlanCode`, `generationCreditPeriodStart`, and
`generationCreditPeriodEnd` can be `null`.

### Paginated list

```json
{
  "data": [ { "id": "usr_01JABC123", "name": "Jane Doe" } ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 42,
    "totalPages": 3
  }
}
```

`total` is the number of users matching the current filters (not the whole
table), and `totalPages = ceil(total / limit)`.

### Error

NestJS validation and HTTP errors use this shape:

```json
{
  "statusCode": 400,
  "message": "role must be one of the following values: USER, ADMIN",
  "error": "Bad Request"
}
```

## Endpoints

### 1. List users

```http
GET /api/admin/users
```

Returns a paginated list of users. Every option is optional; an empty query
returns the newest users first.

#### Query parameters

| Parameter | Type | Default | Rules |
| --- | --- | --- | --- |
| `page` | `number` | `1` | Must be >= 1 |
| `limit` | `number` | `20` | Between 1 and 100 |
| `search` | `string` | – | Case-insensitive match on name **or** email |
| `role` | `string` | – | `USER` or `ADMIN` |
| `sortBy` | `string` | `createdAt` | `name`, `email`, `createdAt`, or `updatedAt` |
| `sortOrder` | `string` | `DESC` | `ASC` or `DESC` |

Search and filtering are applied at the database level.

#### Example requests

```http
GET /api/admin/users?page=2&limit=10&role=ADMIN
```

```http
GET /api/admin/users?search=jane&sortBy=email&sortOrder=ASC
```

#### Success response

```json
{
  "data": [
    {
      "id": "usr_01JABC123",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "emailVerified": true,
      "image": null,
      "role": "ADMIN",
      "createdAt": "2026-08-03T15:00:00.000Z",
      "updatedAt": "2026-08-03T15:05:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "totalPages": 1
  }
}
```

#### Possible errors

| Status | Situation |
| --- | --- |
| `400` | Invalid `page`, `limit`, `role`, `sortBy`, or `sortOrder` |

### 2. Get user statistics

```http
GET /api/admin/users/statistics
```

Returns the total number of users and the count grouped by role. Derived
directly from the database using aggregates (no full-table load).

#### Success response

```json
{
  "totalUsers": 42,
  "byRole": {
    "ADMIN": 2,
    "USER": 40
  }
}
```

#### Possible errors

None. The endpoint always succeeds for an authorized admin.

### 3. Get one user

```http
GET /api/admin/users/:id
```

#### Path parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `id` | `string` | The user's unique ID |

#### Success response

A single [User](#user) object.

#### Possible errors

| Status | Situation |
| --- | --- |
| `404` | `User with ID <id> not found` |

### 4. Update a user's profile

```http
PATCH /api/admin/users/:id
```

Updates the editable profile fields. Only the fields provided are changed.

#### Request body

```json
{
  "name": "Jane Doe Updated",
  "image": "https://example.com/avatar.png"
}
```

| Field | Type | Required | Rules |
| --- | --- | --- | --- |
| `name` | `string` | No | Max 120 characters |
| `image` | `string` | No | Max 2000 characters |

#### Success response

A single [User](#user) object with the updated fields.

#### Possible errors

| Status | Situation |
| --- | --- |
| `400` | Invalid or unexpected body fields |
| `404` | `User with ID <id> not found` |

### 5. Change a user's role

```http
PATCH /api/admin/users/:id/role
```

#### Request body

```json
{
  "role": "ADMIN"
}
```

| Field | Type | Required | Allowed values |
| --- | --- | --- | --- |
| `role` | `string` | Yes | `USER` or `ADMIN` |

#### Success response

A single [User](#user) object with the updated `role`.

#### Possible errors

| Status | Situation |
| --- | --- |
| `400` | Invalid role value (must be `USER` or `ADMIN`) |
| `404` | `User with ID <id> not found` |

### 6. Delete a user

```http
DELETE /api/admin/users/:id
```

An admin can delete a user that owns no business records. Deleting a user who
still owns related business records is rejected so that historical or business
data is never destroyed implicitly.

#### Path parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `id` | `string` | The user's unique ID |

#### Success response

```json
{
  "id": "usr_01JABC123",
  "name": "Jane Doe",
  "email": "jane@example.com",
  "role": "USER",
  "deleted": true
}
```

#### Self-deletion protection

Admins cannot delete their own account. Deleting the authenticated admin's own
ID returns `400` with `Admins cannot delete their own account`.

#### Possible errors

| Status | Situation |
| --- | --- |
| `400` | The target ID is the authenticated admin's own ID |
| `404` | `User with ID <id> not found` |
| `409` | The account still owns projects, social connections, subscriptions, or generation-credit events |

Example `409` response:

```json
{
  "statusCode": 409,
  "message": "Cannot delete user \"jane@example.com\": the account still owns related business records (2 project(s), 0 social connection(s), 0 subscription(s), 0 credit event(s)). Archive or transfer them before deleting the user.",
  "error": "Conflict"
}
```

## Notes

- There is no `create user` admin endpoint; accounts are created through the
  authentication flow.
- The previous `PATCH /api/admin/users/:id/status` route was removed because the
  `User` model has no `status` field; profile updates go through
  `PATCH /api/admin/users/:id`.
- Deleting a clean account relies on the existing `onDelete: Cascade`
  relations for account plumbing (sessions, accounts, one-time OAuth states).

# Dashboard Overview API

## Endpoint summary

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/admin/dashboard/overview` | High-level statistics across all major resources |

## Authentication

Protected by `AdminGuard`, same rules as every other admin endpoint: a valid
session for a user whose `role` is `ADMIN`. `401` without a session, `403` for
non-admin sessions.

## Query parameters

| Parameter | Type | Default | Rules |
| --- | --- | --- | --- |
| `from` | ISO-8601 date | last 30 days | `YYYY-MM-DD` or full timestamp |
| `to` | ISO-8601 date | last 30 days | `YYYY-MM-DD` or full timestamp |

The window only affects the **windowed** metrics (`users.new`, `projects.recent`).
All other figures are all-time totals. Range resolution:

- Neither bound: the last 30 days.
- Only `from`: `to` is now.
- Only `to`: `from` is 30 days before `to`.
- Both: used as-is, with `400` if `from` is later than `to`.

The effective window is echoed in the response as `range`.

## Response structure

```json
{
  "range": { "from": "2026-07-17T00:00:00.000Z", "to": "2026-08-16T12:00:00.000Z" },
  "users": {
    "total": 42,
    "new": 5,
    "verified": 30,
    "unverified": 12,
    "byRole": [ { "role": "USER", "count": 40 }, { "role": "ADMIN", "count": 2 } ]
  },
  "projects": {
    "total": 8,
    "recent": 2,
    "byStatus": [ { "status": "ACTIVE", "count": 7 }, { "status": "ARCHIVED", "count": 1 } ]
  },
  "subscriptions": {
    "total": 10,
    "active": 6,
    "canceled": 2,
    "paused": 0,
    "byStatus": [ { "status": "ACTIVE", "count": 6 }, { "status": "INCOMPLETE", "count": 2 } ],
    "byPlan": [ { "planCode": "pro", "count": 4 }, { "planCode": null, "count": 6 } ],
    "planChangeRevenueCents": 4500,
    "chargedPlanChanges": 3
  },
  "workflows": {
    "total": 120,
    "successful": 90,
    "failed": 20,
    "pending": 10,
    "byStatus": [ { "status": "READY", "count": 90 }, { "status": "FAILED", "count": 20 } ],
    "byKind": [ { "kind": "STRATEGY", "count": 50 }, { "kind": "CONTENT", "count": 70 } ]
  },
  "content": {
    "total": 300,
    "byStatus": [ { "status": "READY", "count": 280 }, { "status": "PENDING", "count": 20 } ]
  },
  "knowledge": {
    "total": 15,
    "pages": 60,
    "byType": [ { "type": "WEBSITE", "count": 10 }, { "type": "DOCUMENT", "count": 5 } ],
    "byStatus": [ { "status": "READY", "count": 12 }, { "status": "PENDING", "count": 3 } ]
  },
  "social": {
    "publications": 40,
    "publicationsByStatus": [ { "status": "PUBLISHED", "count": 30 }, { "status": "SCHEDULED", "count": 10 } ],
    "connections": 5,
    "accounts": 9,
    "accountsByPlatform": [ { "platform": "FACEBOOK", "count": 5 }, { "platform": "INSTAGRAM", "count": 4 } ]
  },
  "strategies": {
    "total": 12,
    "byStatus": [ { "status": "READY", "count": 8 }, { "status": "PENDING", "count": 4 } ],
    "byApprovalStatus": [ { "approvalStatus": "APPROVED", "count": 6 }, { "approvalStatus": "PENDING_REVIEW", "count": 6 } ]
  },
  "campaigns": {
    "total": 15,
    "byStatus": [ { "status": "DRAFT", "count": 10 }, { "status": "PUBLISHED", "count": 5 } ]
  }
}
```

## Meaning of important statistics

| Field | Meaning |
| --- | --- |
| `users.total` | All-time registered users |
| `users.new` | Users registered inside the requested window |
| `users.verified` / `unverified` | All-time split by `emailVerified` |
| `projects.total` / `recent` | All-time projects / created inside the window |
| `subscriptions.active/canceled/paused` | All-time counts by subscription status |
| `subscriptions.planChangeRevenueCents` | Sum of `amountDueCents` of consumed plan-change quotes (actual money moved through the app, in cents) |
| `workflows.successful/failed/pending` | Execution status READY / FAILED / PENDING+RUNNING+SUSPENDED |
| `knowledge.pages` | Crawled pages under website knowledge sources |
| `social.publications` | All publications; breakdown by status |
| `social.connections` | Provider-level connections |
| `social.accounts` | Connected pages/professional accounts |

## Notes

- "Active users" is intentionally not reported: the `User` schema has no
  activity/last-seen column, so it cannot be derived from the database.
- Initial Stripe subscription charges are not stored as monetary rows in this
  schema, so they are excluded from revenue rather than guessed. Only
  consumed plan-change quotes are summed.
- Every figure is computed with Prisma `count` / `groupBy` / `aggregate`
  queries (no full-table loads) and independent queries run in parallel.