import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { useAuth } from "@/providers/auth-provider";

/**
 * Standard way to read a cached collection in CampaignX.
 *
 * Keys are scoped to the signed-in user + role (`["dashboard", user.id,
 * user.role]`) so one user's cached data can never be served to another —
 * combined with QueryProvider clearing the cache on every session change.
 */
export function useCollection<T>(
  key: readonly unknown[],
  fetcher: () => Promise<T>,
): UseQueryResult<T, Error> {
  const { user } = useAuth();
  return useQuery<T, Error>({
    queryKey: [...key, "scope", user?.id ?? "anon", user?.role ?? "signed-out"],
    queryFn: fetcher,
  });
}
