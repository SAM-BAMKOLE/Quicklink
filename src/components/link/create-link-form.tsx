"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldGroup, FieldLabel, FieldDescription } from "@/components/ui/field";
import { createLinkSchema, type CreateLinkValues } from "@/lib/validations/link";
import { useRouter } from "next/navigation";

export function CreateLinkForm({ onCreated }: { onCreated?: (shortCode: string) => void }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<CreateLinkValues>({
    resolver: zodResolver(createLinkSchema),
    defaultValues: { originalUrl: "", shortCode: "", title: "", expiresAt: "" },
  });

  async function onSubmit(values: CreateLinkValues) {
    setIsLoading(true);
    setFormError(null);

    const res = await fetch("/api/links", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...values,
        expiresAt: values.expiresAt ? new Date(values.expiresAt).toISOString() : "",
      }),
    });

    const data = await res.json();
    setIsLoading(false);

    if (res.status === 429) {
      setFormError("You're creating links too quickly — wait a bit and try again.");
      return;
    }

    if (!res.ok) {
      setFormError(data.error?.formErrors?.[0] ?? "Something went wrong");
      return;
    }

    if (data.wasModified) {
      toast.info("Your preferred code was taken", {
        description: `We used "${data.link.shortCode}" instead.`,
      });
    } else {
      toast.success("Link created!");
    }

    form.reset();
    onCreated?.(data.link.shortCode);
    router.refresh(); // re-fetches the Server Component data, updating the table below
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup>
        <Controller
          name="originalUrl"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="originalUrl">Destination URL</FieldLabel>
              <Input {...field} id="originalUrl" placeholder="https://example.com/very-long-path" />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="shortCode"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="shortCode">Preferred short code (optional)</FieldLabel>
              <Input {...field} id="shortCode" placeholder="my-link" />
              <FieldDescription>Leave blank to auto-generate one.</FieldDescription>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="title"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="title">Label (optional)</FieldLabel>
              <Input {...field} id="title" placeholder="Portfolio site" />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="expiresAt"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="expiresAt">Expires (optional)</FieldLabel>
              <Input
                {...field}
                id="expiresAt"
                type="datetime-local"
                min={new Date(Date.now() + 60_000).toISOString().slice(0, 16)}
              />
              <FieldDescription>Link stops working after this time.</FieldDescription>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        
        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="password">Password (optional)</FieldLabel>
              <Input {...field} id="password" type="password" placeholder="••••••••" />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {formError && (
          <p className="text-sm text-destructive" role="alert">
            {formError}
          </p>
        )}

        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Creating..." : "Shorten"}
        </Button>
      </FieldGroup>
    </form>
  );
}