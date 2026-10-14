"use client";

import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CAMPAIGNS } from "@/mocks";
import { leadService } from "@/services/lead.service";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { LEAD_SOURCES, leadSchema, type LeadFormValues } from "@/validations/lead";

const DEFAULTS: LeadFormValues = {
  name: "",
  email: "",
  phone: "",
  organization: "",
  source: "Website",
  campaign: CAMPAIGNS[0].name,
  value: 5000,
};

export function AddLeadDialog({
  open,
  onOpenChange,
  trigger,
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
}) {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadSchema),
    defaultValues: DEFAULTS,
  });

  useEffect(() => {
    if (!open) reset(DEFAULTS);
  }, [open, reset]);

  const source = useWatch({ control, name: "source" });
  const campaign = useWatch({ control, name: "campaign" });

  const onSubmit = async (values: LeadFormValues) => {
    try {
      await leadService.create(values);
      await queryClient.invalidateQueries({ queryKey: ["leads"] });
      toast.success("Lead added successfully.");
      reset(DEFAULTS);
      onOpenChange?.(false);
    } catch {
      toast.error("Something went wrong. The lead was not added.");
    }
  };

  const fieldError = (name: keyof LeadFormValues) =>
    errors[name] ? (
      <p role="alert" className="text-xs text-destructive">
        {errors[name]?.message}
      </p>
    ) : null;

  const form = (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="lead-name">Full name</Label>
          <Input id="lead-name" placeholder="Elena Vasquez" {...register("name")} />
          {fieldError("name")}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="lead-email">Email</Label>
          <Input
            id="lead-email"
            type="email"
            placeholder="elena@company.com"
            {...register("email")}
          />
          {fieldError("email")}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="lead-phone">Phone</Label>
          <Input id="lead-phone" placeholder="+1 (212) 555-0143" {...register("phone")} />
          {fieldError("phone")}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="lead-org">Organization</Label>
          <Input id="lead-org" placeholder="Northwind Labs" {...register("organization")} />
          {fieldError("organization")}
        </div>
        <div className="space-y-1.5">
          <Label>Source</Label>
          <Select
            value={source}
            onValueChange={(value) =>
              setValue("source", value as LeadFormValues["source"], {
                shouldValidate: true,
              })
            }
          >
            <SelectTrigger className="w-full" aria-label="Lead source">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LEAD_SOURCES.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {fieldError("source")}
        </div>
        <div className="space-y-1.5">
          <Label>Expected value (USD)</Label>
          <Input
            type="number"
            min={0}
            step={100}
            {...register("value", { valueAsNumber: true })}
          />
          {fieldError("value")}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Campaign</Label>
        <Select
          value={campaign}
          onValueChange={(value) => setValue("campaign", value, { shouldValidate: true })}
        >
          <SelectTrigger className="w-full" aria-label="Campaign">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CAMPAIGNS.map((option) => (
              <SelectItem key={option.id} value={option.name}>
                {option.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {fieldError("campaign")}
      </div>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={() => onOpenChange?.(false)}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="size-4 animate-spin" data-slot="icon" /> : null}
          Add lead
        </Button>
      </DialogFooter>
    </form>
  );

  if (open !== undefined) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Add lead</DialogTitle>
            <DialogDescription>
              Capture a new prospect and route it to the right campaign.
            </DialogDescription>
          </DialogHeader>
          {form}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button>
            <UserPlus className="size-4" data-slot="icon" /> Add Lead
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Add lead</DialogTitle>
          <DialogDescription>
            Capture a new prospect and route it to the right campaign.
          </DialogDescription>
        </DialogHeader>
        {form}
      </DialogContent>
    </Dialog>
  );
}
