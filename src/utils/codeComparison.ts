export interface LineChange {
  type: 'added' | 'removed' | 'modified';
  lineNumber: number;
  content: string;
  oldContent?: string;
}

export function detectLineChanges(oldCode: string, newCode: string): LineChange[] {
  const oldLines = oldCode.split('\n');
  const newLines = newCode.split('\n');
  const changes: LineChange[] = [];
  
  const maxLines = Math.max(oldLines.length, newLines.length);
  
  for (let i = 0; i < maxLines; i++) {
    const oldLine = oldLines[i] || '';
    const newLine = newLines[i] || '';
    
    if (i >= oldLines.length) {
      // Line was added
      changes.push({
        type: 'added',
        lineNumber: i + 1,
        content: newLine
      });
    } else if (i >= newLines.length) {
      // Line was removed
      changes.push({
        type: 'removed',
        lineNumber: i + 1,
        content: oldLine
      });
    } else if (oldLine !== newLine) {
      // Line was modified
      changes.push({
        type: 'modified',
        lineNumber: i + 1,
        content: newLine,
        oldContent: oldLine
      });
    }
  }
  
  return changes;
}

export function formatLineChanges(changes: LineChange[]): string {
  if (changes.length === 0) return '';
  
  const summary = [];
  const added = changes.filter(c => c.type === 'added');
  const removed = changes.filter(c => c.type === 'removed');
  const modified = changes.filter(c => c.type === 'modified');
  
  if (added.length > 0) {
    summary.push(`**Added ${added.length} line${added.length > 1 ? 's' : ''}:**`);
    added.forEach(change => {
      summary.push(`• Line ${change.lineNumber}: \`${change.content.trim()}\``);
    });
  }
  
  if (modified.length > 0) {
    summary.push(`**Modified ${modified.length} line${modified.length > 1 ? 's' : ''}:**`);
    modified.forEach(change => {
      summary.push(`• Line ${change.lineNumber}: \`${change.content.trim()}\``);
    });
  }
  
  if (removed.length > 0) {
    summary.push(`**Removed ${removed.length} line${removed.length > 1 ? 's' : ''}:**`);
    removed.forEach(change => {
      summary.push(`• Line ${change.lineNumber}: \`${change.content.trim()}\``);
    });
  }
  
  return summary.join('\n');
}