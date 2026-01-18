import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useCurrencyRates() {
  return useQuery({
    queryKey: [api.currency.get.path],
    queryFn: async () => {
      const res = await fetch(api.currency.get.path);
      if (!res.ok) throw new Error("Failed to fetch rates");
      return await res.json();
    },
    refetchInterval: 60000, // Refresh every minute
  });
}
