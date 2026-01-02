import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTicketById, Ticket } from '@/api/tickets';
import { createOrder } from '@/api/payments';
import { verifyPayment } from '@/api/payments';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency } from '@/utils/formatCurrency';
import { handleError } from '@/utils/handleError';
import { useAuth } from '@/hooks/useAuth';
import { MapPin, Calendar, Users, ArrowLeft, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';

declare global {
  interface Window {
    Razorpay: any;
  }
}

const TicketDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (id) {
      fetchTicket(parseInt(id));
    }
  }, [id]);

  const fetchTicket = async (ticketId: number) => {
    try {
      setIsLoading(true);
      const data = await getTicketById(ticketId);
      setTicket(data);
    } catch (error) {
      handleError(error, 'Failed to load ticket details');
      navigate('/');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBuyTicket = async () => {
    if (!ticket) return;

    if (!isAuthenticated) {
      toast.error('Please login to purchase tickets');
      navigate('/login', { state: { returnUrl: `/tickets/${id}` } });
      return;
    }

    try {
      setIsProcessing(true);
      
      const orderData = await createOrder({
        amount: ticket.price,
        currency: ticket.currency || 'INR',
        receipt: `ticket_${ticket.id}_${Date.now()}`,
        user_id: user?.id,
        ticket_id: ticket.id,
      });

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: orderData.razorpay_order.amount,
        currency: orderData.razorpay_order.currency || 'INR',
        name: 'TicketHub',
        description: ticket.title,
        order_id: orderData.razorpay_order.id,
        handler: async function (response: any) {
          try {
            await verifyPayment({
              order_id: response.razorpay_order_id,
              payment_id: response.razorpay_payment_id,
              signature: response.razorpay_signature,
            });
            
            navigate(`/payment/status?order_id=${response.razorpay_order_id}&status=success`);
          } catch (error) {
            handleError(error, 'Payment verification failed');
            navigate(`/payment/status?order_id=${response.razorpay_order_id}&status=failed`);
          }
        },
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
        },
        theme: {
          color: '#f97316',
        },
      };

      const rzp = new window.Razorpay(options);
      
      rzp.on('payment.failed', function (response: any) {
        handleError(response.error, 'Payment failed');
        navigate(`/payment/status?order_id=${orderData.order_id}&status=failed`);
      });

      rzp.open();
    } catch (error) {
      handleError(error, 'Failed to initiate payment');
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <Skeleton className="h-8 w-32 mb-6" />
          <div className="grid md:grid-cols-2 gap-8">
            <Skeleton className="h-96 w-full" />
            <div className="space-y-4">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-6 w-1/4" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!ticket) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          onClick={() => navigate('/')}
          className="mb-6 gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Events
        </Button>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="rounded-lg overflow-hidden shadow-large aspect-video bg-muted">
              {ticket.image_url ? (
                <img
                  src={ticket.image_url}
                  alt={ticket.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-primary flex items-center justify-center">
                  <div className="text-primary-foreground text-center">
                    <div className="text-6xl mb-2">🎫</div>
                    <p className="text-xl font-semibold">{ticket.title}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <div className="flex items-start justify-between gap-4 mb-2">
                <h1 className="text-3xl md:text-4xl font-bold text-foreground">
                  {ticket.title}
                </h1>
                {ticket.category && (
                  <Badge variant="secondary" className="text-sm">
                    {ticket.category}
                  </Badge>
                )}
              </div>
              
              <div className="text-4xl font-bold text-primary mt-4">
                {formatCurrency(ticket.price, ticket.currency)}
              </div>
            </div>

            <div className="space-y-3">
              {ticket.date && (
                <div className="flex items-center gap-3 text-muted-foreground">
                  <Calendar className="h-5 w-5" />
                  <span className="text-base">
                    {new Date(ticket.date).toLocaleDateString('en-IN', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                </div>
              )}
              
              {ticket.location && (
                <div className="flex items-center gap-3 text-muted-foreground">
                  <MapPin className="h-5 w-5" />
                  <span className="text-base">{ticket.location}</span>
                </div>
              )}
              
              {ticket.available_seats !== undefined && (
                <div className="flex items-center gap-3 text-muted-foreground">
                  <Users className="h-5 w-5" />
                  <span className="text-base">
                    {ticket.available_seats} tickets available
                  </span>
                </div>
              )}
            </div>

            <div className="border-t border-border pt-4">
              <h2 className="text-xl font-semibold mb-3">About this event</h2>
              <p className="text-muted-foreground leading-relaxed">
                {ticket.description}
              </p>
            </div>

            <div className="space-y-3">
              <Button
                onClick={handleBuyTicket}
                disabled={isProcessing || (ticket.available_seats !== undefined && ticket.available_seats <= 0)}
                className="w-full h-12 text-lg font-semibold bg-gradient-primary hover:opacity-90"
              >
                {isProcessing ? (
                  'Processing...'
                ) : ticket.available_seats !== undefined && ticket.available_seats <= 0 ? (
                  'Sold Out'
                ) : (
                  'Buy Ticket Now'
                )}
              </Button>
              
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <ShieldCheck className="h-4 w-4" />
                <span>Secure payment powered by Razorpay</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default TicketDetail;
