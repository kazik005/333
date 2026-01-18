import { useCurrencyRates } from "@/hooks/use-currency";
import { ArrowUp, ArrowDown, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";

export function CurrencyWidget() {
  const { data: rates, isLoading } = useCurrencyRates();

  return (
    <div className="bg-card rounded-2xl p-6 shadow-sm border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display font-semibold text-lg">Exchange Rates</h3>
        {isLoading && <RefreshCw className="size-4 animate-spin text-muted-foreground" />}
      </div>

      <div className="space-y-3">
        {isLoading ? (
          Array(3).fill(0).map((_, i) => (
            <div key={i} className="h-10 bg-muted/50 rounded-lg animate-pulse" />
          ))
        ) : (
          rates?.map((rate) => (
            <div key={rate.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm">{rate.pair.split('/')[0]}</span>
                <span className="text-xs text-muted-foreground">/ {rate.pair.split('/')[1]}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-medium">{Number(rate.rate).toFixed(2)}</span>
                {/* Randomly showing change for demo since we don't have historical data yet */}
                {Math.random() > 0.5 ? (
                  <ArrowUp className="size-3 text-green-500" />
                ) : (
                  <ArrowDown className="size-3 text-destructive" />
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
