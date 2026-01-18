import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import type { CreateTopicRequest, CreatePostRequest } from "@shared/schema";

export function useForumCategories() {
  return useQuery({
    queryKey: [api.forum.categories.path],
    queryFn: async () => {
      const res = await fetch(api.forum.categories.path);
      if (!res.ok) throw new Error("Failed to fetch categories");
      return await res.json();
    },
  });
}

export function useForumTopics(categoryId: number) {
  return useQuery({
    queryKey: [api.forum.topics.path, categoryId],
    queryFn: async () => {
      const url = buildUrl(api.forum.topics.path, { categoryId });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch topics");
      return await res.json();
    },
    enabled: !!categoryId,
  });
}

export function useForumPosts(topicId: number) {
  return useQuery({
    queryKey: [api.forum.posts.path, topicId],
    queryFn: async () => {
      const url = buildUrl(api.forum.posts.path, { topicId });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch posts");
      return await res.json();
    },
    enabled: !!topicId,
  });
}

export function useCreateTopic() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: CreateTopicRequest) => {
      const res = await fetch(api.forum.createTopic.path, {
        method: api.forum.createTopic.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create topic");
      return await res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.forum.topics.path] });
      toast({ title: "Topic Created", description: "Join the discussion!" });
    },
  });
}

export function useCreatePost() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: CreatePostRequest) => {
      const res = await fetch(api.forum.createPost.path, {
        method: api.forum.createPost.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create post");
      return await res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.forum.posts.path, variables.topicId] });
      toast({ title: "Posted", description: "Your reply has been added." });
    },
  });
}
