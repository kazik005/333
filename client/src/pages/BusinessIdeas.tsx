import { useQuery } from "@tanstack/react-query";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BusinessIdea } from "@shared/schema";
import { Link } from "wouter";
import { Lightbulb, TrendingUp, Wallet } from "lucide-react";

export default function BusinessIdeas() {
  const { data: ideas, isLoading } = useQuery<BusinessIdea[]>({ 
    queryKey: ["/api/business-ideas"] 
  });

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold">Идеи для бизнеса</h1>
        <p className="text-muted-foreground">Каталог проверенных бизнес-идей с расчетами инвестиций и окупаемости.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {ideas?.map((idea) => (
          <Link key={idea.id} href={`/business-ideas/${idea.slug}`}>
            <Card className="hover-elevate cursor-pointer h-full">
              {idea.imageUrl && (
                <div className="aspect-video w-full overflow-hidden rounded-t-xl">
                  <img src={idea.imageUrl} alt={idea.title} className="w-full h-full object-cover" />
                </div>
              )}
              <CardHeader>
                <div className="text-xs font-bold text-primary uppercase mb-2">{idea.category}</div>
                <CardTitle className="text-xl">{idea.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4 mb-4">
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Wallet className="size-4" />
                    <span>{idea.investmentAmount}</span>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <TrendingUp className="size-4" />
                    <span>{idea.profitability}</span>
                  </div>
                </div>
                <p className="text-muted-foreground text-sm line-clamp-3">
                  {idea.summary}
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </Layout>
  );
}
