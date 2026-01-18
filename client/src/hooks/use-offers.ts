import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import type { InsertOffer } from "@shared/schema";

export function useOffers(category?: string) {
  return useQuery({
    queryKey: [api.offers.list.path, category],
    queryFn: async () => {
      const url = category 
        ? `${api.offers.list.path}?category=${encodeURIComponent(category)}`
        : api.offers.list.path;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch offers");
      return await res.json();
    },
  });
}

export function useOffer(id: number) {
  return useQuery({
    queryKey: [api.offers.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.offers.get.path, { id });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch offer");
      return await res.json();
    },
    enabled: !!id,
  });
}

export function useCreateOffer() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (data: InsertOffer) => {
      const res = await fetch(api.offers.create.path, {
        method: api.offers.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create offer");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.offers.list.path] });
      toast({ title: "Success", description: "Offer created successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create offer", variant: "destructive" });
    },
  });
}

export function useDeleteOffer() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.offers.delete.path, { id });
      const res = await fetch(url, { method: api.offers.delete.method });
      if (!res.ok) throw new Error("Failed to delete offer");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.offers.list.path] });
      toast({ title: "Success", description: "Offer deleted successfully" });
    },
  });
}
