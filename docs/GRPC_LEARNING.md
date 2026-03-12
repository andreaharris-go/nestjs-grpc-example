# gRPC Learning Guide

A beginner-friendly introduction to gRPC and how it is used in this project.

---

## Table of Contents

1. [What is gRPC?](#1-what-is-grpc)
2. [What are Protocol Buffers (.proto files)?](#2-what-are-protocol-buffers-proto-files)
3. [Why REST on one service and gRPC between services?](#3-why-rest-on-one-service-and-grpc-between-services)
4. [Full request flow](#4-full-request-flow)
5. [Benefits and trade-offs of gRPC](#5-benefits-and-trade-offs-of-grpc)
6. [When to use gRPC in microservices](#6-when-to-use-grpc-in-microservices)
7. [How to test this example manually](#7-how-to-test-this-example-manually)

---

## 1. What is gRPC?

**gRPC** (Google Remote Procedure Call) is a modern, high-performance communication
framework for connecting services, typically inside a backend system.

Think of it as a way for one program to call a function that lives in a *different*
program — possibly on a different server — as if it were a local function call.

### How it compares to REST

| | REST | gRPC |
|---|---|---|
| Protocol | HTTP/1.1 (usually) | HTTP/2 |
| Data format | JSON (text) | Protocol Buffers (binary) |
| Contract | Informal (OpenAPI optional) | Strict `.proto` file |
| Streaming | Limited | Built-in (bidirectional) |
| Performance | Good | Very fast |
| Browser support | Native | Requires proxy |

### Key concepts

- **Service** — a named collection of callable methods (like an interface or a class).
- **RPC method** — a single callable function exposed by the service.
- **Message** — the typed data structure sent as input or output.
- **Channel** — the persistent HTTP/2 connection between client and server.
- **Stub / Client** — the auto-generated code on the caller's side that makes an RPC
  call look like a local function call.

---

## 2. What are Protocol Buffers (.proto files)?

**Protocol Buffers** (protobuf) is the language that gRPC uses to define its API
contract. A `.proto` file describes:

- The **service** name and its **RPC methods**.
- The **request** and **response** message types with typed fields.

Here is the proto file used in this project (`proto/calculator.proto`):

```proto
syntax = "proto3";

package calculator;

service CalculatorService {
  rpc Square (SquareRequest) returns (SquareResponse);
}

message SquareRequest {
  double num = 1;
}

message SquareResponse {
  double result = 1;
}
```

Breaking it down line by line:

| Line | Meaning |
|---|---|
| `syntax = "proto3"` | Use the third version of protobuf syntax |
| `package calculator` | Namespace — prevents name collisions with other services |
| `service CalculatorService` | Declares a gRPC service named `CalculatorService` |
| `rpc Square (SquareRequest) returns (SquareResponse)` | Declares a method `Square` that takes a `SquareRequest` and returns a `SquareResponse` |
| `message SquareRequest { double num = 1; }` | Input message with one `double` field called `num`; `= 1` is a field number (not a default value) |
| `message SquareResponse { double result = 1; }` | Output message with one `double` field called `result` |

> **Field numbers** like `= 1` are used internally by protobuf to encode/decode the
> binary data. They must be unique within each message but have nothing to do with
> the value of the field.

The `.proto` file is the **single source of truth** for both the server and the
client. Both sides must use the same file so they agree on types and method names.

---

## 3. Why REST on one service and gRPC between services?

This project uses a **hybrid communication pattern** that is common in real-world
microservice architectures:

```
Browser / HTTP client
       │
       │  HTTP / JSON  (REST — easy for any client)
       ▼
  rest-api (port 3001)
       │
       │  HTTP/2 / binary  (gRPC — fast internal communication)
       ▼
 grpc-server (port 3002)
```

### Why REST for the external interface?

- REST is universally understood by browsers, mobile apps, and tools like `curl`.
- JSON is human-readable and easy to debug.
- REST is stateless and cacheable.

### Why gRPC for internal communication?

- **Performance** — binary encoding is smaller and faster than JSON.
- **Type safety** — both services share the same `.proto` contract, so mismatches
  are caught at development time.
- **Streaming** — gRPC supports server/client/bidirectional streaming out of the box.
- **Code generation** — client stubs are generated automatically from the proto file,
  reducing boilerplate.

---

## 4. Full request flow

Here is what happens step-by-step when you call `POST /cal`:

```
1. You (curl / browser)
   │
   │  POST http://localhost:3001/cal
   │  Content-Type: application/json
   │  { "num": 12 }
   │
   ▼
2. rest-api – CalculatorController (@Post('cal'))
   │  • ValidationPipe checks that `num` is present and is a number
   │  • Calls CalculatorService.square(12)
   │
   ▼
3. rest-api – CalculatorService
   │  • Uses the NestJS ClientGrpc proxy (injected from ClientsModule)
   │  • Calls calculatorGrpcService.square({ num: 12 }) over gRPC
   │
   ▼  ────── HTTP/2 binary frame on port 3002 ──────►
4. grpc-server – CalculatorController (@GrpcMethod)
   │  • Receives SquareRequest { num: 12 }
   │  • Computes result = 12 * 12 = 144
   │  • Returns SquareResponse { result: 144 }
   │
   ◄─────────────────────────────────────────────────
5. rest-api – CalculatorService
   │  • Receives { result: 144 }
   │  • Returns { num: 12, result: 144 }
   │
   ▼
6. rest-api – CalculatorController
   │  • Sends HTTP 200 response
   │
   ▼
7. You receive:
   HTTP/1.1 200 OK
   { "num": 12, "result": 144 }
```

### Key files and their roles

| File | Role |
|---|---|
| `proto/calculator.proto` | Shared service contract |
| `apps/rest-api/src/main.ts` | HTTP server bootstrap, registers ValidationPipe |
| `apps/rest-api/src/calculator/dto/calculate.dto.ts` | Validates the incoming request body |
| `apps/rest-api/src/calculator/calculator.module.ts` | Registers the gRPC client (`ClientsModule`) |
| `apps/rest-api/src/calculator/calculator.service.ts` | Calls the gRPC server |
| `apps/rest-api/src/calculator/calculator.controller.ts` | Handles HTTP `POST /cal` |
| `apps/grpc-server/src/main.ts` | gRPC microservice bootstrap |
| `apps/grpc-server/src/calculator/calculator.controller.ts` | Implements the `Square` RPC method |

---

## 5. Benefits and trade-offs of gRPC

### Benefits

- ✅ **Speed** — binary protobuf encoding is typically 3–10× smaller than JSON.
- ✅ **Strict contracts** — the `.proto` file prevents accidental breaking changes.
- ✅ **Code generation** — client stubs are generated automatically; no hand-writing
  HTTP fetch calls.
- ✅ **Streaming** — supports server push, client streaming, and bidirectional streams.
- ✅ **Language agnostic** — the same `.proto` file can generate clients/servers in Go,
  Java, Python, C#, etc.

### Trade-offs

- ❌ **Not browser-native** — browsers cannot call gRPC directly without a proxy
  (e.g., gRPC-Web or Envoy).
- ❌ **Binary format** — harder to inspect with standard developer tools.
- ❌ **Learning curve** — requires understanding protobuf and code generation.
- ❌ **Overhead for tiny services** — the setup cost is higher than a simple REST
  endpoint for very small APIs.

---

## 6. When to use gRPC in microservices

### Good use cases

- **High-throughput internal APIs** where performance matters (e.g., payment processing,
  recommendation engines, ML inference).
- **Polyglot systems** where different services are written in different languages.
- **Streaming workloads** such as real-time feeds, file uploads, or chat.
- **Service meshes** (e.g., Istio, Linkerd) where gRPC integrates seamlessly.

### When REST is still better

- **Public APIs** consumed directly by browsers or third-party developers.
- **Simple CRUD services** where the overhead of protobuf is not justified.
- **Rapid prototyping** where strict contracts slow you down.

A common pattern (shown in this project) is to expose a **REST gateway** to the
outside world and use **gRPC** exclusively for internal service-to-service calls.

---

## 7. How to test this example manually

### Prerequisites

- Both apps installed and running (see [README.md](../README.md)).
- `curl` available in your terminal (or use Postman / Insomnia).

### Happy path

```bash
curl -X POST http://localhost:3001/cal \
  -H 'Content-Type: application/json' \
  -d '{"num": 12}'
```

Expected response:

```json
{ "num": 12, "result": 144 }
```

### Try different numbers

```bash
# 5 squared = 25
curl -X POST http://localhost:3001/cal -H 'Content-Type: application/json' -d '{"num": 5}'

# 0 squared = 0
curl -X POST http://localhost:3001/cal -H 'Content-Type: application/json' -d '{"num": 0}'

# Negative numbers work too: -3 squared = 9
curl -X POST http://localhost:3001/cal -H 'Content-Type: application/json' -d '{"num": -3}'
```

### Trigger a validation error

```bash
# num is a string → 400 Bad Request
curl -X POST http://localhost:3001/cal \
  -H 'Content-Type: application/json' \
  -d '{"num": "hello"}'

# num is missing → 400 Bad Request
curl -X POST http://localhost:3001/cal \
  -H 'Content-Type: application/json' \
  -d '{}'
```

### Simulate a gRPC server outage

1. Stop the grpc-server (Ctrl+C in its terminal).
2. Send a request to the REST API.
3. You should receive a `502 Bad Gateway` response with a message like:
   `"gRPC call failed: No connection established"`.
4. Restart the grpc-server and confirm requests succeed again.

---

*Happy learning! 🎉 If you want to go further, explore gRPC streaming, interceptors,
and how to share proto files across many services in a larger microservices platform.*
