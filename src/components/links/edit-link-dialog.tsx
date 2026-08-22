"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { updateLinkSchema, type UpdateLinkValues } from "@/lib/validations/link";

type LinkRow = {
  id: string;
  shortCode: string;
  originalUrl: string;
  title: string | null;
  expiresAt: Date | null;
  hasPassword: boolean;
};

export function EditLinkDialog({
  link,
  open,
  onOpenChange,
  onSaved,
}: {
  link: LinkRow;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: (updated: Partial<LinkRow> & { hasPassword?: boolean }) => void;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const toLocalInput = (d: Date | null) => (d ? new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "");

  const form = useForm<UpdateLinkValues>({
    resolver: zodResolver(updateLinkSchema),
    defaultValues: {
      originalUrl: link.originalUrl,
      title: link.title ?? "",
      expiresAt: toLocalInput(link.expiresAt) || undefined,
      password: "",
      removePassword: false,
    },
  });

  async function onSubmit(values: UpdateLinkValues) {
    setIsLoading(true);
    setFormError(null);

    const payload: Record<string, unknown> = {
      originalUrl: values.originalUrl,
      title: values.title || null,
      expiresAt: values.expiresAt ? new Date(values.expiresAt).toISOString() : null,
    };
    if (values.removePassword) {
      payload.removePassword = true;
    } else if (values.password) {
      payload.password = values.password;
    }

    const res = await fetch(`/api/links/${link.shortCode}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    setIsLoading(false);

    if (!res.ok) {
      setFormError(data.error?.formErrors?.[0] ?? "Couldn't save changes");
      return;
    }

    toast.success("Link updated");
    onSaved({
      originalUrl: data.link.originalUrl,
      title: data.link.title,
      expiresAt: data.link.expiresAt ? new Date(data.link.expiresAt) : null,
      hasPassword: data.link.password !== null,
    });
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit /{link.shortCode}</DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              name="originalUrl"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="edit-url">Destination URL</FieldLabel>
                  <Input {...field} id="edit-url" />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="title"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="edit-title">Label</FieldLabel>
                  <Input {...field} value={field.value ?? ""} id="edit-title" />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="expiresAt"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="edit-expires">Expires (optional)</FieldLabel>
                  <Input {...field} value={field.value ?? ""} id="edit-expires" type="datetime-local" />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            {link.hasPassword ? (
              <Controller
                name="removePassword"
                control={form.control}
                render={({ field }) => (
                  <Field>
                    <div className="flex items-center gap-2">
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} id="remove-password" />
                      <FieldLabel htmlFor="remove-password" className="font-normal">
                        Remove password protection
                      </FieldLabel>
                    </div>
                  </Field>
                )}
              />
            ) : (
              <Controller
                name="password"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="edit-password">Add password protection (optional)</FieldLabel>
                    <Input {...field} id="edit-password" type="password" />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            )}

            {formError && (
              <p className="text-sm text-destructive" role="alert">
                {formError}
              </p>
            )}
          </FieldGroup>

          <DialogFooter className="mt-4">
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Saving..." : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}