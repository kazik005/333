import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { motion } from "framer-motion";

interface CreditCalculatorProps {
  compact?: boolean;
}

export function CreditCalculator({ compact = false }: CreditCalculatorProps) {
  const [amount, setAmount] = useState(100000);
  const [term, setTerm] = useState(12);
  const [rate, setRate] = useState(12.5);

  // Monthly payment calculation: P * r * (1 + r)^n / ((1 + r)^n - 1)
  const calculatePayment = () => {
    const r = rate / 100 / 12;
    if (r === 0) return amount / term;
    const payment = amount * r * Math.pow(1 + r, term) / (Math.pow(1 + r, term) - 1);
    return payment;
  };

  const monthlyPayment = calculatePayment();
  const totalPayment = monthlyPayment * term;
  const totalInterest = totalPayment - amount;

  return (
    <div className={`space-y-6 ${compact ? '' : 'p-6 bg-card rounded-2xl border shadow-sm'}`}>
      {!compact && <h2 className="font-display font-bold text-2xl">Credit Calculator</h2>}
      
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <Label>Loan Amount</Label>
            <span className="font-mono font-medium">${amount.toLocaleString()}</span>
          </div>
          <Slider
            value={[amount]}
            onValueChange={(v) => setAmount(v[0])}
            min={1000}
            max={5000000}
            step={1000}
            className="py-2"
          />
          <Input 
            type="number" 
            value={amount} 
            onChange={(e) => setAmount(Number(e.target.value))}
            className="h-9 font-mono"
          />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <Label>Term (Months)</Label>
            <span className="font-mono font-medium">{term} months</span>
          </div>
          <Slider
            value={[term]}
            onValueChange={(v) => setTerm(v[0])}
            min={1}
            max={60}
            step={1}
            className="py-2"
          />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <Label>Interest Rate (%)</Label>
            <span className="font-mono font-medium">{rate}%</span>
          </div>
          <Slider
            value={[rate]}
            onValueChange={(v) => setRate(v[0])}
            min={1}
            max={50}
            step={0.1}
            className="py-2"
          />
        </div>
      </div>

      <div className="pt-4 border-t space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-muted-foreground text-sm">Monthly Pay</span>
          <motion.span 
            key={monthlyPayment}
            initial={{ scale: 1.1, color: "var(--primary)" }}
            animate={{ scale: 1, color: "var(--foreground)" }}
            className="font-display font-bold text-2xl"
          >
            ${Math.round(monthlyPayment).toLocaleString()}
          </motion.span>
        </div>
        
        {!compact && (
          <>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Total Interest</span>
              <span className="font-mono text-destructive font-medium">
                +${Math.round(totalInterest).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Total Payment</span>
              <span className="font-mono font-medium">
                ${Math.round(totalPayment).toLocaleString()}
              </span>
            </div>
          </>
        )}
      </div>

      <Button className="w-full bg-primary hover:bg-primary/90">Apply for Loan</Button>
    </div>
  );
}
