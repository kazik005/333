import { useQuery } from "@tanstack/react-query";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BusinessIdea } from "@shared/schema";
import { useRoute } from "wouter";
import { Wallet, TrendingUp, Clock, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function BusinessIdeaDetail() {
  const [, params] = useRoute("/business-ideas/:slug");
  const { data: idea, isLoading } = useQuery<BusinessIdea>({ 
    queryKey: [`/api/business-ideas/${params?.slug}`] 
  });

  if (isLoading) return <Layout><div>Загрузка...</div></Layout>;
  if (!idea) return <Layout><div>Идея не найдена</div></Layout>;

  return (
    <Layout>
      <Link href="/business-ideas">
        <Button variant="ghost" className="mb-6">
          <ArrowLeft className="mr-2 size-4" /> Назад к списку
        </Button>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="space-y-4">
            <div className="text-sm font-bold text-primary uppercase">{idea.category}</div>
            <h1 className="text-4xl font-display font-bold">{idea.title}</h1>
            <p className="text-xl text-muted-foreground">{idea.summary}</p>
          </div>

          {idea.imageUrl && (
            <img src={idea.imageUrl} alt={idea.title} className="w-full rounded-2xl shadow-lg" />
          )}

          <div 
            className="prose prose-slate max-w-none dark:prose-invert"
            dangerouslySetInnerHTML={{ __html: idea.content }} 
          />
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Показатели бизнеса</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div className="flex items-center gap-2">
                  <Wallet className="size-5 text-primary" />
                  <span className="text-sm">Инвестиции</span>
                </div>
                <span className="font-bold">{idea.investmentAmount}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div className="flex items-center gap-2">
                  <TrendingUp className="size-5 text-primary" />
                  <span className="text-sm">Окупаемость</span>
                </div>
                <span className="font-bold">{idea.profitability}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
