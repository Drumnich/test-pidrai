import React, { useState } from "react";
import { Download as DownloadIcon, FileDown } from "lucide-react";
import { MessageRendererProps } from "./types";
import JsonResponseRenderer, { tryParseJson } from "./JsonResponseRenderer";
import DraStepsRenderer, { parseDraSteps } from "./DraStepsRenderer";
import MarkdownRenderer from "./MarkdownRenderer";
import MathRenderer from "../MathRenderer";
import { extractImageUrls } from "../../utils/contentImages";
import { isSupabaseStorageUrl } from "../../utils/storageUrl";
import { buildDownloadName } from "../../utils/fileNames";
import { cleanContentFromImageUrls, hasLatexContent } from "./utils";
import { downloadImage } from "../../utils/downloadImage";
import ConfirmDownloadDialog from "../ConfirmDownloadDialog";
import { Button } from "../ui/button";

console.log("🚀 [index.tsx] FINAL PATCH LOADED");

const MessageRenderer: React.FC<MessageRendererProps> = ({ content, className = "", onOptionSelect }) => {
  console.log("🔍 [index] Raw content received:", content);
  
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDownloadUrl, setPendingDownloadUrl] = useState<string | null>(null);
  const [csvDownloading, setCsvDownloading] = useState(false);

  // ✅ Check for math content first (for Student workspace)
  if (hasLatexContent(content)) {
    return <MathRenderer content={content} />;
  }

  // ✅ Try JSON or DRA steps first
  const jsonData = tryParseJson(content);
  if (jsonData) return <JsonResponseRenderer jsonData={jsonData} className={className} onOptionSelect={onOptionSelect} />;

  const draSteps = parseDraSteps(content);
  if (draSteps) return <DraStepsRenderer steps={draSteps} className={className} />;

  // More conservative validation - only show loading for truly empty responses
  // Updated to be less aggressive about detecting "empty" responses
  const trimmedContent = content.trim();
  const isEmptyResponse = trimmedContent.length === 0 || 
                         (trimmedContent.length <= 5 && /^[\[\]{},"'\s]*$/.test(trimmedContent));
  
  if (isEmptyResponse) {
    console.warn('Detected empty response:', { 
      content: content.substring(0, 100) + '...',
      length: content.length,
      trimmedLength: trimmedContent.length 
    });
    return (
      <div className={`${className} whitespace-pre-wrap text-muted-foreground italic`}>
        Loading response...
      </div>
    );
  }

  // ✅ Extract CSV export button info
  const csvExportPattern = /\[CSV_EXPORT_BUTTON\]([^|]+)\|([^[]+)\[\/CSV_EXPORT_BUTTON\]/g;
  const csvExportMatch = csvExportPattern.exec(content);
  let csvDownloadUrl = null;
  let csvFilename = null;
  if (csvExportMatch) {
    csvDownloadUrl = csvExportMatch[1];
    csvFilename = csvExportMatch[2];
  }

  // ✅ Check for audio URLs first
  const audioUrlPattern = /https?:\/\/[^\s]+\.(mp3|wav|ogg|m4a|flac)(?:\?[^\s]*)?/gi;
  const audioUrls = content.match(audioUrlPattern) || [];
  
  // ✅ Extract images & clean text (also remove CSV export button markup)
  const imageUrls = extractImageUrls(content);
  let cleanedContent = cleanContentFromImageUrls(content, imageUrls);
  
  // Remove CSV export button markup from text
  if (csvExportMatch) {
    cleanedContent = cleanedContent.replace(csvExportPattern, '').trim();
  }

  console.log("🟢 [index] Final imageUrls:", imageUrls);
  console.log("🟢 [index] Final cleanedContent:", cleanedContent);

  return (
    <div className={`max-w-none ${className}`}>
      {/* ✅ Render audio players */}
      {audioUrls.map((url, index) => (
        <div key={`audio-${index}`} className="mb-4 p-4 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center">
              <span className="text-white text-sm">🎵</span>
            </div>
            <span className="text-sm font-medium text-purple-700 dark:text-purple-300">Generated Audio Track</span>
          </div>
          <audio
            controls
            src={url}
            className="w-full"
            preload="metadata"
            onLoadStart={() => console.log("🎵 Audio loading:", url)}
            onError={(e) => console.error("❌ Failed to load audio:", url)}
          >
            Your browser does not support the audio element.
          </audio>
          <div className="mt-2 flex justify-between items-center">
            <a
              href={url}
              download
              className="text-xs text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1"
            >
              <span>⬇️</span>
              Download Track
            </a>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {url.split('/').pop()?.split('?')[0] || 'audio file'}
            </span>
          </div>
        </div>
      ))}

      {/* ✅ Render extracted images */}
      {imageUrls.filter(isSupabaseStorageUrl).map((url) => (
        <div key={url} className="mb-3">
          <div className="relative group border-[0.5px] border-gray-300 rounded-xl overflow-hidden">
            <img
              src={url}
              alt="Generated"
              className="w-full h-auto"
              loading="lazy"
              decoding="async"
              onLoad={() => console.log("🖼️ Image loaded:", url)}
              onError={(e) => {
                console.error("❌ Failed to load image:", url);
                const fallback = document.createElement('div');
                fallback.className = 'bg-gray-100 border border-gray-300 rounded-lg p-4 text-center text-gray-500';
                fallback.innerHTML = '⚠️ Image failed to load';
                e.currentTarget.parentNode?.replaceChild(fallback, e.currentTarget);
              }}
            />

            {/* Show download button only for Storage URLs */}
            {isSupabaseStorageUrl(url) && (
              <button
                onClick={() => {
                  if (isSupabaseStorageUrl(url)) {
                    setPendingDownloadUrl(url);
                    setConfirmOpen(true);
                  }
                }}
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 bg-white/50 hover:bg-white/80 rounded-full p-1 transition-all duration-200"
                aria-label="Download image"
              >
                <DownloadIcon className="h-4 w-4 text-gray-800" />
              </button>
            )}
          </div>
        </div>
      ))}

      {/* ✅ Render CSV download button if available */}
      {csvDownloadUrl && csvFilename && (
        <div className="mb-4 p-3 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg border border-green-200 dark:border-green-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileDown className="h-5 w-5 text-green-600 dark:text-green-400" />
              <span className="text-sm font-medium text-green-700 dark:text-green-300">
                CSV Export Ready
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                setCsvDownloading(true);
                try {
                  const link = document.createElement('a');
                  link.href = csvDownloadUrl;
                  link.download = csvFilename;
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                } catch (error) {
                  console.error('CSV download failed:', error);
                } finally {
                  setCsvDownloading(false);
                }
              }}
              disabled={csvDownloading}
              className="border-green-300 text-green-700 hover:bg-green-100 dark:border-green-600 dark:text-green-300 dark:hover:bg-green-900/30"
            >
              {csvDownloading ? 'Downloading...' : `Download ${csvFilename}`}
            </Button>
          </div>
        </div>
      )}

      {/* ✅ Render cleaned text with proper markdown */}
      {cleanedContent && <MarkdownRenderer content={cleanedContent} />}

      {/* Download confirmation dialog */}
      <ConfirmDownloadDialog
        open={confirmOpen}
        message="Download this image?"
        onConfirm={async () => {
          if (pendingDownloadUrl && isSupabaseStorageUrl(pendingDownloadUrl)) {
            try {
              console.log("🎯 Download confirmed for:", pendingDownloadUrl);
              const name = buildDownloadName(undefined, undefined, pendingDownloadUrl);
              await downloadImage(pendingDownloadUrl, name);
            } catch (error) {
              console.error("❌ Download failed:", error);
              alert("Failed to download image. Please try again.");
            }
          }
          setConfirmOpen(false);
          setPendingDownloadUrl(null);
        }}
        onCancel={() => {
          setConfirmOpen(false);
          setPendingDownloadUrl(null);
        }}
      />
    </div>
  );
};

export { parseDraSteps } from "./DraStepsRenderer";
export default MessageRenderer;
