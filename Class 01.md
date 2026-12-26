# Redis – Complete Backend Developer Guide

## Table of Contents

1. [What is Redis?](#1-what-is-redis)
2. [Which Type of Database Is Redis?](#2-which-type-of-database-is-redis)
3. [What Is In-Memory Storage?](#3-what-is-in-memory-storage)
4. [Why Do We Use Redis?](#4-why-do-we-use-redis)
5. [Is Redis a Replacement for a Database?](#5-is-redis-a-replacement-for-a-database)
6. [Network Latency](#6-network-latency)
7. [Cache, Cache Hit and Cache Miss](#7-cache-cache-hit-and-cache-miss)
8. [Is Redis Middleware?](#8-is-redis-middleware)
9. [TTL – Time To Live](#9-ttl--time-to-live)
10. [Rate Limiting](#10-rate-limiting)
11. [Redis Use Cases](#11-redis-use-cases)
12. [Job Queues and Workers](#12-job-queues-and-workers)
13. [Is Redis a Solution to Every Problem?](#13-is-redis-a-solution-to-every-problem)
14. [How to Think About Using Redis](#14-how-to-think-about-using-redis)
15. [Read Pressure](#15-read-pressure)
16. [Temporary Data and Shared Counters](#16-temporary-data-and-shared-counters)
17. [What Is a Hash Map?](#17-what-is-a-hash-map)
18. [Products Similar to Redis](#18-products-similar-to-redis)
19. [What Is a Drop-in Replacement?](#19-what-is-a-drop-in-replacement)
20. [Redis Architecture in a Backend Application](#20-redis-architecture-in-a-backend-application)
21. [When Should You Use Redis in Your Supply Chain System?](#21-when-should-you-use-redis-in-your-supply-chain-system)

---

# 1. What is Redis?

**Redis (Remote Dictionary Server)** is an open-source, in-memory data store.

It is commonly used as:

- Cache
- Temporary data store
- Message broker
- Job queue infrastructure
- Real-time counter
- Session store
- Rate-limiting infrastructure

### Simple Explanation

Imagine you have a database containing 1 million products.

A customer frequently requests the same product:

```text
GET /api/products/123
```

Without Redis:

```text
Customer
   |
   v
Backend API
   |
   v
MongoDB
   |
   v
Product Data
```

Every request queries MongoDB.

With Redis:

```text
Customer
   |
   v
Backend API
   |
   v
Redis
   |
   |-- Cache Hit --> Return Product
   |
   |-- Cache Miss --> MongoDB
                          |
                          v
                     Product Data
                          |
                          v
                    Save in Redis
```

Redis can return frequently requested data without querying the primary database every time.

---

# 2. Which Type of Database Is Redis?

Redis is primarily an **in-memory NoSQL key-value data store**.

It is different from traditional relational databases.

| Feature | Redis | MongoDB | PostgreSQL |
|---|---|---|---|
| Database type | NoSQL | NoSQL | SQL |
| Data model | Key-value and data structures | Document | Relational |
| Primary storage model | Memory | Disk-based | Disk-based |
| Query language | Redis commands | MongoDB queries | SQL |
| Relationships | Not relational | References/embedding | Foreign keys |
| Transactions | Supported | Supported | Supported |
| TTL | Native key expiration | TTL indexes | Usually implemented separately |
| Typical use | Cache, counters, queues | Application data | Structured business data |

Important:

Redis supports persistence mechanisms such as:

- RDB snapshots
- AOF (Append Only File)

Therefore, Redis is not necessarily storing everything only in RAM.

---

# 3. What Is In-Memory Storage?

First, understand two important concepts.

### RAM (Random Access Memory)

RAM is temporary working memory used by computers.

It is generally much faster to access than persistent disk storage.

### Disk Storage

Disk storage is used for persistent data.

Examples:

- SSD
- HDD

### Simple Example

Imagine a library.

- Disk = Books stored in the library.
- RAM = Books currently placed on your desk for quick access.

You don't need to visit the library every time you want to read the same book.

Similarly, Redis keeps frequently needed data in memory.

### Why Is RAM Fast?

RAM provides very low-latency access compared with typical disk-based database operations.

However, actual performance depends on network latency, database configuration, hardware and workload.

**Important:** RAM is volatile. Data can be lost when a machine loses power unless persistence and recovery mechanisms are configured.

---

# 4. Why Do We Use Redis?

The main reason is to reduce unnecessary work and improve application performance.

Common reasons:

1. Reduce repeated database queries.
2. Reduce database read pressure.
3. Store temporary information.
4. Implement rate limiting.
5. Maintain shared counters.
6. Manage sessions.
7. Coordinate background jobs.
8. Support real-time features.

Example:

Suppose 10,000 customers request the same product.

Without caching:

```text
10,000 requests
       |
       v
    MongoDB
       |
       v
10,000 database reads
```

With caching:

```text
10,000 requests
       |
       v
     Redis
       |
       |-- Most requests served from cache
       |
       v
     MongoDB
       |
       v
Fetch data when cache misses
```

This reduces the number of database reads.

---

# 5. Is Redis a Replacement for a Database?

**No. Redis is not automatically a replacement for your primary database.**

It depends on your application's requirements.

Consider an e-commerce application.

| Data | Recommended Storage |
|---|---|
| Customer account | MongoDB |
| Product information | MongoDB |
| Orders | MongoDB |
| Payments | Durable database |
| Inventory records | Durable database |
| Frequently accessed products | Redis cache |
| OTP verification data | Redis |
| Rate-limit counters | Redis |
| Temporary sessions | Redis |
| Background job state | Queue infrastructure |

### Why Not Store Everything in Redis?

Because:

- RAM is more expensive per GB than typical disk storage.
- Large datasets can consume enormous amounts of memory.
- Memory capacity is limited.
- Cache eviction can remove data.
- Redis is not designed to replace every relational or document database capability.

Redis supports persistence, but you must deliberately configure and design for durability.

**Production principle:**

Use the database as the source of truth for important business data. Use Redis where its speed and data structures provide a clear advantage.

---

# 6. Network Latency

Network latency means the time required for data to travel from one system to another.

Imagine:

```text
Backend API -------- Network -------- Redis
```

Even if Redis processes a request very quickly, the application still needs time to communicate with it.

Example:

```text
Redis processing:       0.5 ms
Network communication:  1.0 ms
Total:                  1.5 ms
```

These are illustrative numbers, not guaranteed benchmarks.

### Why Does It Matter?

Suppose your backend makes 20 separate Redis requests.

Even if every operation is fast, repeated network communication adds overhead.

Solutions include:

- Redis pipelining
- MGET for multiple key reads
- Appropriate batching
- Keeping Redis geographically close to the backend

**Remember:** Fast database processing does not automatically mean fast application response time.

---

# 7. Cache, Cache Hit and Cache Miss

## What Is a Cache?

A cache is a temporary storage layer that keeps frequently accessed data so it can be retrieved faster.

Redis is commonly used as a cache.

## Cache Hit

A cache hit happens when requested data already exists in the cache.

Example:

```text
Request Product 123
        |
        v
       Redis
        |
        v
Product Found
        |
        v
Return Product
```

MongoDB does not need to be queried.

## Cache Miss

A cache miss happens when requested data does not exist in the cache.

Example:

```text
Request Product 123
        |
        v
       Redis
        |
        v
Product Not Found
        |
        v
      MongoDB
        |
        v
   Fetch Product
        |
        v
   Save in Redis
        |
        v
   Return Product
```

## Cache-Aside Pattern

This is a common caching strategy.

```typescript
async function getProduct(productId: string) {
  const cacheKey = `product:${productId}`;

  // 1. Check Redis
  const cachedProduct = await redis.get(cacheKey);

  if (cachedProduct) {
    return JSON.parse(cachedProduct);
  }

  // 2. Check MongoDB
  const product = await Product.findById(productId).lean();

  if (!product) {
    return null;
  }

  // 3. Save in Redis
  await redis.set(
    cacheKey,
    JSON.stringify(product),
    "EX",
    300
  );

  // 4. Return product
  return product;
}
```

Here:

```text
EX 300 = Expire after 300 seconds (5 minutes)
```

This is a simplified example. Production code should also handle cache failures, serialization, invalidation and cache stampedes.

---

# 8. Is Redis Middleware?

**No. Redis itself is not middleware.**

Redis is a separate data store/service.

However, you can use Redis inside Express middleware.

Example:

```text
Customer
   |
   v
Express Middleware
   |
   |---- Redis
   |
   v
Controller
   |
   v
MongoDB
```

Example uses:

- Rate-limiting middleware
- Authentication session middleware
- Cache middleware

For example:

```typescript
app.use(rateLimiter);
```

The rateLimiter middleware can communicate with Redis to count requests.

So remember:

- Redis = Data store.
- Middleware = Software layer that executes during request processing.
- Redis can be used by middleware.

---

# 9. TTL – Time To Live

TTL means **Time To Live**.

It defines how long a Redis key should remain available before expiration.

Example:

```bash
SET otp:customer123 456789 EX 300
```

This means:

- Key: `otp:customer123`
- Value: `456789`
- Expiration: 300 seconds

After five minutes, Redis automatically expires the key.

Check remaining TTL:

```bash
TTL otp:customer123
```

Remove a key:

```bash
DEL otp:customer123
```

### Why Do We Need TTL?

Some data is useful only temporarily.

Examples:

| Data | Example TTL |
|---|---|
| OTP | 5 minutes |
| Temporary verification token | 10 minutes |
| Product cache | 5 minutes |
| Login attempt counter | 15 minutes |
| Temporary session | Depends on session policy |

These are example values, not universal security policies.

**Important:** Expiration is useful for temporary data, but it is not a substitute for security validation.

---

# 10. Rate Limiting

Rate limiting controls how many requests a client can make within a specific period.

Example:

```text
Maximum 100 requests per minute
```

Suppose someone continuously requests:

```text
POST /api/v1/customers/login
```

Without rate limiting, your API may receive excessive traffic.

Redis can maintain a shared request counter.

Example:

```text
User IP: 192.168.1.10

Redis:
rate-limit:192.168.1.10 = 45
```

After the configured request limit is reached:

```text
HTTP 429
Too Many Requests
```

### Why Redis?

Imagine your backend has three servers:

```text
           Load Balancer
           /     |     \
          /      |      \
      Server 1 Server 2 Server 3
          \      |      /
           \     |     /
              Redis
```

If each server maintains its own counter, the user may bypass the limit by reaching another server.

Redis provides a shared counter.

Production implementations should use atomic operations or an established rate-limiting library with a Redis-backed store.

---

# 11. Redis Use Cases

## A. Caching

Store frequently accessed data.

```text
product:123 -> Product JSON
```

## B. OTP Verification

Store temporary verification information.

```text
otp:customer123 -> Temporary OTP data
```

Use expiration and appropriate security controls.

Never treat possession of an OTP as sufficient without validating its purpose and context.

## C. Session Management

Store session information.

```text
session:abc123 -> Customer Session
```

## D. Rate Limiting

Maintain request counters.

```text
rate-limit:user123 -> 45
```

## E. Real-Time Counters

Maintain counters such as:

```text
product:123:views -> 1500
```

## F. Leaderboards

Redis Sorted Sets can maintain rankings.

Example:

```text
Customer A -> 150 points
Customer B -> 250 points
Customer C -> 100 points
```

## G. Pub/Sub

Redis supports publish/subscribe messaging.

One service publishes an event, and subscribed services receive it.

## H. Background Jobs

Use Redis-backed queue systems to coordinate asynchronous work.

---

# 12. Job Queues and Workers

This is one of the most important backend concepts.

## What Is a Job Queue?

A job queue stores tasks that should be processed later.

Instead of performing every operation during an HTTP request, you put time-consuming tasks into a queue.

Example:

A customer places an order.

Your backend needs to:

1. Save the order.
2. Send an email.
3. Notify the vendor.
4. Generate an invoice.
5. Send a notification.

Sending emails and generating invoices might take time.

You don't necessarily want customers waiting for every task.

## What Is a Worker?

A worker is a separate process that picks up jobs and executes them.

Architecture:

```text
              Customer
                  |
                  v
              Backend API
                  |
                  v
             Create Order
                  |
                  v
              MongoDB
                  |
                  v
             Redis Queue
                  |
          +-------+-------+
          |       |       |
          v       v       v
       Worker  Worker  Worker
          |       |       |
          v       v       v
        Email   Invoice  Notification
```

### Example Using BullMQ

Install:

```bash
npm install bullmq ioredis
```

Create a queue:

```typescript
import { Queue } from "bullmq";
import IORedis from "ioredis";

const connection = new IORedis(
  process.env.REDIS_URL!,
  {
    maxRetriesPerRequest: null
  }
);

export const emailQueue = new Queue("email-queue", {
  connection
});
```

Add a job:

```typescript
await emailQueue.add("welcome-email", {
  customerId: "123",
  email: "customer@example.com"
});
```

Create a worker:

```typescript
import { Worker } from "bullmq";

const emailWorker = new Worker(
  "email-queue",
  async (job) => {
    if (job.name === "welcome-email") {
      console.log("Sending email:", job.data.email);

      // Send email using an email provider.
    }
  },
  { connection }
);
```

Now your API and worker can operate independently.

### Important Production Concepts

Learn these when building production queues:

- Retry attempts
- Exponential backoff
- Job failure handling
- Dead-letter queues or failed-job handling
- Idempotency
- Job priorities
- Concurrency
- Monitoring
- Graceful shutdown

A job can run more than once, so important operations should be designed to handle duplicate execution safely.

---

# 13. Is Redis a Solution to Every Problem?

**Absolutely not.**

Redis is a tool, not a universal solution.

Consider these situations:

| Problem | Redis? | Better Approach |
|---|---|---|
| Store customer accounts | Usually no | MongoDB/PostgreSQL |
| Store orders permanently | Usually no | MongoDB/PostgreSQL |
| Cache products | Yes | Redis |
| Store temporary OTP | Yes | Redis |
| Shared rate-limit counter | Yes | Redis |
| Complex relational queries | No | PostgreSQL |
| Background jobs | Yes, with a queue system | BullMQ |
| Large analytical queries | Not usually | Analytical database |
| Full-text search | Not necessarily | Dedicated search engine |
| Permanent financial records | No, not as the sole source of truth | Durable database |

Using Redis unnecessarily introduces:

- More infrastructure
- More operational complexity
- Additional network communication
- Memory management
- Cache invalidation problems
- More failure scenarios

Don't add Redis just because large companies use it.

Add it when you have a specific problem that Redis can solve.

---

# 14. How to Think About Using Redis

This is the most important section.

Before adding Redis, ask yourself:

### Question 1: Is the same data requested repeatedly?

Example:

```text
GET /products
GET /products
GET /products
GET /products
```

If the same data is repeatedly requested and can tolerate a defined freshness window:

**Consider Redis caching.**

### Question 2: Does this data need to expire automatically?

Examples:

- OTP
- Temporary verification data
- Temporary sessions

**Consider Redis TTL.**

### Question 3: Do multiple servers need shared state?

Example:

```text
Server 1 -> Login counter
Server 2 -> Login counter
Server 3 -> Login counter
```

**Consider Redis.**

### Question 4: Is a task too slow for the HTTP request?

Examples:

- Sending emails
- Generating reports
- Processing images
- Sending notifications

**Consider a job queue and workers.**

### Question 5: Do you need very fast shared counters?

Examples:

- Product views
- Request counts
- Real-time activity counters

**Consider Redis atomic operations.**

### The Redis Decision Checklist

| Problem | Redis Feature |
|---|---|
| Repeated database reads | Cache |
| Temporary data | TTL |
| Shared counters | INCR |
| Rate limiting | Atomic counters |
| Background processing | Queue |
| Real-time messaging | Pub/Sub |
| Ranking systems | Sorted Sets |
| Session storage | Key-value storage |

Think about the problem first, then select the technology.

---

# 15. Read Pressure

Read pressure means the amount of read workload placed on your database.

Imagine:

```text
10,000 customers
       |
       v
   Backend API
       |
       v
    MongoDB
```

If all customers repeatedly request the same products, MongoDB receives many read operations.

This can increase:

- CPU utilization
- Memory utilization
- Query execution workload
- Database resource consumption

Redis can reduce repeated reads.

```text
10,000 customers
       |
       v
   Backend API
       |
       v
      Redis
       |
       |---- Cache Hit: Return data
       |
       |---- Cache Miss: MongoDB
```

This is called reducing database read pressure.

---

# 16. Temporary Data, Expiration and Shared Counters

These are three excellent Redis use cases.

## Temporary Data

Information that is useful only for a short period.

```bash
SET otp:123 456789 EX 300
```

## Expiration

Redis automatically expires keys after their configured TTL.

```bash
TTL otp:123
```

## Shared Counter

Suppose you have three backend instances.

All three need to count product views.

Use:

```bash
INCR product:123:views
```

Redis increments the counter atomically.

The counter can be accessed by all backend instances.

Important: If product views are business-critical analytics, periodically persist them to durable storage.

---

# 17. What Is a Hash Map?

A Hash Map is a data structure that stores information in key-value pairs.

Example:

```typescript
const customer = new Map();

customer.set("name", "Hamza");
customer.set("email", "hamza@example.com");
customer.set("age", 20);
```

Conceptually:

```text
Key        Value
----------------------
name       Hamza
email      hamza@example.com
age        20
```

You retrieve information using its key:

```typescript
customer.get("name");
```

Result:

```text
Hamza
```

### Why Is It Called a Hash Map?

A hash function converts a key into a hash value, which helps determine where information is stored internally.

This generally allows average-case O(1) lookup, insertion and deletion in a well-designed hash table.

### Redis Connection

Redis is commonly described as a key-value store.

Example:

```bash
SET customer:123 "Hamza"
GET customer:123
```

Redis also provides several specialized data structures:

- Strings
- Hashes
- Lists
- Sets
- Sorted Sets
- Streams
- Bitmaps
- HyperLogLogs

Example Redis Hash:

```bash
HSET customer:123 name "Hamza" email "hamza@example.com"
```

Retrieve:

```bash
HGET customer:123 name
```

Result:

```text
Hamza
```

A Redis Hash is a Redis data type. It is related conceptually to a hash map, but its internal implementation is not necessarily identical to a programming language's HashMap.

---

# 18. Products Similar to Redis

There are several products and technologies with overlapping functionality.

| Technology | Main Purpose |
|---|---|
| Redis | In-memory data structures, cache, messaging |
| Valkey | Open-source Redis-compatible data store |
| Dragonfly | High-performance Redis-compatible data store |
| KeyDB | Multithreaded Redis-compatible data store |
| Memcached | Distributed in-memory caching |
| Garnet | High-performance cache and storage system |
| Hazelcast | Distributed in-memory computing |
| Apache Ignite | Distributed in-memory computing and database capabilities |

### Which Should You Learn?

For general backend development:

1. Redis
2. Memcached
3. Valkey
4. BullMQ

Redis is a very useful starting point because of its broad ecosystem.

---

# 19. What Is a Drop-in Replacement?

A drop-in replacement is a product that can replace another product with minimal changes to the existing application.

Example:

Suppose your application uses Redis.

```typescript
const redis = new Redis(process.env.REDIS_URL);
```

Another Redis-compatible product may support the same Redis protocol and commands.

You might only need to change the connection URL.

However, compatibility is not guaranteed to be perfect.

Differences can exist in:

- Supported commands
- Configuration
- Persistence
- Clustering
- Replication
- Modules
- Operational behavior

Therefore, test compatibility before replacing infrastructure.

Valkey and Dragonfly are examples of Redis-compatible alternatives.

---

# 20. Redis Architecture in a Backend Application

A typical backend architecture might look like this:

```text
                    CLIENT
                       |
                       v
                  LOAD BALANCER
                       |
              +--------+--------+
              |                 |
              v                 v
          API SERVER 1       API SERVER 2
              |                 |
              +--------+--------+
                       |
              +--------+--------+
              |                 |
              v                 v
           REDIS             MONGODB
              |                 |
              |                 |
         Cache / TTL        Permanent Data
         Counters           Customers
         Sessions           Products
         Rate Limits        Orders
         Job Queue          Inventory
              |
              v
          JOB WORKERS
              |
              v
       External Services
       Email / Notifications
```

Notice:

- MongoDB stores important business information.
- Redis handles fast, shared, temporary operations.
- Workers process asynchronous tasks.
- Backend APIs coordinate the application.

---

# 21. When Should You Use Redis in Your Supply Chain System?

For your Supply Chain Management and Multi-Vendor Marketplace, these are practical use cases.

| Feature | Redis Usage | Priority |
|---|---|---|
| Customer OTP | Temporary storage with TTL | High |
| Login rate limiting | Shared counters | High |
| Product listing cache | Reduce repeated reads | Medium |
| Product detail cache | Reduce repeated reads | Medium |
| Session management | Temporary session storage | Depends on auth design |
| Email notifications | BullMQ job queue | High |
| Vendor notifications | Background jobs | High |
| Invoice generation | Background jobs | Medium |
| Product view counter | Atomic counters | Medium |
| Search suggestions | Cache frequent results | Later |
| Real-time notifications | Pub/Sub or Streams | Depends on requirements |
| Leaderboards | Sorted Sets | Low |

