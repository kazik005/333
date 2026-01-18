import { useState } from "react";
import { Layout } from "@/components/Layout";
import { useOffers } from "@/hooks/use-offers";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Wallet, ShieldCheck, TrendingUp, Loader2 } from "lucide-react";

export default function Offers() {
  const [filter, setFilter] = useState<string | undefined>(undefined);
  const { data: offers, isLoading } = useOffers(filter);

  const categories = [
    { id: undefined, label: "Все офферы" },
    { id: "Кредитные карты", label: "Кредитные карты", icon: Wallet },
    { id: "Кредиты", label: "Кредиты", icon: TrendingUp },
    { id: "Ипотека", label: "Ипотека", icon: ShieldCheck },
  ];

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold mb-4">Финансовые офферы</h1>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <Button
              key={String(cat.id)}
              variant={filter === cat.id ? "default" : "outline"}
              onClick={() => setFilter(cat.id)}
              className="rounded-full"
            >
              {cat.icon && <cat.icon className="mr-2 size-4" />}
              {cat.label}
            </Button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="space-y-4">
          {offers?.map((offer, idx) => (
            <motion.div
              key={offer.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-card rounded-2xl p-6 border shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row gap-6 items-center"
            >
              <div className="w-full md:w-48 h-32 bg-secondary/50 rounded-xl flex items-center justify-center flex-shrink-0">
                <span className="text-primary font-bold">{offer.category}</span>
              </div>
              
              <div className="flex-1 text-center md:text-left">
                <div className="flex flex-col md:flex-row md:items-center gap-2 mb-2">
                  <h3 className="font-bold text-xl">{offer.title}</h3>
                  {offer.isPromoted && <Badge variant="secondary" className="text-yellow-600 bg-yellow-100 w-fit mx-auto md:mx-0">Популярное</Badge>}
                </div>
                <p className="text-muted-foreground mb-4 max-w-2xl">{offer.description}</p>
                
                <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm">
                  <div className="px-3 py-1 bg-muted rounded-lg">
                    <span className="text-muted-foreground mr-2">Ставка:</span>
                    <span className="font-bold text-foreground">{offer.interestRate}</span>
                  </div>
                  <div className="px-3 py-1 bg-muted rounded-lg">
                    <span className="text-muted-foreground mr-2">Лимит:</span>
                    <span className="font-bold text-foreground">{offer.amountRange}</span>
                  </div>
                  <div className="px-3 py-1 bg-muted rounded-lg">
                    <span className="text-muted-foreground mr-2">Срок:</span>
                    <span className="font-bold text-foreground">{offer.termRange}</span>
                  </div>
                </div>
              </div>

              <div className="flex-shrink-0 w-full md:w-auto">
                <a href={offer.link} target="_blank" rel="noopener noreferrer">
                  <Button size="lg" className="w-full md:w-auto rounded-xl px-8">Подробнее</Button>
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </Layout>
  );
}
