# nestjs-grpc-example

A minimal, beginner-friendly example that demonstrates communication between a
**REST API** and a **gRPC microservice** using [NestJS v11](https://nestjs.com/).

## Overview

| App | Port | Description |
|---|---|---|
| `apps/rest-api` | **3001** | Exposes `POST /cal` over HTTP and delegates to the gRPC server |
| `apps/grpc-server` | **3002** | Receives a number via gRPC, computes its square, and returns the result |

```
POST /cal  →  rest-api (3001)  ──gRPC──►  grpc-server (3002)
                ◄─────────────────────────────────────────────
```

## Folder Structure

```
nestjs-grpc-example/
├── apps/
│   ├── rest-api/                  # NestJS HTTP app (port 3001)
│   │   ├── src/
│   │   │   ├── calculator/
│   │   │   │   ├── dto/
│   │   │   │   │   └── calculate.dto.ts   # Request validation DTO
│   │   │   │   ├── calculator.controller.ts
│   │   │   │   ├── calculator.module.ts   # Registers gRPC client
│   │   │   │   └── calculator.service.ts  # Calls gRPC server
│   │   │   ├── app.module.ts
│   │   │   └── main.ts                    # Bootstrap on port 3001
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── grpc-server/               # NestJS gRPC microservice (port 3002)
│       ├── src/
│       │   ├── calculator/
│       │   │   ├── calculator.controller.ts   # Implements Square RPC
│       │   │   └── calculator.module.ts
│       │   ├── app.module.ts
│       │   └── main.ts                        # Bootstrap gRPC transport
│       ├── package.json
│       └── tsconfig.json
│
├── proto/
│   └── calculator.proto           # gRPC service contract
│
├── docs/
│   └── GRPC_LEARNING.md           # Beginner guide to gRPC
│
├── package.json                   # Root scripts (install, build, run)
└── README.md                      # This file
```

## Requirements

- [Node.js](https://nodejs.org/) v18 or later
- npm v9 or later

## Installation

### Option A – install each app individually

```bash
# Install dependencies for the gRPC server
npm install --prefix apps/grpc-server

# Install dependencies for the REST API
npm install --prefix apps/rest-api
```

### Option B – install everything at once from the root

```bash
npm run install:all
```

## Running the apps

> **Important:** start `grpc-server` first, then `rest-api`.

### Terminal 1 – start the gRPC server

```bash
# Dev mode (TypeScript, no build step)
npm run start:grpc-server

# – or, from the app directory –
cd apps/grpc-server
npm run start:dev
```

Expected output:
```
gRPC server is listening on port 3002
```

### Terminal 2 – start the REST API

```bash
# Dev mode (TypeScript, no build step)
npm run start:rest-api

# – or, from the app directory –
cd apps/rest-api
npm run start:dev
```

Expected output:
```
REST API is running on http://localhost:3001
```

## Testing with curl

### Successful request

```bash
curl -X POST http://localhost:3001/cal \
  -H 'Content-Type: application/json' \
  -d '{"num": 12}'
```

**Response:**

```json
{
  "num": 12,
  "result": 144
}
```

### Validation error (missing / wrong type)

```bash
curl -X POST http://localhost:3001/cal \
  -H 'Content-Type: application/json' \
  -d '{"num": "hello"}'
```

**Response (400 Bad Request):**

```json
{
  "message": ["num must be a number"],
  "error": "Bad Request",
  "statusCode": 400
}
```

## Building for production

```bash
# Build both apps
npm run build:all

# Run compiled output
npm run start:grpc-server:prod   # Terminal 1
npm run start:rest-api:prod      # Terminal 2
```

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `ECONNREFUSED` on `localhost:3002` | gRPC server not running | Start `grpc-server` first |
| `502 Bad Gateway` from REST API | gRPC server crashed or unreachable | Check grpc-server terminal |
| `400 Bad Request` | Request body is invalid | Ensure `num` is a number |
| `Cannot find module` on startup | Dependencies not installed | Run `npm install` in the app folder |

## Further reading

See [`docs/GRPC_LEARNING.md`](docs/GRPC_LEARNING.md) for a beginner-friendly explanation of gRPC, Protocol Buffers, and how this example works end-to-end.