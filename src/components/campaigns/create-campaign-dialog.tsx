"use client";

import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CHANNELS } from "@/constants/channels";
import { useCreateCampaign, useUpdateCampaign } from "@/hooks/use-campaigns";
import { campaignSchema, type CampaignFormValues } from "@/validations/campaign";
import type { Campaign } from "@/types";
import { cn } from "cn";

interface CreateCampaignDialogProps {
  /** When provided the dialog edits instead of creating. */
  campaign?: Campaign;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const DEFAULTS: CampaignFormValues = {
  name: "",
  description: "",
  budget: 5000,
  startDate: "",
  endDate: "",
  channels: ["Email"],
};

export function CreateCampaignDialog({
  campaign,
  trigger,
  open: controlledOpen,
  onOpenChange,
}: CreateCampaignDialogProps) {
  const create = useCreateCampaign();
  const update = useUpdateCampaign();
  const isEdit = Boolean(campaign);
  const pending = create.isPending || update.isPending;

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CampaignFormValues>({
    resolver: zodResolver(campaignSchema),
    defaultValues: campaign
      ? {
          name: campaign.name,
          description: campaign.description,
          budget: campaign.budget,
          startDate: campaign.startDate.slice(0, 10),
          endDate: campaign.endDate.slice(0, 10),
          channels: campaign.channels,
        }
      : DEFAULTS,
  });

  useEffect(() => {
    if (create.isSuccess || update.isSuccess) {
      reset(DEFAULTS);
      onOpenChange?.(false);
    }
  }, [create.isSuccess, update.isSuccess, onOpenChange, reset]);

  const channels = useWatch({ control, name: "channels" }) ?? [];

  const onSubmit = (values: CampaignFormValues) => {
    if (campaign) {
      update.mutate({ id: campaign.id, patch: values });
    } else {
      create.mutate(values);
    }
  };

  const fieldError = (name: keyof CampaignFormValues) =>
    errors[name] ? (
      <p role="alert" className="text-xs text-destructive">
        {errors[name]?.message}
      </p>
    ) : null;

  const dialog = (
    <DialogContent className="max-w-xl">
      <DialogHeader>
        <DialogTitle>{isEdit ? "Edit campaign" : "Create campaign"}</DialogTitle>
        <DialogDescription>
          {isEdit
            ? "Update the campaign details below."
            : "Set the basics now — you can refine targeting and budget later."}
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="campaign-name">Campaign name</Label>
          <Input
            id="campaign-name"
            placeholder="e.g. Summer Product Launch"
            {...register("name")}
          />
          {fieldError("name")}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="campaign-description">Description</Label>
          <Textarea
            id="campaign-description"
            rows={3}
            placeholder="What does this campaign aim to achieve?"
            {...register("description")}
          />
          {fieldError("description")}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="campaign-budget">Budget (USD)</Label>
            <Input
              id="campaign-budget"
              type="number"
              min={0}
              step={100}
              {...register("budget", { valueAsNumber: true })}
            />
            {fieldError("budget")}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="campaign-start">Start date</Label>
            <Input id="campaign-start" type="date" {...register("startDate")} />
            {fieldError("startDate")}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="campaign-end">End date</Label>
            <Input id="campaign-end" type="date" {...register("endDate")} />
            {fieldError("endDate")}
          </div>
        </div>

        <div className="space-y-2">
          <Label>Channels</Label>
          <div className="flex flex-wrap gap-2">
            {CHANNELS.map((channel) => {
              const checked = channels.includes(channel);
              return (
                <label
                  key={channel}
                  className={cn(
                    "flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                    checked
                      ? "border-primary/40 bg-primary/10 text-primary"
                      : "bg-background text-muted-foreground hover:bg-muted",
                  )}
                >
                  <Checkbox
                    checked={checked}
                    onCheckedChange={(value) =>
                      setValue(
                        "channels",
                        value
                          ? [...channels, channel]
                          : channels.filter((item) => item !== channel),
                        { shouldValidate: true },
                      )
                    }
                  />
                  {channel}
                </label>
              );
            })}
          </div>
          {fieldError("channels")}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange?.(false)}
            disabled={pending}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? <Loader2 className="size-4 animate-spin" data-slot="icon" /> : null}
            {isEdit ? "Save changes" : "Create campaign"}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );

  if (controlledOpen !== undefined) {
    return (
      <Dialog open={controlledOpen} onOpenChange={onOpenChange}>
        {dialog}
      </Dialog>
    );
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button>
            <Plus className="size-4" data-slot="icon" />
            New Campaign
          </Button>
        )}
      </DialogTrigger>
      {dialog}
    </Dialog>
  );
}
