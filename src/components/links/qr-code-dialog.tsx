"use client";

import { useCallback, useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function QrCodeDialog({
  shortCode,
  open,
  onOpenChange,
}: {
  shortCode: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [canvasEl, setCanvasEl] = useState<HTMLCanvasElement | null>(null);
  const [url, setUrl] = useState("");

  const canvasRef = useCallback((node: HTMLCanvasElement | null) => {
    setCanvasEl(node);
  }, []);

  useEffect(() => {
    if (!open || !canvasEl) return;

    const fullUrl = `${window.location.origin}/${shortCode}`;
    setUrl(fullUrl);

    QRCode.toCanvas(canvasEl, fullUrl, {
      width: 240,
      margin: 2,
      color: { dark: "#000000", light: "#ffffff" },
    }).catch((err) => console.error("QR render failed:", err));
  }, [open, canvasEl, shortCode]);

  function downloadPng() {
    if (!canvasEl) return;
    const link = document.createElement("a");
    link.download = `${shortCode}-qr.png`;
    link.href = canvasEl.toDataURL("image/png");
    link.click();
  }

  async function downloadSvg() {
    try {
      const svgString = await QRCode.toString(url, { type: "svg", margin: 2 });
      const blob = new Blob([svgString], { type: "image/svg+xml" });
      const link = document.createElement("a");
      link.download = `${shortCode}-qr.svg`;
      link.href = URL.createObjectURL(blob);
      link.click();
      URL.revokeObjectURL(link.href);
    } catch (err) {
      console.error("SVG export failed:", err);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xs">
        <DialogHeader>
          <DialogTitle>QR code for /{shortCode}</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col items-center gap-4">
          <canvas ref={canvasRef} className="rounded-md border" />
          <p className="text-center text-xs text-muted-foreground break-all">{url}</p>

          <div className="flex w-full gap-2">
            <Button variant="outline" className="flex-1" onClick={downloadPng}>
              <Download className="mr-2 h-4 w-4" /> PNG
            </Button>
            <Button variant="outline" className="flex-1" onClick={downloadSvg}>
              <Download className="mr-2 h-4 w-4" /> SVG
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}