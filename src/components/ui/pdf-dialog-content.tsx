"use client";

import { DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { Button } from "./button";
import { ArrowDownTrayIcon } from "@heroicons/react/24/solid";

const loadPdfViewer = () => import("./pdf-viewer");
const PdfViewer = dynamic(loadPdfViewer, { ssr: false });
const LOADING_DELAY_MS = 300;

export function preloadPdfViewer() {
  // Let the normal import path handle a failure when the dialog opens.
  void loadPdfViewer().catch(() => undefined);
}

export interface PDFDialogContentProps {
  url: string;
  title: string;
  description: string;
  downloadName?: string;
}

export default function PDFDialogContent({ url, downloadName, title, description }: PDFDialogContentProps) {
  const t = useTranslations("common");
  const [downloadFailed, setDownloadFailed] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [previewPending, setPreviewPending] = useState(Boolean(url));
  const [showLoading, setShowLoading] = useState(false);
  const settlePreview = useCallback(() => setPreviewPending(false), []);

  useEffect(() => {
    if (!previewPending) return;
    const timeout = window.setTimeout(() => setShowLoading(true), LOADING_DELAY_MS);
    return () => window.clearTimeout(timeout);
  }, [previewPending]);

  // Browsers ignore cross-origin download names; fetch the Blob before triggering the download.
  const downloadPDF = async () => {
    setDownloading(true);
    setDownloadFailed(false);

    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Resume request failed: ${response.status}`);

      const blobUrl = window.URL.createObjectURL(await response.blob());
      const anchor = document.createElement("a");
      anchor.href = blobUrl;
      anchor.download = downloadName ?? "resume.pdf";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      setDownloadFailed(true);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <DialogContent className="top-0 left-0 flex h-svh w-full max-w-full translate-0 flex-col rounded-none p-4 sm:top-[50%] sm:left-[50%] sm:h-[90svh] sm:w-full sm:max-w-5xl sm:translate-[-50%] sm:rounded-lg sm:p-6">
      <DialogHeader className="shrink-0">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>

      <div className="relative flex min-h-0 flex-1 flex-col">
        <div aria-busy={previewPending} className="min-h-0 flex-1 overflow-auto border">
          {/* Keep the page mounted for measurement without exposing its blank paper before the first canvas is ready. */}
          <div inert={previewPending} className={previewPending ? "opacity-0" : undefined}>
            <PdfViewer url={url} errorLabel={t("home.cvDialog.loadError")} onPreviewSettled={settlePreview} />
          </div>
        </div>
        <p role="status" className="pointer-events-none absolute inset-x-0 top-0 p-8 text-center text-sm text-muted-foreground">
          {previewPending && showLoading ? t("home.cvDialog.loading") : null}
        </p>
      </div>

      <DialogFooter className="shrink-0 sm:items-center">
        {downloadFailed && (
          <p role="alert" className="text-sm text-muted-foreground sm:mr-auto">
            {t("home.cvDialog.downloadError")}
          </p>
        )}
        <Button variant="secondary" disabled={downloading} onClick={downloadPDF}>
          <ArrowDownTrayIcon className="size-6" />
          <span>{downloadFailed ? t("error.retry") : t("download")}</span>
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
