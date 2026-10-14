import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useCollection } from "./use-collection";
import { campaignService, type CampaignInput } from "@/services/campaign.service";
import type { Campaign } from "@/types";

export function useCampaigns() {
  return useCollection(["campaigns"], campaignService.list);
}

export function useCampaign(id: string) {
  return useCollection(["campaigns", id], () => campaignService.getById(id));
}

export function useCreateCampaign() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CampaignInput) => campaignService.create(input),
    onSuccess: (campaign) => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "stats"] });
      toast.success(`${campaign.name} created successfully.`);
    },
    onError: () => toast.error("Something went wrong. Campaign was not created."),
  });
}

export function useDeleteCampaign() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => campaignService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      toast.success("Campaign deleted successfully.");
    },
    onError: () => toast.error("Something went wrong."),
  });
}

export function useUpdateCampaign() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<Campaign> }) =>
      campaignService.update(id, patch),
    onSuccess: (campaign) => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      queryClient.invalidateQueries({ queryKey: ["campaigns", campaign.id] });
      toast.success("Campaign updated successfully.");
    },
    onError: () => toast.error("Something went wrong."),
  });
}
