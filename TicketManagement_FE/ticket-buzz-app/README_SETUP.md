# TicketHub - Event Ticketing & Payment System

A modern ticket booking platform with integrated Razorpay payment gateway.

## Features

- 🎫 Browse and search events/tickets
- 💳 Secure payment processing with Razorpay
- 👤 User authentication (JWT-based)
- 📱 Fully responsive design
- ✅ Payment verification system
- 📊 User dashboard

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS, shadcn/ui
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Payment**: Razorpay Checkout
- **State Management**: React Context (Auth)
- **UI Components**: shadcn/ui component library

## Prerequisites

- Node.js 16+ and npm
- Backend API server running (see backend requirements)
- Razorpay account and API keys

## Environment Variables

Create a `.env` file in the project root:

```env
VITE_API_BASE=http://localhost:8000
VITE_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
```

### Required Environment Variables:

1. **VITE_API_BASE**: Your backend API base URL
2. **VITE_RAZORPAY_KEY_ID**: Your Razorpay public/client key (NOT the secret key)

## Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd tickethub
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file with your configuration (see above)

4. Start development server:
```bash
npm run dev
```

The app will be available at `http://localhost:8080`

## Backend API Requirements

Your backend must implement these endpoints:

### Authentication
- `POST /auth/login` - Returns JWT token and user info

### Tickets
- `GET /tickets` - List all tickets
- `GET /tickets/:id` - Get ticket details

### Payments
- `POST /payments/create-order` - Create Razorpay order
  ```json
  {
    "amount": 1000,
    "currency": "INR",
    "receipt": "ticket_123",
    "user_id": 1,
    "ticket_id": 1
  }
  ```

- `POST /payments/verify` - Verify payment signature
  ```json
  {
    "order_id": "order_xxx",
    "payment_id": "pay_xxx",
    "signature": "signature_xxx"
  }
  ```

### CORS Configuration

Backend must allow requests from your frontend origin.

## Usage

### For Users

1. **Browse Events**: Visit homepage to see available tickets
2. **Search**: Use search bar to find specific events
3. **View Details**: Click on any ticket card to see full details
4. **Login**: Click login button and enter credentials
5. **Purchase**: Click "Buy Ticket Now" on ticket detail page
6. **Pay**: Complete payment using Razorpay checkout
7. **Dashboard**: View your purchased tickets in dashboard

### For Developers

#### Project Structure

```
src/
├── api/           # API client and endpoint wrappers
│   ├── axios.ts   # Axios instance with interceptors
│   ├── auth.ts    # Auth API calls
│   ├── tickets.ts # Ticket API calls
│   └── payments.ts # Payment API calls
├── components/    # Reusable UI components
│   ├── Header.tsx
│   ├── TicketCard.tsx
│   └── ui/        # shadcn/ui components
├── hooks/         # Custom React hooks
│   └── useAuth.tsx # Auth context and hook
├── pages/         # Route pages
│   ├── Home.tsx
│   ├── TicketDetail.tsx
│   ├── PaymentStatus.tsx
│   ├── Login.tsx
│   └── Dashboard.tsx
├── utils/         # Utility functions
│   ├── formatCurrency.ts
│   └── handleError.ts
└── App.tsx        # Main app with routing
```

#### Adding New Features

1. **New API Endpoint**: Add to appropriate file in `src/api/`
2. **New Page**: Create in `src/pages/` and add route in `App.tsx`
3. **New Component**: Add to `src/components/`
4. **Styling**: Use Tailwind classes and design system tokens

## Payment Flow

1. User clicks "Buy Ticket Now"
2. Frontend calls `/payments/create-order` with ticket details
3. Backend creates Razorpay order and returns order ID
4. Frontend initializes Razorpay Checkout with order ID
5. User completes payment in Razorpay modal
6. On success, Razorpay returns payment details
7. Frontend sends payment details to `/payments/verify`
8. Backend verifies signature and confirms payment
9. User redirected to payment status page

## Security Notes

- Never commit `.env` file
- Only use public Razorpay key (`VITE_RAZORPAY_KEY_ID`) in frontend
- Keep Razorpay secret key on backend only
- JWT tokens stored in localStorage (use httpOnly cookies for production)
- All API calls authenticated via Bearer token

## Build for Production

```bash
npm run build
```

Output will be in `dist/` directory.

## Testing

### Test Credentials

Contact backend administrator for test user credentials.

### Test Payment

Use Razorpay test mode credentials for testing payments.

## Troubleshooting

### CORS Errors
- Ensure backend allows your frontend origin
- Check `VITE_API_BASE` is correct

### Razorpay Not Loading
- Verify Razorpay script is loaded in `index.html`
- Check `VITE_RAZORPAY_KEY_ID` is set correctly
- Ensure you're using test key for development

### Payment Verification Fails
- Check backend signature verification logic
- Ensure all payment parameters are passed correctly
- Verify webhook secret on backend

### Authentication Issues
- Check token is being stored in localStorage
- Verify JWT token format from backend
- Ensure Authorization header format: `Bearer <token>`

## Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit pull request

## License

MIT License

## Support

For issues or questions, please open an issue on GitHub or contact support.
