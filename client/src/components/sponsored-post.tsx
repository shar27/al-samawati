import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, Sparkles } from "lucide-react";
import { useEffect } from "react";

interface SponsoredPostProps {
  id: string;
  headline: string;
  content: string;
  imageUrl?: string | null;
  ctaText?: string | null;
  ctaUrl: string;
  companyName?: string;
  isHalalCertified?: boolean;
}

export function SponsoredPost({
  id,
  headline,
  content,
  imageUrl,
  ctaText = "Learn More",
  ctaUrl,
  companyName = "Advertiser",
  isHalalCertified = false
}: SponsoredPostProps) {
  useEffect(() => {
    fetch(`/api/ads/${id}/impression`, { method: "POST" }).catch(() => {});
  }, [id]);

  const handleClick = () => {
    fetch(`/api/ads/${id}/click`, { method: "POST" }).catch(() => {});
    window.open(ctaUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <Card 
      className="bg-gradient-to-r from-secondary/5 to-primary/5 border-secondary/30"
      data-testid={`card-ad-${id}`}
    >
      <CardContent className="p-4">
        <div className="flex items-center gap-3 mb-3">
          <Avatar className="h-10 w-10 border border-secondary/30">
            <AvatarImage src={imageUrl || undefined} />
            <AvatarFallback className="bg-secondary text-secondary-foreground text-sm font-semibold">
              {companyName.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-foreground">{companyName}</span>
              {isHalalCertified && (
                <Badge variant="outline" className="text-xs border-secondary text-secondary">
                  <Sparkles className="h-3 w-3 mr-1" />
                  Halal Certified
                </Badge>
              )}
            </div>
            <Badge variant="secondary" className="text-xs mt-1">
              Sponsored
            </Badge>
          </div>
        </div>

        <h3 className="font-bold text-lg text-foreground mb-2">{headline}</h3>
        <p className="text-muted-foreground text-sm mb-4">{content}</p>

        {imageUrl && (
          <div className="rounded-lg overflow-hidden mb-4 border border-muted">
            <img
              src={imageUrl}
              alt={headline}
              className="w-full h-48 object-cover"
            />
          </div>
        )}

        <Button
          onClick={handleClick}
          className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground"
          data-testid={`button-ad-cta-${id}`}
        >
          {ctaText}
          <ExternalLink className="h-4 w-4 ml-2" />
        </Button>
      </CardContent>
    </Card>
  );
}
