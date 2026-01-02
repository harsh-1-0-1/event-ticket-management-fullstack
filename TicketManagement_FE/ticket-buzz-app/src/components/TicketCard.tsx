import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Ticket as TicketType } from '@/api/tickets';
import { formatCurrency } from '@/utils/formatCurrency';
import { MapPin, Calendar, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';

interface TicketCardProps {
  ticket: TicketType;
}

const TicketCard = ({ ticket }: TicketCardProps) => {
  return (
    <Card className="group hover:shadow-medium transition-all duration-300 bg-gradient-card border-border overflow-hidden">
      <div className="h-48 bg-muted overflow-hidden">
        {ticket.image_url ? (
          <img 
            src={ticket.image_url} 
            alt={ticket.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full bg-gradient-primary flex items-center justify-center">
            <Ticket className="h-16 w-16 text-primary-foreground opacity-50" />
          </div>
        )}
      </div>
      
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-xl line-clamp-2">{ticket.title}</CardTitle>
          {ticket.category && (
            <Badge variant="secondary" className="shrink-0">
              {ticket.category}
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <p className="text-muted-foreground line-clamp-2 text-sm">
          {ticket.description}
        </p>
        
        <div className="space-y-2">
          {ticket.date && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>{new Date(ticket.date).toLocaleDateString()}</span>
            </div>
          )}
          
          {ticket.location && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span className="line-clamp-1">{ticket.location}</span>
            </div>
          )}
        </div>

        <div className="pt-2">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-foreground">
              {formatCurrency(ticket.price, ticket.currency)}
            </span>
            {ticket.available_seats !== undefined && (
              <span className="text-sm text-muted-foreground">
                {ticket.available_seats} seats left
              </span>
            )}
          </div>
        </div>
      </CardContent>

      <CardFooter>
        <Link to={`/tickets/${ticket.id}`} className="w-full">
          <Button className="w-full bg-gradient-primary hover:opacity-90 font-semibold">
            View Details
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
};

export default TicketCard;
