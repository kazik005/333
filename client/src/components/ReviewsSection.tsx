import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Review, User } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Star, MessageSquare, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";

interface ReviewsSectionProps {
  targetType: "offer" | "article";
  targetId: number;
}

export function ReviewsSection({ targetType, targetId }: ReviewsSectionProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");

  const { data: reviews, isLoading } = useQuery<(Review & { user: User })[]>({
    queryKey: [`/api/reviews/${targetType}/${targetId}`],
  });

  const mutation = useMutation({
    mutationFn: async (newReview: any) => {
      const res = await apiRequest("POST", "/api/reviews", newReview);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/reviews/${targetType}/${targetId}`] });
      setContent("");
      setRating(5);
      toast({
        title: "Отзыв добавлен",
        description: "Спасибо за ваше мнение!",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast({
        title: "Ошибка",
        description: "Войдите, чтобы оставить отзыв",
        variant: "destructive",
      });
      return;
    }
    mutation.mutate({
      targetType,
      targetId,
      rating,
      content,
    });
  };

  return (
    <div className="space-y-8 mt-12">
      <div className="flex items-center gap-2">
        <MessageSquare className="size-6 text-primary" />
        <h2 className="text-2xl font-display font-bold">Отзывы и комментарии</h2>
      </div>

      {user ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Оставить отзыв</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Ваша оценка</Label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="focus:outline-none"
                    >
                      <Star
                        className={`size-6 ${
                          star <= rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Ваш комментарий</Label>
                <Textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Расскажите о своем опыте..."
                  required
                />
              </div>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
                Отправить
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : (
        <div className="bg-muted p-6 rounded-xl text-center">
          <p className="text-muted-foreground mb-4">Войдите в аккаунт, чтобы оставить отзыв.</p>
          <Button variant="outline" asChild>
            <a href="/login">Войти</a>
          </Button>
        </div>
      )}

      <div className="space-y-4">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="size-8 animate-spin text-primary" />
          </div>
        ) : reviews?.length === 0 ? (
          <p className="text-muted-foreground text-center py-8 italic">Отзывов пока нет. Будьте первым!</p>
        ) : (
          reviews?.map((review) => (
            <Card key={review.id}>
              <CardContent className="pt-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="size-10 bg-primary/10 rounded-full flex items-center justify-center font-bold text-primary">
                      {review.user.username[0].toUpperCase()}
                    </div>
                    <div>
                      <div className="font-bold">{review.user.username}</div>
                      <div className="text-xs text-muted-foreground">
                        {review.createdAt && format(new Date(review.createdAt), "d MMMM yyyy HH:mm", { locale: ru })}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`size-4 ${
                          star <= review.rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-foreground leading-relaxed">{review.content}</p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
