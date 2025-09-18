import React from 'react';
import { FileText, Table } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface FilePreviewProps {
  previewData: {
    type: 'csv' | 'pdf';
    rows?: string[][];
    totalLines?: number;
    pageCount?: number;
    extractedText?: string;
  };
  filename: string;
}

const FilePreview: React.FC<FilePreviewProps> = ({ previewData, filename }) => {
  if (previewData.type === 'csv' && previewData.rows) {
    const headers = previewData.rows[0] || [];
    const dataRows = previewData.rows.slice(1) || [];

    return (
      <Card className="w-full">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <Table className="h-4 w-4" />
            CSV Preview - {filename}
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Showing first {Math.min(20, dataRows.length)} rows of {previewData.totalLines - 1} total
          </p>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b">
                  {headers.map((header, index) => (
                    <th
                      key={index}
                      className="text-left p-2 font-medium bg-muted/50 border-r last:border-r-0"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dataRows.slice(0, 20).map((row, rowIndex) => (
                  <tr key={rowIndex} className="border-b last:border-b-0">
                    {row.map((cell, cellIndex) => (
                      <td
                        key={cellIndex}
                        className="p-2 border-r last:border-r-0 max-w-[200px] truncate"
                        title={cell}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {dataRows.length > 20 && (
            <p className="text-xs text-muted-foreground mt-2 text-center">
              ... and {dataRows.length - 20} more rows
            </p>
          )}
        </CardContent>
      </Card>
    );
  }

  if (previewData.type === 'pdf') {
    return (
      <Card className="w-full">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <FileText className="h-4 w-4" />
            PDF Preview - {filename}
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            {previewData.pageCount} page(s)
          </p>
        </CardHeader>
        <CardContent>
          <div className="p-4 bg-muted/30 rounded-lg border">
            <p className="text-xs text-muted-foreground mb-2">First page content:</p>
            <p className="text-sm">
              {previewData.extractedText || 'PDF content preview not available'}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return null;
};

export default FilePreview;