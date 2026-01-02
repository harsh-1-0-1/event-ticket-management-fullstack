# Ticket Management System

A production-grade full-stack event and ticket management platform demonstrating backend engineering best practices, with a complementary frontend implementation. The system implements secure authentication, payment processing via Razorpay, and comprehensive business logic for ticket booking and management.

## Overview

This system solves the problem of managing ticket sales for events with several real-world requirements:

- **User Authentication & Authorization**: Role-based access control (admin/user) with JWT-based session management
- **Event & Ticket Management**: Admins create and manage events/tickets; users browse and purchase tickets
- **Secure Payment Processing**: Integration with Razorpay for PCI-compliant payment handling with cryptographic signature verification
- **Audit Trail & Consistency**: Transaction-based database operations ensure payment atomicity and prevent duplicate bookings
- **Data Validation**: Input validation at multiple layers (schema validation, business logic constraints)

## Project Structure

```
TicketManagement_FE/
├── ticket-buzz-app/          # Frontend application (React + TypeScript)
│   ├── src/
│   │   ├── api/              # API client functions (auth, tickets, payments)
│   │   ├── components/       # Reusable React components
│   │   ├── pages/            # Route handlers (Login, Dashboard, TicketDetail, etc.)
│   │   ├── hooks/            # Custom React hooks (useAuth)
│   │   └── utils/            # Helper functions (formatCurrency, handleError)
│   └── [config files]        # Vite, TypeScript, Tailwind, ESLint configuration

TicketManagement(PAY)/        # Backend application (FastAPI + Python)
├── main.py                   # FastAPI application entry point, router setup
├── database.py               # SQLAlchemy engine and session configuration
├── requirements.txt          # Python package dependencies
├── controller/               # HTTP request handlers (REST endpoints)
├── services/                 # Business logic and workflows
├── repository/               # Data access abstraction layer
├── models/                   # SQLAlchemy ORM models (User, Ticket, Payment)
├── schemas/                  # Pydantic input/output validation models
├── utils/                    # Infrastructure utilities (JWT, Razorpay client, etc.)
└── template/                 # HTML templates (checkout templates, etc.)
```

## Backend Architecture

The backend follows a **layered architecture** with clear separation of concerns:

### Responsibility Boundaries

1. **Controllers** (`controller/`)
   - Handle HTTP requests and responses
   - Dependency injection for services
   - HTTP status codes and error mapping
   - Example: `authController.py` handles login requests

2. **Services** (`services/`)
   - Encapsulate business logic and workflows
   - Orchestrate repository calls
   - Implement domain constraints and validations
   - Handle transaction coordination
   - Example: `paymentServices.py` manages order creation and payment verification

3. **Repositories** (`repository/`)
   - Provide data access abstraction
   - Direct SQLAlchemy queries
   - Isolate database concerns
   - Example: `userRepository.py` handles user CRUD operations

4. **Models** (`models/`)
   - SQLAlchemy ORM definitions
   - Database schema and relationships
   - Example: `userModel.py` defines User table with relationships to payments

5. **Schemas** (`schemas/`)
   - Pydantic models for request/response validation
   - Data type coercion and constraint enforcement
   - Example: `paymentSchema.py` validates payment orders and verifications

### Data Flow Example

```
HTTP Request → Controller → Service → Repository → Database
                    ↓
               Validation (Schema)
                    ↓
              Business Logic
                    ↓
           Data Persistence
```

## Core Backend Features

### 1. Authentication & Authorization

- **JWT-based authentication** with 5-minute token expiration (configurable)
- **Password hashing** using argon2-cffi via pwdlib for secure storage
- **Role-based access control**: Users have either "user" or "admin" role
- **OAuth2 integration**: Swagger-compatible token endpoint at `/auth/login`

**Implementation Details:**
- `utils/security.py`: JWT creation, validation, password hashing
- `services/authServices.py`: Authentication workflow
- `utils/dependencies.py`: `get_current_user()` dependency for route protection

### 2. Event Creation and Ticket Management

**Admin-only ticket creation** with validation:
- Ticket fields: `title`, `description`, `price` (integer, in rupees)
- Tickets are linked to users through payment records
- Pagination support for listing tickets (default limit: 100)

**Endpoints:**
- `POST /tickets/create` - Create a new ticket (admin only)
- `GET /tickets/` - List all tickets (public)
- `DELETE /tickets/{ticket_id}` - Delete a ticket (admin only)

### 3. Payment Integration with Razorpay

A production-grade Razorpay integration with signature verification:

**Workflow:**
1. Frontend requests order creation via `POST /payments/create-order`
2. Backend converts amount to paise (Razorpay's unit), creates order
3. Razorpay returns order details; backend persists payment record with status "created"
4. Frontend opens Razorpay checkout modal (embedded)
5. User completes payment; frontend captures callback data
6. Frontend calls `POST /payments/verify` with signature
7. Backend verifies signature cryptographically using HMAC-SHA256
8. On success, status updated to "paid"; on failure, status updated to "failed"

**Key Security Features:**
- Razorpay secret key stored in environment variables (never in code)
- Cryptographic signature verification (prevents tampering)
- Order ID uniqueness constraint in database
- Amount stored in backend to prevent client-side manipulation

**Implementation:**
- `utils/razorpayClient.py`: Razorpay client initialization
- `services/paymentServices.py`: Order creation and verification logic
- `repository/paymentRepository.py`: Payment record persistence
- `models/paymentModel.py`: Payment entity with status enum

### 4. User Management

- User registration with email validation
- Email uniqueness constraint
- User listing with pagination
- User deletion capability

**Endpoints:**
- `POST /users/create` - Register a new user
- `GET /users/list` - List all users (with pagination)

### 5. Business Logic & Validations

**Duplicate Prevention:**
- Email uniqueness at database level (UNIQUE constraint)
- Order ID uniqueness at database level
- User and ticket existence checks before payment creation

**Transaction Safety:**
- SQLAlchemy session commit/rollback ensures ACID properties
- Payment creation is atomic (order created in database on success)
- Payment status updates are isolated transactions

**Input Validation:**
- Pydantic schemas enforce type safety and constraints
- Email validation via `pydantic.EmailStr`
- Role defaults to "user" if not specified
- Currency defaults to "INR"
- Optional fields (user_id, ticket_id) allow decoupled payments

## Key Backend Workflows

### Ticket Booking Flow

1. **User Authenticated** - Has valid JWT token
2. **User Selects Ticket** - Frontend loads ticket details via `GET /tickets/{id}`
3. **Create Payment Order**
   - Frontend calls `POST /payments/create-order` with `user_id`, `ticket_id`, `amount`
   - Service creates Razorpay order via API
   - Backend persists payment record with status "created"
   - Response includes `order_id` and Razorpay order data
4. **Payment Processing**
   - Razorpay Checkout modal opened
   - User enters payment details
   - Razorpay processes payment
5. **Verify & Finalize**
   - Frontend receives success callback from Razorpay (order_id, payment_id, signature)
   - Frontend calls `POST /payments/verify` with signature
   - Backend verifies signature with Razorpay secret
   - On success: payment status → "paid"; on failure: payment status → "failed"
   - Frontend redirects to status page

### User Registration Flow

1. **POST /users/create** with `name`, `email`, `password`, optional `role`
2. Service validates email uniqueness
3. Password hashed using argon2-cffi
4. User persisted in database
5. Response returns user object (without password)

### Authentication Flow

1. **POST /auth/login** with `email` (in "username" field) and `password`
2. Service retrieves user by email
3. Password verified against hash
4. On success: JWT token created with claims `{"sub": user_id, "role": role}`
5. Token returned in OAuth2 format: `{"access_token": "...", "token_type": "bearer"}`
6. Frontend stores token in localStorage/sessionStorage
7. Token included in subsequent requests via `Authorization: Bearer <token>` header

## Data Models & Relationships

### User Model
```python
class User:
    id: int (primary key)
    name: str
    email: str (unique, indexed)
    hashed_password: str
    role: str (default: "user")
    is_active: bool (default: True)
    created_at: datetime (server-side default)
    
    relationships:
    - payments (one-to-many): User → Payment
```

### Ticket Model
```python
class TicketModel:
    id: int (primary key)
    title: str (indexed)
    description: str (indexed)
    price: int (indexed, in rupees)
    
    relationships:
    - payments (one-to-many): Ticket → Payment
```

### Payment Model
```python
class Payment:
    id: int (primary key)
    order_id: str (unique, indexed - Razorpay order ID)
    amount: float (in base currency units)
    currency: str (default: "INR")
    status: str (enum: "created", "paid", "failed")
    created_at: datetime (UTC)
    updated_at: datetime (UTC, auto-updated)
    user_id: int (foreign key, nullable)
    ticket_id: int (foreign key, nullable)
    
    relationships:
    - user (many-to-one): Payment → User
    - ticket (many-to-one): Payment → Ticket
```

### Relationship Design Notes

- **Cascade delete**: Payment records deleted when User or Ticket is deleted (foreign key constraint)
- **Nullable foreign keys**: Payment can exist independently (supports anonymous checkout if needed)
- **Timestamp tracking**: `created_at` and `updated_at` for audit trail
- **Status enum**: Payment lifecycle tracked (created → paid/failed)

## Security & Reliability

### Authentication & Session Management

- **JWT Token Lifecycle**: 5-minute expiration by default (via `ACCESS_TOKEN_EXPIRE_MINUTES` env var)
- **Token Claims**: User ID (`sub`) and role embedded in token
- **Token Validation**: Signature verification on every protected endpoint
- **Secure Token Creation**: HMAC-SHA256 signature with application secret key

### Authorization

- **Role-Based Access Control**: Ticket creation and deletion restricted to admin role
- **Route Protection**: `get_current_user()` dependency enforces authentication
- **Permission Checks**: Services validate user role before operations

### Password Security

- **Argon2-CFfi Hashing**: Industry-standard password hashing algorithm with salt
- **Constant-Time Comparison**: No timing side-channels in password verification
- **No Plain-Text Storage**: Hashed passwords only in database

### Input Validation

- **Pydantic Schema Validation**: All requests validated against defined schemas
  - Type coercion and constraint enforcement
  - Email validation regex
  - Optional/required field handling
- **SQLAlchemy Constraints**: Database-level uniqueness for email and order_id
- **Business Logic Checks**: Service layer validates state before operations

### Payment Security

- **Cryptographic Signature Verification**: Razorpay webhooks verified with HMAC-SHA256
- **Server-Side Amount Validation**: Backend stores authorized amount (prevents tampering)
- **Environment-Based Secrets**: Razorpay keys stored in `.env`, never committed
- **Idempotent Updates**: Order ID uniqueness prevents duplicate payment creation

### Error Handling

- **HTTP Status Codes**: Appropriate codes for different error conditions
  - 400: Validation errors, signature mismatch
  - 401: Invalid/expired credentials
  - 403: Permission denied
  - 404: Resource not found
  - 500: Server errors
- **Error Messages**: Descriptive messages for debugging (safe for client consumption)
- **Exception Handling**: Controlled exception propagation from services to controllers

### Database Reliability

- **SQLite by Default**: File-based database (configurable via `TICKETS_DB_PATH` env var)
- **Connection Management**: Proper session lifecycle (create, use, close)
- **Transaction Commit/Rollback**: Explicit session management for data consistency
- **Idempotent Schema Creation**: `Base.metadata.create_all()` safely re-runs on startup

## Tech Stack

### Backend

- **Framework**: FastAPI (modern async Python web framework)
- **Database**: SQLAlchemy 2.0 ORM with SQLite
- **Authentication**: PyJWT for token management, argon2-cffi for password hashing
- **Validation**: Pydantic v2 for request/response schemas
- **Payments**: Razorpay SDK for payment processing
- **Server**: Uvicorn (ASGI server)
- **Environment Management**: python-decouple, python-dotenv

### Frontend

- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS with shadcn/ui component library
- **State Management**: TanStack Query (React Query) for server state
- **HTTP Client**: Axios for API calls
- **Payment UI**: Razorpay Checkout (embedded widget)
- **Build Tool**: Vite for fast development and optimized builds
- **Routing**: React Router v6

### Infrastructure

- **Version Control**: Git
- **Package Manager**: Bun (frontend), pip (backend)
- **CORS**: Starlette CORS middleware for cross-origin requests

## Challenges Solved

### 1. Duplicate Payment Prevention

**Challenge**: Multiple simultaneous requests could create duplicate payment records for the same ticket.

**Solution**:
- Order ID uniqueness constraint at database level
- Razorpay order creation is idempotent (same parameters = same order)
- Payment record creation only on successful Razorpay order creation
- Transaction semantics ensure atomicity

### 2. Payment Verification Security

**Challenge**: Frontend could manipulate payment data before sending to backend for verification.

**Solution**:
- Cryptographic signature verification using HMAC-SHA256 and Razorpay secret
- Backend maintains authoritative payment record with original amount
- Signature verification prevents tampering with order_id, payment_id, or signature itself
- Even if client modifies data, signature won't match

### 3. Token Expiration & Re-authentication

**Challenge**: Users need seamless experience but tokens expire for security.

**Solution**:
- Short-lived tokens (5 minutes) reduce compromise window
- Frontend detects 401 Unauthorized and redirects to login
- Token claims include user ID and role for quick authorization checks
- Stateless token design allows horizontal scaling

### 4. Role-Based Access Control

**Challenge**: Different users need different permissions (admin vs regular user).

**Solution**:
- Role embedded in JWT token claim
- Controllers and services check role before sensitive operations
- Consistent role validation across endpoints
- Defaults to "user" role for new registrations

### 5. Email Uniqueness Without N+1 Queries

**Challenge**: Checking email existence before creation can cause duplicate registration in race conditions.

**Solution**:
- Database UNIQUE constraint on email column
- SQLAlchemy honors constraint, raises IntegrityError on violation
- Service layer catches and converts to ValueError for API response
- Atomic operation at database level

### 6. ORM Session Lifecycle Management

**Challenge**: Improper session handling leads to detached objects and lazy loading issues.

**Solution**:
- Dependency injection provides fresh session per request
- Service layer owns session lifecycle
- `db.commit()` and `db.refresh()` ensure consistency
- Cascade delete configured for related records

## How to Run the Project Locally

### Prerequisites

- Python 3.12+
- Node.js 18+ and npm/bun
- Git

### Backend Setup

1. **Clone the repository**
   ```bash
   cd TicketManagement(PAY)
   ```

2. **Create and activate virtual environment**
   ```bash
   python -m venv .venv
   source .venv/bin/activate  # On Windows: .venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment variables**
   ```bash
   cp .env.example .env  # If available, otherwise create manually
   ```
   
   Required environment variables:
   ```env
   SECRET_KEY=your-secret-key-for-jwt
   ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=5
   RAZORPAY_KEY_ID=your-razorpay-key-id
   RAZORPAY_KEY_SECRET=your-razorpay-key-secret
   TICKETS_DB_PATH=tickets.db
   CORS_ORIGINS=http://localhost:5173,http://localhost:3000
   ```

5. **Run the backend server**
   ```bash
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```
   
   Backend will be available at `http://localhost:8000`
   API documentation at `http://localhost:8000/docs` (Swagger UI)

### Frontend Setup (Optional)

1. **Navigate to frontend directory**
   ```bash
   cd TicketManagement_FE/ticket-buzz-app
   ```

2. **Install dependencies**
   ```bash
   bun install  # or npm install
   ```

3. **Configure API endpoint**
   
   Edit `.env` or `src/api/axios.ts` to point to backend:
   ```typescript
   const apiClient = axios.create({
     baseURL: 'http://localhost:8000',
   });
   ```

4. **Run development server**
   ```bash
   bun run dev  # or npm run dev
   ```
   
   Frontend will be available at `http://localhost:5173`

### Database Initialization

- Database is automatically created on first backend startup
- SQLite file will be created at path specified by `TICKETS_DB_PATH` (default: `tickets.db`)
- Schema is idempotent; safe to restart backend multiple times

### Testing the API

1. **Create a user (registration)**
   ```bash
   curl -X POST http://localhost:8000/users/create \
     -H "Content-Type: application/json" \
     -d '{
       "name": "John Doe",
       "email": "john@example.com",
       "password": "securepassword123",
       "role": "user"
     }'
   ```

2. **Login**
   ```bash
   curl -X POST http://localhost:8000/auth/login \
     -H "Content-Type: application/x-www-form-urlencoded" \
     -d 'username=john@example.com&password=securepassword123'
   ```

3. **Create a ticket (admin required)**
   ```bash
   curl -X POST http://localhost:8000/tickets/create \
     -H "Authorization: Bearer <token>" \
     -H "Content-Type: application/json" \
     -d '{
       "title": "Tech Conference 2025",
       "description": "Annual tech conference",
       "price": 5000
     }'
   ```

4. **List tickets**
   ```bash
   curl http://localhost:8000/tickets/
   ```

5. **Create payment order**
   ```bash
   curl -X POST http://localhost:8000/payments/create-order \
     -H "Content-Type: application/json" \
     -d '{
       "amount": 5000,
       "currency": "INR",
       "user_id": 1,
       "ticket_id": 1
     }'
   ```

## Notes

This is a production-grade backend engineering portfolio project designed to demonstrate:

- **Layered architecture** with clear separation of concerns
- **Enterprise-grade security** including JWT authentication, password hashing, and payment signature verification
- **Robust error handling** and input validation
- **Transaction safety** and database consistency
- **Real-world integrations** (Razorpay payment gateway)
- **Scalable design patterns** (repositories, services, dependency injection)

The frontend is provided as a complete reference implementation showing how to consume the backend APIs, including:

- Authentication flows
- Secure token management
- Payment gateway integration
- Error handling and user feedback
- Responsive UI with Tailwind CSS

Both components are production-ready and can be deployed independently.

## License

This project is provided as-is for educational and portfolio purposes.
