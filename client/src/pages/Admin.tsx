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
        <h1 className="text-3xl font-display font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">Manage content and AI generation.</p>
      </div>

      <Tabs defaultValue="offers" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-8">
          <TabsTrigger value="offers">Manage Offers</TabsTrigger>
          <TabsTrigger value="articles">Article Generator</TabsTrigger>
        </TabsList>
        
        <TabsContent value="offers">
          <OffersManager />
        </TabsContent>
        
        <TabsContent value="articles">
          <ArticleGenerator />
        </TabsContent>
      </Tabs>
    </Layout>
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
          <CardTitle>Add New Offer</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input name="title" required />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select name="category" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Credit Cards">Credit Cards</SelectItem>
                    <SelectItem value="Loans">Loans</SelectItem>
                    <SelectItem value="Mortgages">Mortgages</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea name="description" required />
            </div>
            <div className="space-y-2">
              <Label>Link</Label>
              <Input name="link" required />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Rate</Label>
                <Input name="interestRate" placeholder="e.g. 5.9%" />
              </div>
              <div className="space-y-2">
                <Label>Amount</Label>
                <Input name="amountRange" placeholder="e.g. 10k-50k" />
              </div>
              <div className="space-y-2">
                <Label>Term</Label>
                <Input name="termRange" placeholder="e.g. 1-5 yrs" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" name="isPromoted" id="isPromoted" className="rounded border-gray-300" />
              <Label htmlFor="isPromoted">Promote this offer</Label>
            </div>
            <Button type="submit" disabled={createOffer.isPending} className="w-full">
              {createOffer.isPending ? "Creating..." : "Create Offer"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {offers?.map(offer => (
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
  const [generated, setGenerated] = useState<{title: string, content: string, summary: string} | null>(null);
  const generate = useGenerateArticle();
  const publish = useCreateArticle();

  const handleGenerate = () => {
    generate.mutate({ topic }, {
      onSuccess: (data) => setGenerated(data)
    });
  };

  const handlePublish = () => {
    if (!generated) return;
    const slug = generated.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    publish.mutate({
      ...generated,
      slug,
      category: "Market News",
      isPublished: true,
      authorId: 1 // Admin user ID usually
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
          <CardTitle>AI Article Generator</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Topic or Keywords</Label>
            <Input 
              value={topic} 
              onChange={e => setTopic(e.target.value)} 
              placeholder="e.g. Future of Crypto in 2025" 
            />
          </div>
          <Button onClick={handleGenerate} disabled={generate.isPending} className="w-full">
            {generate.isPending ? (
              <><Loader2 className="mr-2 size-4 animate-spin" /> Generating...</>
            ) : (
              <><Sparkles className="mr-2 size-4" /> Generate Content</>
            )}
          </Button>
        </CardContent>
      </Card>

      {generated && (
        <Card>
          <CardHeader>
            <CardTitle>Preview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={generated.title} onChange={e => setGenerated({...generated, title: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Summary</Label>
              <Textarea value={generated.summary} onChange={e => setGenerated({...generated, summary: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Content (HTML)</Label>
              <Textarea 
                value={generated.content} 
                onChange={e => setGenerated({...generated, content: e.target.value})} 
                rows={10}
              />
            </div>
            <Button onClick={handlePublish} disabled={publish.isPending} className="w-full bg-green-600 hover:bg-green-700">
              {publish.isPending ? "Publishing..." : "Publish Article"}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
