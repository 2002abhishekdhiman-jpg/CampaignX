"use client";

import { useMemo, useState } from "react";
import { UserPlus } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import { Can } from "@/components/common/can";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { UserChip } from "@/components/common/user-chip";
import { TableSkeleton } from "@/components/common/skeletons";
import { ErrorState } from "@/components/common/states";
import { DataTable } from "@/components/tables/data-table";
import { createAppColumnHelper } from "@/components/tables/table-factory";
import { CAMPAIGNS } from "@/mocks";
import { useContacts } from "@/hooks/use-modules";
import { contactService } from "@/services/contact.service";
import { useAuth } from "@/providers/auth-provider";
import type { Contact, ContactStatus } from "@/types";

const helper = createAppColumnHelper<Contact>();

const contactSchema = z.object({
  name: z.string().min(2, "Full name is required."),
  email: z.string().email("Enter a valid email address."),
  phone: z.string().min(7, "Enter a valid phone number."),
  organization: z.string().min(2, "Organization is required."),
  campaign: z.string().min(1, "Pick a campaign."),
});

type ContactFormValues = z.infer<typeof contactSchema>;

function AddContactDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", phone: "", organization: "", campaign: CAMPAIGNS[0].name },
  });

  const campaign = useWatch({ control, name: "campaign" });

  const onSubmit = async (values: ContactFormValues) => {
    try {
      await contactService.create(values);
      await queryClient.invalidateQueries({ queryKey: ["contacts"] });
      toast.success("Contact added successfully.");
      reset();
      onOpenChange(false);
    } catch {
      toast.error("Something went wrong.");
    }
  };

  const fieldError = (name: keyof ContactFormValues) =>
    errors[name] ? (
      <p role="alert" className="text-xs text-destructive">
        {errors[name]?.message}
      </p>
    ) : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Add contact</DialogTitle>
          <DialogDescription>Add a person to your workspace directory.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="contact-name">Full name</Label>
              <Input id="contact-name" {...register("name")} />
              {fieldError("name")}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contact-email">Email</Label>
              <Input id="contact-email" type="email" {...register("email")} />
              {fieldError("email")}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contact-phone">Phone</Label>
              <Input id="contact-phone" {...register("phone")} />
              {fieldError("phone")}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contact-org">Organization</Label>
              <Input id="contact-org" {...register("organization")} />
              {fieldError("organization")}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Campaign</Label>
            <Select value={campaign} onValueChange={(value) => setValue("campaign", value, { shouldValidate: true })}>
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
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              Add contact
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ContactsPage() {
  const query = useContacts();
  const { can } = useAuth();
  const [statusFilter, setStatusFilter] = useState("all");
  const [addOpen, setAddOpen] = useState(false);

  const rows = useMemo(() => {
    const result = query.data ?? [];
    return statusFilter === "all"
      ? result
      : result.filter((contact) => contact.status === statusFilter);
  }, [query.data, statusFilter]);

  const columns = useMemo(
    () =>
      helper.columns([
        helper.accessor("name", {
          header: "Contact",
          cell: ({ row }) => (
            <div className="max-w-[220px]">
              <p className="truncate font-medium text-foreground">{row.original.name}</p>
              <p className="truncate text-xs text-muted-foreground">{row.original.email}</p>
            </div>
          ),
        }),
        helper.accessor("phone", {
          header: "Phone",
          cell: ({ getValue }) => (
            <span className="text-sm whitespace-nowrap text-muted-foreground">{getValue()}</span>
          ),
        }),
        helper.accessor("organization", {
          header: "Organization",
          cell: ({ getValue }) => <span className="text-sm">{getValue()}</span>,
        }),
        helper.accessor("campaign", {
          header: "Campaign",
          cell: ({ getValue }) => (
            <span className="block max-w-[180px] truncate text-sm text-muted-foreground">
              {getValue()}
            </span>
          ),
        }),
        helper.accessor("owner", {
          header: "Owner",
          cell: ({ getValue }) => <UserChip user={getValue()} />,
        }),
        helper.accessor("status", {
          header: "Status",
          cell: ({ getValue }) => <StatusBadge value={getValue()} />,
        }),
        helper.accessor("lastActivity", {
          header: "Last activity",
          cell: ({ getValue }) => (
            <span className="text-xs whitespace-nowrap text-muted-foreground">{getValue()}</span>
          ),
        }),
      ]),
    [],
  );

  if (query.isPending) return <TableSkeleton rows={10} />;

  if (query.isError) {
    return (
      <div className="space-y-5">
        <PageHeader title="Contacts" description="Everyone you are talking to, across all campaigns." />
        <ErrorState description="We couldn't load contacts." onRetry={() => query.refetch()} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Contacts"
        description="Everyone you are talking to, across all campaigns."
        actions={
          <Can permission="contacts.create">
            <Button onClick={() => setAddOpen(true)}>
              <UserPlus className="size-4" data-slot="icon" /> Add Contact
            </Button>
          </Can>
        }
      />

      <DataTable
        columns={columns}
        data={rows}
        selectable
        exportName="campaignx-contacts"
        searchPlaceholder="Search contacts, organizations..."
        emptyTitle="No contacts found."
        emptyDescription="Add your first contact to start building your directory."
        emptyAction={
          can("contacts.create") ? (
            <Button size="sm" onClick={() => setAddOpen(true)}>
              <UserPlus className="size-4" data-slot="icon" /> Add Contact
            </Button>
          ) : null
        }
        toolbar={
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger size="sm" className="h-9 w-40" aria-label="Filter by status">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {(["active", "inactive", "unsubscribed"] as ContactStatus[]).map((status) => (
                <SelectItem key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      <AddContactDialog open={addOpen} onOpenChange={setAddOpen} />
    </div>
  );
}
