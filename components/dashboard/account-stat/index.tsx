import React from "react";
import NumberFlow from "@number-flow/react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bullet } from "@/components/ui/bullet";
import { cn } from "@/lib/utils";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AccountStatProps {
  accountName: string;
  accountType: "saving" | "general" | "primary" | "salary" | "offers" | "cash";
  accountColor: string;
  currentAmount: number;
  showAmount: boolean;
  onToggleShow: () => void;
  monthlyIncome: number;
  monthlySpending: number;
}

export default function AccountStat({
  accountName,
  accountType,
  accountColor,
  currentAmount,
  showAmount,
  onToggleShow,
  monthlyIncome,
  monthlySpending,
}: AccountStatProps) {
  // Calculate direction and intent based on income vs spending
  const netFlow = monthlyIncome - monthlySpending;
  const direction = netFlow >= 0 ? "up" : "down";
  const intent = netFlow >= 0 ? "positive" : "negative";

  const getIntentClassName = () => {
    if (intent === "positive") return "text-success";
    if (intent === "negative") return "text-destructive";
    return "text-muted-foreground";
  };

  return (
    <Card className="relative overflow-hidden">
      <div
        className="absolute top-0 left-0 w-1 h-full"
        style={{ backgroundColor: accountColor }}
      />

      <CardHeader className="flex items-center justify-between pl-6">
        <CardTitle className="flex items-center gap-2.5">
          <Bullet />
          {accountName}
        </CardTitle>
        <Badge variant="secondary" className="uppercase text-xs">
          {accountType}
        </Badge>
      </CardHeader>

      <CardContent className="bg-accent flex-1 pt-2 md:pt-6 overflow-clip relative pl-6">
        <div className="flex items-center">
          {accountType === "saving" ? (
            <div className="flex items-center gap-2">
              <span className="text-4xl md:text-5xl font-display">
                {showAmount ? (
                  <NumberFlow
                    value={currentAmount}
                    prefix="₹"
                    format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
                  />
                ) : (
                  "••••••"
                )}
              </span>
              <Button
                size="sm"
                variant="ghost"
                onClick={onToggleShow}
                className="h-8 w-8 p-0"
              >
                {showAmount ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </Button>
            </div>
          ) : (
            <span className="text-4xl md:text-5xl font-display">
              <NumberFlow
                value={currentAmount}
                prefix="₹"
                format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
              />
            </span>
          )}
        </div>

        {(monthlyIncome > 0 || monthlySpending > 0) && (
          <div className="justify-between mt-2">
            <p className="text-xs md:text-sm font-medium text-muted-foreground tracking-wide">
              {netFlow >= 0 ? "+" : ""}₹{Math.abs(netFlow).toFixed(2)} this month
            </p>
          </div>
        )}

        {/* Marquee Animation */}
        {(monthlyIncome > 0 || monthlySpending > 0) && (
          <div className="absolute top-0 right-0 w-14 h-full pointer-events-none overflow-hidden group">
            <div
              className={cn(
                "flex flex-col transition-all duration-500",
                "group-hover:scale-105 group-hover:brightness-110",
                getIntentClassName(),
                direction === "up"
                  ? "animate-marquee-up"
                  : "animate-marquee-down"
              )}
            >
              <div
                className={cn(
                  "flex",
                  direction === "up" ? "flex-col-reverse" : "flex-col"
                )}
              >
                {Array.from({ length: 6 }, (_, i) => (
                  <Arrow key={i} direction={direction} index={i} />
                ))}
              </div>
              <div
                className={cn(
                  "flex",
                  direction === "up" ? "flex-col-reverse" : "flex-col"
                )}
              >
                {Array.from({ length: 6 }, (_, i) => (
                  <Arrow key={i} direction={direction} index={i} />
                ))}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface ArrowProps {
  direction: "up" | "down";
  index: number;
}

const Arrow = ({ direction, index }: ArrowProps) => {
  const staggerDelay = index * 0.15;
  const phaseDelay = (index % 3) * 0.8;

  return (
    <span
      style={{
        animationDelay: `${staggerDelay + phaseDelay}s`,
        animationDuration: "3s",
        animationTimingFunction: "cubic-bezier(0.4, 0.0, 0.2, 1)",
      }}
      className={cn(
        "text-center text-5xl size-14 font-display leading-none block",
        "transition-all duration-700 ease-out",
        "animate-marquee-pulse",
        "will-change-transform"
      )}
    >
      {direction === "up" ? "↑" : "↓"}
    </span>
  );
};
