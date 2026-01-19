import { useState } from "react";
import { Layout } from "@/components/Layout";
import { useAuth } from "@/hooks/use-auth";
import { useCreateOffer, useDeleteOffer, useOffers } from "@/hooks/use-offers";
import { useCreateArticle, useGenerateArticle } from "@/hooks/use-articles";
import { useLocation } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Sparkles, Trash2, Plus } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { News, BusinessIdea, ForumCategory } from "@shared/schema";

export default function Admin() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  if (!user || user.role !== 'admin') {
    setLocation("/");
    return null;
  }

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold">Панель администратора</h1>
        <p className="text-muted-foreground">Управление контентом и генерация AI-статей.</p>
      </div>

      <Tabs defaultValue="offers" className="w-full">
        <TabsList className="grid w-full grid-cols-5 mb-8">
          <TabsTrigger value="offers">Управление офферами</TabsTrigger>
          <TabsTrigger value="articles">Генератор статей</TabsTrigger>
          <TabsTrigger value="news">Управление новостями</TabsTrigger>
          <TabsTrigger value="business">Бизнес-идеи</TabsTrigger>
          <TabsTrigger value="forum">Форум</TabsTrigger>
        </TabsList>
        
        <TabsContent value="offers">
          <OffersManager />
        </TabsContent>
        
        <TabsContent value="articles">
          <ArticleGenerator />
        </TabsContent>

        <TabsContent value="news">
          <NewsManager />
        </TabsContent>

        <TabsContent value="business">
          <BusinessIdeasManager />
        </TabsContent>

        <TabsContent value="forum">
          <ForumManager />
        </TabsContent>
      </Tabs>
    </Layout>
  );
}

function NewsManager() {
  const queryClient = useQueryClient();
  const { data: newsItems } = useQuery<News[]>({ queryKey: ["/api/news"] });
  const [topic, setTopic] = useState("");
  const [url, setUrl] = useState("");
  const [generated, setGenerated] = useState<{title: string, content: string, summary: string, imageUrl?: string, sourceUrl?: string} | null>(null);
  
  const generate = useMutation({
    mutationFn: async (data: { topic: string }) => {
      const res = await apiRequest("POST", "/api/articles/generate", data);
      return res.json();
    },
    onSuccess: (data) => setGenerated(data)
  });

  const parse = useMutation({
    mutationFn: async (data: { url: string }) => {
      const res = await apiRequest("POST", "/api/news/parse", data);
      return res.json();
    },
    onSuccess: (data) => setGenerated(data)
  });

  const rewrite = useMutation({
    mutationFn: async (data: { content: string }) => {
      const res = await apiRequest("POST", "/api/news/rewrite", data);
      return res.json();
    },
    onSuccess: (data) => {
      if (generated) setGenerated({ ...generated, content: data.content });
    }
  });

  const publish = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/news", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/news"] });
      setGenerated(null);
      setTopic("");
      setUrl("");
    }
  });

  const deleteNews = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/news/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/news"] });
    }
  });

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Добавить новость</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Ссылка для парсинга</Label>
              <div className="flex gap-2">
                <Input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://..." />
                <Button onClick={() => parse.mutate({ url })} disabled={parse.isPending}>
                  {parse.isPending ? <Loader2 className="size-4 animate-spin" /> : "Спарсить"}
                </Button>
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
              <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-2 text-muted-foreground">ИЛИ</span></div>
            </div>
            <div className="space-y-2">
              <Label>Тема для генерации</Label>
              <div className="flex gap-2">
                <Input value={topic} onChange={e => setTopic(e.target.value)} placeholder="О чем новость?" />
                <Button onClick={() => generate.mutate({ topic })} disabled={generate.isPending}>
                  {generate.isPending ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                </Button>
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
              <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-2 text-muted-foreground">ИЛИ</span></div>
            </div>

            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => setGenerated({ title: "", content: "", summary: "" })}
            >
              <Plus className="mr-2 h-4 w-4" /> Ввести вручную
            </Button>
          </CardContent>

        </Card>

        <div className="space-y-4">
          <h3 className="font-bold">Последние новости</h3>
          {newsItems?.map(item => (
            <div key={item.id} className="bg-card p-4 rounded-xl border flex justify-between items-center">
              <div className="min-w-0">
                <div className="font-bold truncate">{item.title}</div>
                <div className="text-xs text-muted-foreground">{item.category}</div>
              </div>
              <Button variant="destructive" size="icon" onClick={() => deleteNews.mutate(item.id)} disabled={deleteNews.isPending}>
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {generated && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Предпросмотр</CardTitle>
            <Button variant="outline" size="sm" onClick={() => rewrite.mutate({ content: generated.content })} disabled={rewrite.isPending}>
              {rewrite.isPending ? <Loader2 className="size-4 animate-spin" /> : "Уникализировать AI"}
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Заголовок</Label>
              <Input value={generated.title} onChange={e => setGenerated({...generated, title: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Краткое описание</Label>
              <Textarea value={generated.summary} onChange={e => setGenerated({...generated, summary: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Контент (HTML)</Label>
              <Textarea value={generated.content} onChange={e => setGenerated({...generated, content: e.target.value})} rows={10} />
            </div>
            <div className="space-y-2">
              <Label>Ссылка на изображение</Label>
              <Input value={generated.imageUrl || ""} onChange={e => setGenerated({...generated, imageUrl: e.target.value})} placeholder="https://..." />
            </div>
            <Button onClick={() => publish.mutate({
              ...generated,
              slug: generated.title.toLowerCase().replace(/[^a-z0-9а-яё]+/g, '-'),
              category: "Новости",
              isPublished: true
            })} disabled={publish.isPending} className="w-full bg-green-600 hover:bg-green-700">
              {publish.isPending ? "Публикация..." : "Опубликовать"}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function OffersManager() {
  const { data: offers } = useOffers();
  const createOffer = useCreateOffer();
  const deleteOffer = useDeleteOffer();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createOffer.mutate({
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      link: formData.get("link") as string,
      category: formData.get("category") as string,
      interestRate: formData.get("interestRate") as string,
      amountRange: formData.get("amountRange") as string,
      termRange: formData.get("termRange") as string,
      imageUrl: formData.get("imageUrl") as string || null,
      isPromoted: formData.get("isPromoted") === "on",
    }, {
      onSuccess: () => {
        (e.target as HTMLFormElement).reset();
      }
    });
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <Card>
        <CardHeader>
          <CardTitle>Добавить новый оффер</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Название</Label>
                <Input name="title" required />
              </div>
              <div className="space-y-2">
                <Label>Категория</Label>
                <Select name="category" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Выберите" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Кредитные карты">Кредитные карты</SelectItem>
                    <SelectItem value="Кредиты">Кредиты</SelectItem>
                    <SelectItem value="Ипотека">Ипотека</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Описание</Label>
              <Textarea name="description" required />
            </div>
            <div className="space-y-2">
              <Label>Ссылка</Label>
              <Input name="link" required />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Ставка</Label>
                <Input name="interestRate" placeholder="напр. 5.9%" />
              </div>
              <div className="space-y-2">
                <Label>Сумма</Label>
                <Input name="amountRange" placeholder="напр. 10т-50т" />
              </div>
              <div className="space-y-2">
                <Label>Срок</Label>
                <Input name="termRange" placeholder="напр. 1-5 лет" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Ссылка на изображение</Label>
              <Input name="imageUrl" placeholder="https://... (необязательно)" />
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" name="isPromoted" id="isPromoted" className="rounded border-gray-300" />
              <Label htmlFor="isPromoted">Продвигать этот оффер</Label>
            </div>
            <Button type="submit" disabled={createOffer.isPending} className="w-full">
              {createOffer.isPending ? "Создание..." : "Создать оффер"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {offers?.map((offer: any) => (
          <div key={offer.id} className="bg-card p-4 rounded-xl border flex justify-between items-center">
            <div>
              <div className="font-bold">{offer.title}</div>
              <div className="text-xs text-muted-foreground">{offer.category}</div>
            </div>
            <Button 
              variant="destructive" 
              size="icon" 
              onClick={() => deleteOffer.mutate(offer.id)}
              disabled={deleteOffer.isPending}
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ArticleGenerator() {
  const [topic, setTopic] = useState("");
  const [generated, setGenerated] = useState<{title: string, content: string, summary: string, imageUrl?: string} | null>(null);
  const generate = useGenerateArticle();
  const publish = useCreateArticle();

  const handleGenerate = () => {
    generate.mutate({ topic }, {
      onSuccess: (data) => setGenerated(data)
    });
  };

  const handlePublish = () => {
    if (!generated) return;
    const slug = generated.title.toLowerCase().replace(/[^a-z0-9а-яё]+/g, '-');
    publish.mutate({
      ...generated,
      slug,
      category: "Новости рынка",
      isPublished: true,
      authorId: 1,
      imageUrl: generated.imageUrl || null
    }, {
      onSuccess: () => {
        setGenerated(null);
        setTopic("");
      }
    });
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <Card>
        <CardHeader>
          <CardTitle>AI Генератор статей</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Тема или ключевые слова</Label>
            <Input 
              value={topic} 
              onChange={e => setTopic(e.target.value)} 
              placeholder="напр. Будущее криптовалют в 2025 году" 
            />
          </div>
          <Button onClick={handleGenerate} disabled={generate.isPending} className="w-full">
            {generate.isPending ? (
              <><Loader2 className="mr-2 size-4 animate-spin" /> Генерация...</>
            ) : (
              <><Sparkles className="mr-2 size-4" /> Сгенерировать контент</>
            )}
          </Button>
          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-2 text-muted-foreground">ИЛИ</span></div>
          </div>
          <Button 
            variant="outline" 
            className="w-full"
            onClick={() => setGenerated({ title: "", content: "", summary: "", imageUrl: "" })}
          >
            <Plus className="mr-2 h-4 w-4" /> Ввести вручную
          </Button>
        </CardContent>
      </Card>

      {generated && (
        <Card>
          <CardHeader>
            <CardTitle>Предпросмотр и редактирование</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Заголовок</Label>
              <Input value={generated.title} onChange={e => setGenerated({...generated, title: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Краткое описание</Label>
              <Textarea value={generated.summary} onChange={e => setGenerated({...generated, summary: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Контент (HTML)</Label>
              <Textarea 
                value={generated.content} 
                onChange={e => setGenerated({...generated, content: e.target.value})} 
                rows={10}
              />
            </div>
            <div className="space-y-2">
              <Label>Ссылка на изображение</Label>
              <Input 
                value={generated.imageUrl || ""} 
                onChange={e => setGenerated({...generated, imageUrl: e.target.value})} 
                placeholder="https://..."
              />
            </div>
            <Button onClick={handlePublish} disabled={publish.isPending} className="w-full bg-green-600 hover:bg-green-700">
              {publish.isPending ? "Публикация..." : "Опубликовать статью"}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function BusinessIdeasManager() {
  const queryClient = useQueryClient();
  const { data: ideas } = useQuery<BusinessIdea[]>({ queryKey: ["/api/business-ideas"] });
  const [topic, setTopic] = useState("");
  const [url, setUrl] = useState("");
  const [generated, setGenerated] = useState<Partial<BusinessIdea> | null>(null);

  const generate = useMutation({
    mutationFn: async (data: { topic: string }) => {
      const res = await apiRequest("POST", "/api/business-ideas/generate", data);
      return res.json();
    },
    onSuccess: (data) => setGenerated(data)
  });

  const publish = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/business-ideas", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/business-ideas"] });
      setGenerated(null);
      setTopic("");
      setUrl("");
    }
  });

  const deleteIdea = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/business-ideas/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/business-ideas"] });
    }
  });

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle>Новая бизнес-идея</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Ссылка для парсинга</Label>
              <div className="flex gap-2">
                <Input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://..." />
                <Button variant="outline">Спарсить</Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Тема для AI генерации</Label>
              <div className="flex gap-2">
                <Input value={topic} onChange={e => setTopic(e.target.value)} placeholder="напр. Кофейня самообслуживания" />
                <Button onClick={() => generate.mutate({ topic })} disabled={generate.isPending}>
                  {generate.isPending ? <Loader2 className="animate-spin" /> : <Sparkles />}
                </Button>
              </div>
            </div>
            <Button variant="outline" className="w-full" onClick={() => setGenerated({ title: "", content: "", summary: "", category: "Услуги" })}>
              <Plus className="mr-2" /> Добавить вручную
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <h3 className="font-bold">Последние идеи</h3>
          {ideas?.map(idea => (
            <div key={idea.id} className="bg-card p-4 rounded-xl border flex justify-between items-center">
              <div className="min-w-0">
                <div className="font-bold truncate">{idea.title}</div>
                <div className="text-xs text-muted-foreground">{idea.category}</div>
              </div>
              <Button variant="destructive" size="icon" onClick={() => deleteIdea.mutate(idea.id)}>
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {generated && (
        <Card>
          <CardHeader><CardTitle>Редактирование идеи</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Заголовок</Label>
              <Input value={generated.title || ""} onChange={e => setGenerated({...generated, title: e.target.value})} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Инвестиции</Label>
                <Input value={generated.investmentAmount || ""} onChange={e => setGenerated({...generated, investmentAmount: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Доходность</Label>
                <Input value={generated.profitability || ""} onChange={e => setGenerated({...generated, profitability: e.target.value})} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Контент</Label>
              <Textarea value={generated.content || ""} onChange={e => setGenerated({...generated, content: e.target.value})} rows={8} />
            </div>
            <Button onClick={() => publish.mutate({...generated, slug: generated.title?.toLowerCase().replace(/[^a-z0-9а-яё]+/g, '-'), isPublished: true, category: generated.category || "Услуги"})} className="w-full">Опубликовать</Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function ForumManager() {
  const queryClient = useQueryClient();
  const { data: categories } = useQuery<ForumCategory[]>({ queryKey: ["/api/forum/categories"] });
  const [newCat, setNewCat] = useState({ name: "", description: "" });

  const createCat = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/forum/categories", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forum/categories"] });
      setNewCat({ name: "", description: "" });
    }
  });

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader><CardTitle>Добавить категорию форума</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Название</Label>
              <Input value={newCat.name} onChange={e => setNewCat({...newCat, name: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Описание</Label>
              <Input value={newCat.description} onChange={e => setNewCat({...newCat, description: e.target.value})} />
            </div>
          </div>
          <Button onClick={() => createCat.mutate({...newCat, slug: newCat.name.toLowerCase().replace(/[^a-z0-9а-яё]+/g, '-')})}>Создать</Button>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h3 className="font-bold">Существующие категории</h3>
        {categories?.map(cat => (
          <div key={cat.id} className="bg-card p-4 rounded-xl border flex justify-between items-center">
            <div>
              <div className="font-bold">{cat.name}</div>
              <div className="text-sm text-muted-foreground">{cat.description}</div>
            </div>
            <Button variant="outline" size="sm">Редактировать</Button>
          </div>
        ))}
      </div>
    </div>
  );
}
