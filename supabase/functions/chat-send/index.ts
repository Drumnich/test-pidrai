import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY_ASSISTANT")!;

const ALLOWED_ORIGINS = new Set([
  "https://www.pidrai.com",
  "https://pidrai.com",
  "https://264ac7f5-c82c-4279-981b-7392a48aab21.lovableproject.com",
]);

const ALLOWED_CHAT_MODELS = new Set(["gpt-4o-mini", "gpt-4o"]);

function cors(req: Request) {
  const origin = req.headers.get("Origin") || "";
  const allowed = ALLOWED_ORIGINS.has(origin);
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json",
  };
  if (allowed) headers["Access-Control-Allow-Origin"] = origin;
  return { allowed, headers };
}

// Helper function to detect and extract structured data from AI response
function detectStructuredData(text: string): any[] | null {
  // Look specifically for [DATA_TABLE]...[/DATA_TABLE] blocks first
  const dataTablePattern = /\[DATA_TABLE\]([\s\S]*?)\[\/DATA_TABLE\]/g;
  const match = dataTablePattern.exec(text);
  
  if (match && match[1]) {
    const tableContent = match[1].trim();
    return parseStructuredContent(tableContent);
  }
  
  // Fallback: Look for the LAST fenced CSV block
  const csvBlockPattern = /```csv\s*\n([\s\S]*?)\n```/g;
  let lastCsvMatch = null;
  let csvMatch;
  while ((csvMatch = csvBlockPattern.exec(text)) !== null) {
    lastCsvMatch = csvMatch;
  }
  
  if (lastCsvMatch && lastCsvMatch[1]) {
    const csvContent = lastCsvMatch[1].trim();
    return parseStructuredContent(csvContent);
  }
  
  // Fallback: Look for the LAST markdown table
  const tablePattern = /(\|[\s\S]*?\|(?:\s*\n\s*\|[\s\S]*?\|)*)/g;
  let lastTableMatch = null;
  let tableMatch;
  while ((tableMatch = tablePattern.exec(text)) !== null) {
    // Skip separator rows (e.g., |---|---|)
    if (!tableMatch[1].match(/^\|[\s-|]+\|$/)) {
      lastTableMatch = tableMatch;
    }
  }
  
  if (lastTableMatch && lastTableMatch[1]) {
    const tableContent = lastTableMatch[1].trim();
    return parseStructuredContent(tableContent);
  }
  
  return null;
}

// Helper function to parse structured content into array of objects
function parseStructuredContent(content: string): any[] | null {
  try {
    const trimmedContent = content.trim();
    
    // Try JSON first
    if (trimmedContent.startsWith('[')) {
      return JSON.parse(trimmedContent);
    }

    // Parse CSV format (comma-separated values)
    if (trimmedContent.includes(',') && !trimmedContent.includes('|')) {
      const lines = trimmedContent.split('\n').filter(line => line.trim());
      if (lines.length < 1) return null;

      const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
      if (lines.length === 1) {
        // Header only, return empty array but with structure intact
        return [];
      }
      
      const rows = lines.slice(1).map(line => {
        // Simple CSV parsing - handle quoted fields
        const cells = [];
        let current = '';
        let inQuotes = false;
        
        for (let i = 0; i < line.length; i++) {
          const char = line[i];
          if (char === '"') {
            if (inQuotes && line[i + 1] === '"') {
              current += '"';
              i++; // Skip next quote
            } else {
              inQuotes = !inQuotes;
            }
          } else if (char === ',' && !inQuotes) {
            cells.push(current.trim());
            current = '';
          } else {
            current += char;
          }
        }
        cells.push(current.trim());
        return cells;
      });

      return rows.map(row => {
        const obj: any = {};
        headers.forEach((header, index) => {
          obj[header] = row[index] || '';
        });
        return obj;
      });
    }

    // Parse markdown table
    if (trimmedContent.includes('|')) {
      const lines = trimmedContent.split('\n').filter(line => line.trim() && !line.match(/^\|[\s-|]+\|$/));
      if (lines.length < 1) return null;

      const headers = lines[0].split('|').map(h => h.trim()).filter(h => h);
      if (lines.length === 1) {
        // Header only, return empty array but with structure intact
        return [];
      }
      
      const rows = lines.slice(1).map(line => 
        line.split('|').map(cell => cell.trim()).filter(cell => cell)
      );

      return rows.map(row => {
        const obj: any = {};
        headers.forEach((header, index) => {
          obj[header] = row[index] || '';
        });
        return obj;
      });
    }

    return null;
  } catch {
    return null;
  }
}

// Helper function to generate RFC-4180 compliant CSV
function generateCSV(data: any[]): string {
  if (!data) return '';

  // Get all unique keys (columns) and sort them for stable ordering
  const allKeys = new Set<string>();
  data.forEach(row => {
    Object.keys(flattenObject(row)).forEach(key => allKeys.add(key));
  });
  const columns = Array.from(allKeys).sort();

  // Generate header row (always include even if no data)
  const header = columns.map(escapeCSVField).join(',');
  
  // Generate data rows
  const rows = data.map(row => {
    const flatRow = flattenObject(row);
    return columns.map(col => escapeCSVField(flatRow[col] ?? '')).join(',');
  });

  return [header, ...rows].join('\n') + '\n';
}

// Helper function to flatten nested objects with dot notation
function flattenObject(obj: any, prefix = ''): any {
  const flattened: any = {};
  
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const newKey = prefix ? `${prefix}.${key}` : key;
      const value = obj[key];
      
      if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
        Object.assign(flattened, flattenObject(value, newKey));
      } else {
        flattened[newKey] = value;
      }
    }
  }
  
  return flattened;
}

// Helper function to escape CSV fields according to RFC-4180
function escapeCSVField(field: any): string {
  const str = String(field);
  
  // Quote field if it contains comma, quote, or newline
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    // Escape quotes by doubling them
    return `"${str.replace(/"/g, '""')}"`;
  }
  
  return str;
}

// Helper function to generate filename with timestamp for Dra results
function generateFilename(baseFilename: string, extension: string): string {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
  
  // Use dra_result prefix for CSV exports (date only, no time)
  if (extension === 'csv') {
    return `dra_result_${dateStr}.${extension}`;
  }
  
  return `${baseFilename}_${dateStr}.${extension}`;
}

// Helper function to process and trim CSV content
function processCsvContent(rawContent: string): { csvContent: string; isValid: boolean; error?: string } {
  try {
    // Remove markdown code fences and any leading/trailing whitespace
    let content = rawContent.replace(/```csv\s*\n?|```\s*$/g, '').trim();
    
    // Split into lines
    const lines = content.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    
    // Check if we have enough lines (need at least 9 to trim 3 from start and 6 from end)
    if (lines.length < 9) {
      return {
        csvContent: '',
        isValid: false,
        error: 'Not enough data to export'
      };
    }
    
    // Remove first 3 lines and last 6 lines
    const trimmedLines = lines.slice(3, -6);
    
    // Rejoin with LF newlines
    const processedContent = trimmedLines.join('\n') + '\n';
    
    return {
      csvContent: processedContent,
      isValid: true
    };
  } catch (error) {
    return {
      csvContent: '',
      isValid: false,
      error: 'Failed to process CSV content'
    };
  }
}

// Helper function to generate and upload files
async function generateAndUploadFile(content: string, filename: string, contentType: string, userId: string, supabase: any, structuredData?: any[], rawCsvContent?: string) {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filePath = `${userId}/${timestamp}-${filename}`;

    let fileData: Uint8Array;
    
    if (contentType === 'text/csv') {
      if (rawCsvContent) {
        // Process raw CSV content with line trimming
        const { csvContent, isValid, error } = processCsvContent(rawCsvContent);
        if (!isValid) {
          throw new Error(error);
        }
        fileData = new TextEncoder().encode(csvContent);
      } else if (structuredData && structuredData.length > 0) {
        // Generate RFC-4180 compliant CSV from structured data
        const csvContent = generateCSV(structuredData);
        fileData = new TextEncoder().encode(csvContent);
      } else {
        throw new Error('No CSV content available');
      }
    } else if (contentType === 'application/pdf') {
      // For PDF generation, we'll use a simple text-to-PDF conversion
      const pdfContent = `%PDF-1.3
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj

2 0 obj
<<
/Type /Pages
/Count 1
/Kids [3 0 R]
>>
endobj

3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Contents 4 0 R
/Resources <<
  /Font <<
    /F1 <<
      /Type /Font
      /Subtype /Type1
      /BaseFont /Helvetica
    >>
  >>
>>
>>
endobj

4 0 obj
<<
/Length ${content.length + 100}
>>
stream
BT
/F1 12 Tf
50 750 Td
(${content.replace(/\n/g, ') Tj T* (')}) Tj
ET
endstream
endobj

xref
0 5
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000356 00000 n 
trailer
<<
/Size 5
/Root 1 0 R
>>
startxref
${400 + content.length}
%%EOF`;
      fileData = new TextEncoder().encode(pdfContent);
    } else {
      fileData = new TextEncoder().encode(content);
    }

    const { error: uploadError } = await supabase.storage
      .from('generated-files')
      .upload(filePath, fileData, {
        contentType,
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) {
      throw new Error(`Failed to upload file: ${uploadError.message}`);
    }

    const { data: urlData } = supabase.storage
      .from('generated-files')
      .getPublicUrl(filePath);

    return urlData.publicUrl;
  } catch (error) {
    console.error('File generation error:', error);
    throw error;
  }
}

serve(async (req) => {
  const { allowed, headers } = cors(req);
  if (req.method === "OPTIONS") {
    return new Response(null, { headers });
  }
  if (!allowed) {
    return new Response(JSON.stringify({ error: "Origin not allowed" }), { status: 403, headers });
  }

  if (!OPENAI_API_KEY) {
    return new Response(JSON.stringify({ error: "Missing OPENAI_API_KEY_ASSISTANT" }), { status: 500, headers });
  }

  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: req.headers.get("Authorization") || "" } },
    });

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers });

    const { sessionId, userText, requestId, model = "gpt-4o-mini", fileId, fileMetadata, provider = "openai", parentMessageId } = await req.json();
    const rawModel = model;
    const modelToUse = ALLOWED_CHAT_MODELS.has(rawModel) ? rawModel : "gpt-4o-mini";
    if (!ALLOWED_CHAT_MODELS.has(rawModel)) {
      console.warn(`chat-send: unsupported model '${rawModel}', falling back to gpt-4o-mini`);
    }
    if (!sessionId || !userText || !requestId) {
      return new Response(JSON.stringify({ error: "Missing fields" }), { status: 400, headers });
    }

    // 1) Insert user message with idempotency
    const { error: userErr } = await supabase.from("messages").insert({
      session_id: sessionId,
      user_id: user.id,
      type: "user",
      content: userText,
      request_id: requestId,
      file_id: fileId || null,
      file_metadata: fileMetadata || null,
      provider: provider,
      parent_message_id: parentMessageId || null,
    });

    if (userErr && userErr.code !== "23505") {
      return new Response(JSON.stringify({ error: userErr.message }), { status: 400, headers });
    }
    // If duplicate request, treat as success and exit early
    if (userErr && userErr.code === "23505") {
      // Best effort: clear draft even on retry
      await supabase.from("drafts").delete().eq("user_id", user.id).eq("kind", "chat").eq("context_id", sessionId);
      return new Response(JSON.stringify({ ok: true, deduped: true }), { status: 200, headers });
    }

    // 2) Insert pending assistant row
    const { data: pendingRows, error: pendingErr } = await supabase
      .from("messages")
      .insert({ session_id: sessionId, user_id: user.id, type: "assistant", content: "[pending]", provider: provider })
      .select("id")
      .limit(1);
    if (pendingErr) return new Response(JSON.stringify({ error: pendingErr.message }), { status: 400, headers });
    const pendingId = pendingRows?.[0]?.id;

    // 3) Prepare messages with enhanced system prompt for file generation and parent context
    let contextualUserText = userText;
    
    // Get parent message context if replying to a specific message
    if (parentMessageId) {
      const { data: parentMessage, error: parentError } = await supabase
        .from('messages')
        .select('content, type, provider')
        .eq('id', parentMessageId)
        .single();

      if (!parentError && parentMessage) {
        contextualUserText = `User is commenting on the following ${parentMessage.provider || 'assistant'} message:\n"${parentMessage.content}"\n\nUser's comment:\n${userText}`;
      }
    }

    const systemPrompt = `You are a helpful assistant. When provided with file data, analyze it thoroughly and provide insightful responses.

IMPORTANT FILE GENERATION CAPABILITIES:
You can create downloadable files for users. When presenting structured data (tables, lists, analysis results), always include the data in a clear, structured format that can be exported.

For data exports and structured results:
1. Present your analysis and insights in conversational format first
2. For any tabular data that users might want to export as CSV, wrap ONLY the pure data (no explanations) in [DATA_TABLE]...[/DATA_TABLE] blocks:

[DATA_TABLE]
Column1,Column2,Column3
Value1,Value2,Value3
Value4,Value5,Value6
[/DATA_TABLE]

or with JSON format inside the data table block:
[DATA_TABLE]
[
  {"Column1": "Value1", "Column2": "Value2", "Column3": "Value3"},
  {"Column1": "Value4", "Column2": "Value5", "Column3": "Value6"}
]
[/DATA_TABLE]

When users specifically request CSV export, use this format:
[GENERATE_CSV_DATA]
filename: result_YYYYMMDD.csv
data:
[structured data here as JSON array or CSV format]
[/GENERATE_CSV_DATA]

IMPORTANT: Only include the actual data rows and headers in DATA_TABLE blocks - no explanatory text, markdown formatting, or conversation content. The system will automatically detect data blocks and provide CSV download options with proper RFC-4180 formatting.`;

    const messages = [
      { role: "system", content: systemPrompt }
    ];

    // Add file context if file is attached
    if (fileId && fileMetadata) {
      let fileContext = `\n\nUser has attached a file: ${fileMetadata.filename} (${fileMetadata.contentType})`;
      
      if (fileMetadata.previewData) {
        if (fileMetadata.previewData.type === 'csv' && fileMetadata.previewData.rows) {
          const rows = fileMetadata.previewData.rows;
          fileContext += `\n\nCSV Preview (first 20 rows of ${fileMetadata.previewData.totalLines} total):`;
          fileContext += '\n' + rows.map(row => row.join('\t')).join('\n');
          fileContext += `\n\nPlease analyze this CSV data and provide insights based on the user's request.`;
        } else if (fileMetadata.previewData.type === 'pdf') {
          fileContext += `\n\nPDF Document (${fileMetadata.previewData.pageCount} pages)`;
          if (fileMetadata.previewData.extractedText) {
            fileContext += `\nExtracted text: ${fileMetadata.previewData.extractedText}`;
          }
          fileContext += `\n\nPlease analyze this PDF content and provide insights based on the user's request.`;
        }
      }
      
      messages.push({ role: "user", content: contextualUserText + fileContext });
    } else {
      messages.push({ role: "user", content: contextualUserText });
    }

    // Call OpenAI
    const aiRes = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Authorization": `Bearer ${OPENAI_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: modelToUse,
        input: messages.map(m => `${m.role}: ${m.content}`).join('\n'),
        temperature: 0.7,
      }),
    });

    let assistantText = "";
    if (aiRes.ok) {
      const json = await aiRes.json();
      assistantText = json?.output?.content ?? "";
    } else {
      assistantText = "Sorry, I couldn't generate a response right now.";
    }

    // Process file generation and structured data detection
    let processedText = assistantText;

    // Handle explicit CSV generation requests
    if (assistantText.includes('[GENERATE_CSV_DATA]')) {
      try {
        const csvRegex = /\[GENERATE_CSV_DATA\]\s*filename:\s*(.+?)\s*data:\s*([\s\S]*?)\s*\[\/GENERATE_CSV_DATA\]/g;
        let match;
        
        while ((match = csvRegex.exec(assistantText)) !== null) {
          const [fullMatch, filename, dataContent] = match;
          
          // Parse the structured data
          const structuredData = parseStructuredContent(dataContent.trim());
          
          if (structuredData && structuredData.length > 0) {
            const csvFilename = filename.trim() || generateFilename('result', 'csv');
            
            // Generate and upload the CSV file
            const fileUrl = await generateAndUploadFile(
              '', // Empty content since we're using structuredData
              csvFilename,
              'text/csv',
              user.id,
              supabase,
              structuredData
            );
            
            // Replace the CSV generation block with a download link
            const downloadLink = `📊 [Download CSV: ${csvFilename}](${fileUrl})`;
            processedText = processedText.replace(fullMatch, downloadLink);
          } else {
            processedText = processedText.replace(fullMatch, '❌ Unable to generate CSV - no structured data found.');
          }
        }
      } catch (csvError) {
        console.error('CSV generation failed:', csvError);
        processedText = processedText.replace(
          /\[GENERATE_CSV_DATA\][\s\S]*?\[\/GENERATE_CSV_DATA\]/g,
          '❌ Sorry, CSV generation failed. Please try again.'
        );
      }
    }

    // Auto-detect structured data and offer CSV export with download button
    if (!processedText.includes('[Download CSV:') && !processedText.includes('[CSV_EXPORT_BUTTON]')) {
      // First try to detect structured data
      const structuredData = detectStructuredData(assistantText);
      
      // If no structured data, try to find raw CSV content from fenced blocks
      let rawCsvContent = null;
      if (!structuredData || structuredData.length === 0) {
        const csvBlockPattern = /```csv\s*\n([\s\S]*?)\n```/g;
        let lastCsvMatch = null;
        let csvMatch;
        while ((csvMatch = csvBlockPattern.exec(assistantText)) !== null) {
          lastCsvMatch = csvMatch;
        }
        if (lastCsvMatch && lastCsvMatch[1]) {
          rawCsvContent = lastCsvMatch[1];
        }
      }
      
      if ((structuredData && structuredData.length > 0) || rawCsvContent) {
        try {
          const csvFilename = generateFilename('result', 'csv');
          
          // Generate and upload the CSV file
          const fileUrl = await generateAndUploadFile(
            '', // Empty content since we're using structuredData or rawCsvContent
            csvFilename,
            'text/csv',
            user.id,
            supabase,
            structuredData,
            rawCsvContent
          );
          
          // Add CSV download button instead of auto-download
          processedText += `\n\n[CSV_EXPORT_BUTTON]${fileUrl}|${csvFilename}[/CSV_EXPORT_BUTTON]`;
        } catch (autoCSVError) {
          console.error('Auto CSV generation failed:', autoCSVError);
          // Add specific error message
          processedText += `\n\n❌ ${autoCSVError.message || 'No tabular data to export'}`;
        }
      }
    }

    // Handle legacy file generation format
    if (processedText.includes('[GENERATE_FILE]')) {
      try {
        const fileRegex = /\[GENERATE_FILE\]\s*filename:\s*(.+?)\s*content-type:\s*(.+?)\s*content:\s*([\s\S]*?)\s*\[\/GENERATE_FILE\]/g;
        let match;
        
        while ((match = fileRegex.exec(processedText)) !== null) {
          const [fullMatch, filename, contentType, content] = match;
          
          // Generate and upload the file
          const fileUrl = await generateAndUploadFile(
            content.trim(),
            filename.trim(),
            contentType.trim(),
            user.id,
            supabase
          );
          
          // Replace the file generation block with a download link
          const downloadLink = `📎 [Download ${filename.trim()}](${fileUrl})`;
          processedText = processedText.replace(fullMatch, downloadLink);
        }
      } catch (fileError) {
        console.error('File generation failed:', fileError);
        processedText = processedText.replace(
          /\[GENERATE_FILE\][\s\S]*?\[\/GENERATE_FILE\]/g,
          '❌ Sorry, file generation failed. Please try again.'
        );
      }
    }

    assistantText = processedText;

    // 4) Update assistant row
    if (pendingId) {
      await supabase.from("messages").update({ content: assistantText }).eq("id", pendingId);
    }

    // 5) Clear draft for this session
    await supabase.from("drafts").delete().eq("user_id", user.id).eq("kind", "chat").eq("context_id", sessionId);

    return new Response(JSON.stringify({ ok: true }), { status: 200, headers });
  } catch (e) {
    console.error("chat-send error", e);
    return new Response(JSON.stringify({ error: "Unexpected error" }), { status: 500, headers });
  }
});
