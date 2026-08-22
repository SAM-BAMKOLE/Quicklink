"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { MoreHorizontal, Copy, ExternalLink, BarChart3, Power, Trash2, Pencil } from "lucide-react";

import { QrCode } from "lucide-react";
import { QrCodeDialog } from "./qr-code-dialog";

import { EditLinkDialog } from "./edit-link-dialog";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type LinkRow = {
  id: string;
  shortCode: string;
  originalUrl: string;
  title: string | null;
  hasPassword: boolean;
  isActive: boolean;
  expiresAt: Date | null;
  createdAt: Date;
  totalClicks: number;
  uniqueClicks: number;
};

export function LinksTable({ initialLinks }: { initialLinks: LinkRow[] }) {
  const [links, setLinks] = useState(initialLinks);
  const [deleteTarget, setDeleteTarget] = useState<LinkRow | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [editTarget, setEditTarget] = useState<LinkRow | null>(null);

  const [qrTarget, setQrTarget] = useState<string | null>(null);


  useEffect(() => {
    setLinks(initialLinks);
  }, [initialLinks]);

  function copyLink(shortCode: string) {
    const url = `${window.location.origin}/${shortCode}`;
    navigator.clipboard.writeText(url);
    toast.success("Copied to clipboard");
  }

  async function toggleActive(l: LinkRow) {
    const nextState = !l.isActive;

    // optimistic update
    setLinks((prev) => prev.map((x) => (x.id === l.id ? { ...x, isActive: nextState } : x)));

    const res = await fetch(`/api/links/${l.shortCode}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: nextState }),
    });

    if (!res.ok) {
      // revert on failure
      setLinks((prev) => prev.map((x) => (x.id === l.id ? { ...x, isActive: l.isActive } : x)));
      toast.error("Couldn't update link");
      return;
    }

    toast.success(nextState ? "Link enabled" : "Link disabled");
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);

    const res = await fetch(`/api/links/${deleteTarget.shortCode}`, { method: "DELETE" });

    setIsDeleting(false);

    if (!res.ok) {
      toast.error("Couldn't delete link");
      return;
    }

    setLinks((prev) => prev.filter((x) => x.id !== deleteTarget.id));
    toast.success("Link deleted");
    setDeleteTarget(null);
  }

  if (links.length === 0) {
    return (
      <p className="rounded-lg border border-dashed py-12 text-center text-sm text-muted-foreground">
        No links yet — create your first one above.
      </p>
    );
  }

  return (
    <>
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Link</TableHead>
              <TableHead>Destination</TableHead>
              <TableHead className="text-right">Clicks</TableHead>
              <TableHead className="text-right">Unique</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {links.map((l) => {
              const isExpired = l.expiresAt ? l.expiresAt < new Date() : false;
              return (
                <TableRow key={l.id}>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium">/{l.shortCode}</span>
                      {l.title && (
                        <span className="text-xs text-muted-foreground">{l.title}</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="max-w-60 truncate text-sm text-muted-foreground">
                    {l.originalUrl}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{l.totalClicks}</TableCell>
                  <TableCell className="text-right tabular-nums">{l.uniqueClicks}</TableCell>
                  <TableCell>
                    {isExpired ? (
                      <Badge variant="destructive">Expired</Badge>
                    ) : l.isActive ? (
                      <Badge variant="secondary">Active</Badge>
                    ) : (
                      <Badge variant="outline">Disabled</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuItem onClick={() => setQrTarget(l.shortCode)}>
                        <QrCode className="mr-2 h-4 w-4" /> QR code
                      </DropdownMenuItem>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => copyLink(l.shortCode)}>
                          <Copy className="mr-2 h-4 w-4" /> Copy link
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <a href={l.originalUrl} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="mr-2 h-4 w-4" /> Visit destination
                          </a>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href={`/dashboard/links/${l.shortCode}`}>
                            <BarChart3 className="mr-2 h-4 w-4" /> View analytics
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => toggleActive(l)}>
                          <Power className="mr-2 h-4 w-4" />
                          {l.isActive ? "Disable" : "Enable"}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setEditTarget(l)}>
                          <Pencil className="mr-2 h-4 w-4" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => setDeleteTarget(l)}
                          className="text-destructive focus:text-destructive"
                        >
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this link?</AlertDialogTitle>
            <AlertDialogDescription>
              /{deleteTarget?.shortCode} and all {deleteTarget?.totalClicks ?? 0} recorded clicks
              will be permanently deleted. This can't be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {editTarget && (
        <EditLinkDialog
          link={editTarget}
          open={!!editTarget}
          onOpenChange={(open) => !open && setEditTarget(null)}
          onSaved={(updated) => {
            setLinks((prev) =>
              prev.map((x) => (x.id === editTarget.id ? { ...x, ...updated } : x)),
            );
          }}
        />
      )}

      {qrTarget && (
        <QrCodeDialog
          shortCode={qrTarget}
          open={!!qrTarget}
          onOpenChange={(open) => !open && setQrTarget(null)}
        />
      )}
    </>
  );
}