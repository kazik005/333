import { useState } from "react";
import { Layout } from "@/components/Layout";
import { useForumTopics, useCreateTopic, useForumPosts, useCreatePost } from "@/hooks/use-forum";
import { useRoute } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, MessageCircle, User } from "lucide-react";
import { format } from "date-fns";

export default function ForumPage() {
  const [matchCategory, paramsCategory] = useRoute("/forum/:categoryId");
  const [matchTopic, paramsTopic] = useRoute("/forum/topic/:topicId");
  
  // If we are viewing a list of topics in a category
  if (matchCategory) {
    return <TopicList categoryId={Number(paramsCategory.categoryId)} />;
  }
  
  // If we are viewing a specific topic and its posts
  if (matchTopic) {
    return <PostList topicId={Number(paramsTopic.topicId)} />;
  }
  
  return null;
}

function TopicList({ categoryId }: { categoryId: number }) {
  const { data: topics, isLoading } = useForumTopics(categoryId);
  const { mutate: createTopic, isPending } = useCreateTopic();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createTopic({ categoryId, title, content }, {
      onSuccess: () => {
        setOpen(false);
        setTitle("");
        setContent("");
      }
    });
  };

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold font-display">Темы</h2>
        {user && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>Новая тема</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Создать обсуждение</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input placeholder="Заголовок темы" value={title} onChange={e => setTitle(e.target.value)} required />
                <Textarea placeholder="О чем вы думаете?" value={content} onChange={e => setContent(e.target.value)} required />
                <Button type="submit" disabled={isPending} className="w-full">
                  {isPending ? "Создание..." : "Опубликовать"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="space-y-3">
        {isLoading ? <Loader2 className="animate-spin" /> : topics?.map(topic => (
          <div key={topic.id} className="bg-card p-4 rounded-xl border flex justify-between items-center hover:shadow-md transition-all">
            <div>
              <a href={`/forum/topic/${topic.id}`} className="font-bold text-lg hover:text-primary hover:underline">{topic.title}</a>
              <div className="text-sm text-muted-foreground mt-1">
                от {topic.author.username} • {format(new Date(topic.createdAt!), "d MMM")}
              </div>
            </div>
            <div className="flex items-center gap-1 text-muted-foreground text-sm">
              <MessageCircle className="size-4" /> {topic.views}
            </div>
          </div>
        ))}
        {topics?.length === 0 && <p className="text-muted-foreground">Тем пока нет.</p>}
      </div>
    </Layout>
  );
}

function PostList({ topicId }: { topicId: number }) {
  const { data: posts, isLoading } = useForumPosts(topicId);
  const { mutate: createPost, isPending } = useCreatePost();
  const { user } = useAuth();
  const [content, setContent] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createPost({ topicId, content }, {
      onSuccess: () => setContent("")
    });
  };

  return (
    <Layout>
      <Button variant="ghost" onClick={() => window.history.back()} className="mb-4">Назад к темам</Button>
      
      <div className="space-y-6 mb-8">
        {isLoading ? <Loader2 className="animate-spin" /> : posts?.map((post, idx) => (
          <div key={post.id} className={`flex gap-4 ${idx === 0 ? 'border-b pb-6 mb-6' : ''}`}>
            <div className="flex-shrink-0">
              <div className="size-10 bg-secondary rounded-full flex items-center justify-center font-bold text-secondary-foreground">
                {post.author.username[0].toUpperCase()}
              </div>
            </div>
            <div className="flex-1 bg-card p-4 rounded-xl rounded-tl-none border">
              <div className="flex justify-between items-center mb-2">
                <span className="font-bold text-sm">{post.author.username}</span>
                <span className="text-xs text-muted-foreground">{format(new Date(post.createdAt!), "d MMM, HH:mm")}</span>
              </div>
              <p className="whitespace-pre-wrap">{post.content}</p>
            </div>
          </div>
        ))}
      </div>

      {user ? (
        <form onSubmit={handleSubmit} className="bg-card p-4 rounded-xl border">
          <h3 className="font-bold mb-2">Ответить в тему</h3>
          <Textarea 
            value={content} 
            onChange={e => setContent(e.target.value)} 
            placeholder="Ваш ответ..." 
            className="mb-4 min-h-[100px]"
            required
          />
          <Button type="submit" disabled={isPending}>
            {isPending ? "Отправка..." : "Отправить ответ"}
          </Button>
        </form>
      ) : (
        <div className="p-4 bg-muted/50 rounded-xl text-center">
          Пожалуйста, <a href="/login" className="text-primary hover:underline">войдите</a>, чтобы ответить.
        </div>
      )}
    </Layout>
  );
}
