import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, XCircle, Clock, Home } from 'lucide-react';

const PaymentStatus = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('order_id');
  const status = searchParams.get('status') || 'pending';

  const statusConfig = {
    success: {
      icon: CheckCircle2,
      iconClass: 'text-accent',
      title: 'Payment Successful!',
      description: 'Your ticket has been booked successfully.',
      message: 'You will receive a confirmation email shortly with your ticket details.',
    },
    failed: {
      icon: XCircle,
      iconClass: 'text-destructive',
      title: 'Payment Failed',
      description: 'Unfortunately, your payment could not be processed.',
      message: 'Please try again or contact support if the problem persists.',
    },
    pending: {
      icon: Clock,
      iconClass: 'text-primary',
      title: 'Payment Pending',
      description: 'Your payment is being processed.',
      message: 'This may take a few moments. Please do not close this page.',
    },
  };

  const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
  const Icon = config.icon;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-lg mx-auto">
          <Card className="shadow-large">
            <CardHeader className="text-center pb-6">
              <div className="mx-auto mb-4 w-20 h-20 rounded-full bg-muted flex items-center justify-center">
                <Icon className={`h-10 w-10 ${config.iconClass}`} />
              </div>
              <CardTitle className="text-2xl">{config.title}</CardTitle>
              <CardDescription className="text-base">
                {config.description}
              </CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <p className="text-center text-muted-foreground">
                {config.message}
              </p>
              
              {orderId && (
                <div className="bg-muted rounded-lg p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-1">Order ID</p>
                  <p className="font-mono text-sm font-semibold">{orderId}</p>
                </div>
              )}
            </CardContent>

            <CardFooter className="flex flex-col gap-3">
              {status === 'success' && (
                <Link to="/dashboard" className="w-full">
                  <Button className="w-full bg-gradient-primary hover:opacity-90">
                    View My Tickets
                  </Button>
                </Link>
              )}
              
              {status === 'failed' && (
                <Link to="/" className="w-full">
                  <Button className="w-full bg-gradient-primary hover:opacity-90">
                    Browse Events
                  </Button>
                </Link>
              )}
              
              <Link to="/" className="w-full">
                <Button variant="outline" className="w-full gap-2">
                  <Home className="h-4 w-4" />
                  Back to Home
                </Button>
              </Link>
            </CardFooter>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default PaymentStatus;
