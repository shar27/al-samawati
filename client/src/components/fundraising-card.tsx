import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Building2, CheckCircle2, Users, Calendar, Heart, ExternalLink } from "lucide-react";

interface FundraisingCardProps {
  id: string;
  title: string;
  description: string;
  imageUrl?: string | null;
  goalAmount: number;
  raisedAmount: number;
  currency?: string;
  category: string;
  deadline?: string | null;
  launchGoodUrl?: string | null;
  owner: {
    id: string;
    name: string;
    avatar?: string | null;
  };
  mosque?: {
    id: string;
    name: string;
    isVerified: boolean;
  } | null;
  ownerMembership?: {
    role: string;
    status: string;
  } | null;
  onDonate?: () => void;
}

export function FundraisingCard({
  id,
  title,
  description,
  imageUrl,
  goalAmount,
  raisedAmount,
  currency = "USD",
  category,
  deadline,
  launchGoodUrl,
  owner,
  mosque,
  ownerMembership,
  onDonate
}: FundraisingCardProps) {
  const progress = Math.min((raisedAmount / goalAmount) * 100, 100);
  const formatAmount = (cents: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
    }).format(cents / 100);
  };

  const getCategoryColor = (cat: string) => {
    const colors: Record<string, string> = {
      education: "bg-blue-500/20 text-blue-400",
      healthcare: "bg-red-500/20 text-red-400",
      mosque: "bg-secondary/20 text-secondary",
      emergency: "bg-orange-500/20 text-orange-400",
      community: "bg-green-500/20 text-green-400",
      other: "bg-gray-500/20 text-gray-400",
    };
    return colors[cat] || colors.other;
  };

  return (
    <Card 
      className="overflow-hidden hover:shadow-lg transition-shadow"
      data-testid={`card-fundraising-${id}`}
    >
      {imageUrl && (
        <div className="relative h-48 overflow-hidden">
          <img
            src={imageUrl}
            alt={title}
            className="w-full h-full object-cover"
          />
          <Badge className={`absolute top-3 left-3 ${getCategoryColor(category)}`}>
            {category.charAt(0).toUpperCase() + category.slice(1)}
          </Badge>
        </div>
      )}
      
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold text-lg text-foreground line-clamp-2">{title}</h3>
        </div>
        
        {mosque && (
          <div className="flex items-center gap-2 mt-2">
            <Badge 
              variant="outline" 
              className={`${mosque.isVerified ? 'border-secondary text-secondary' : 'border-muted text-muted-foreground'}`}
            >
              <Building2 className="h-3 w-3 mr-1" />
              {mosque.name}
              {mosque.isVerified && <CheckCircle2 className="h-3 w-3 ml-1 text-secondary" />}
            </Badge>
          </div>
        )}
      </CardHeader>
      
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground line-clamp-2">{description}</p>
        
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="font-semibold text-secondary">{formatAmount(raisedAmount)}</span>
            <span className="text-muted-foreground">of {formatAmount(goalAmount)}</span>
          </div>
          <Progress value={progress} className="h-2" />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{Math.round(progress)}% funded</span>
            {deadline && (
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {new Date(deadline).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>
        
        <div className="flex items-center justify-between pt-2 border-t border-muted">
          <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
              <AvatarImage src={owner.avatar || undefined} />
              <AvatarFallback className="bg-primary/20 text-primary text-xs">
                {owner.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="text-sm font-medium">{owner.name}</span>
              {ownerMembership && ownerMembership.status === "approved" && (
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3 text-secondary" />
                  Verified {ownerMembership.role}
                </span>
              )}
            </div>
          </div>
          
          <div className="flex gap-2">
            {launchGoodUrl && (
              <Button 
                size="sm" 
                variant="outline"
                className="border-[#00a86b] text-[#00a86b] hover:bg-[#00a86b]/10"
                onClick={() => window.open(launchGoodUrl, '_blank')}
                data-testid={`button-launchgood-${id}`}
              >
                <ExternalLink className="h-4 w-4 mr-1" />
                LaunchGood
              </Button>
            )}
            <Button 
              size="sm" 
              className="bg-secondary hover:bg-secondary/90"
              onClick={onDonate}
              data-testid={`button-donate-${id}`}
            >
              <Heart className="h-4 w-4 mr-1" />
              Donate
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
