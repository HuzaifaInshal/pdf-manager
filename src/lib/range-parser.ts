/**
 * Parses user input like "1-10, 15, 20-35" into zero-based page indices.
 * @param input Raw input string from user
 * @param totalPages Total pages in the PDF document
 * @returns Array of unique, sorted 0-based page indices
 */
export function parsePageRangeInput(input: string, totalPages: number): number[] {
  if (!input || totalPages <= 0) return [];

  const trimmed = input.trim().toLowerCase();
  const selectedSet = new Set<number>();

  if (trimmed === 'all') {
    return Array.from({ length: totalPages }, (_, i) => i);
  }

  if (trimmed === 'odd') {
    return Array.from({ length: totalPages }, (_, i) => i).filter((i) => (i + 1) % 2 !== 0);
  }

  if (trimmed === 'even') {
    return Array.from({ length: totalPages }, (_, i) => i).filter((i) => (i + 1) % 2 === 0);
  }

  // Split by comma
  const parts = trimmed.split(',');

  for (const part of parts) {
    const item = part.trim();
    if (!item) continue;

    // Check for range like "5-12" or "10-2"
    if (item.includes('-')) {
      const rangeParts = item.split('-');
      if (rangeParts.length === 2) {
        const start = parseInt(rangeParts[0].trim(), 10);
        const end = parseInt(rangeParts[1].trim(), 10);

        if (!isNaN(start) && !isNaN(end)) {
          const min = Math.min(start, end);
          const max = Math.max(start, end);

          for (let p = min; p <= max; p++) {
            if (p >= 1 && p <= totalPages) {
              selectedSet.add(p - 1);
            }
          }
        }
      }
    } else {
      // Single page number like "15"
      const pageNum = parseInt(item, 10);
      if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
        selectedSet.add(pageNum - 1);
      }
    }
  }

  return Array.from(selectedSet).sort((a, b) => a - b);
}

/**
 * Formats a list of 0-based page indices into a clean readable string like "1-10, 15, 20-35"
 */
export function formatPageIndicesToRangeString(indices: number[]): string {
  if (!indices || indices.length === 0) return '';

  const sorted = [...indices].sort((a, b) => a - b);
  const ranges: string[] = [];

  let start = sorted[0];
  let prev = start;

  for (let i = 1; i <= sorted.length; i++) {
    const curr = sorted[i];
    if (curr === prev + 1) {
      prev = curr;
    } else {
      if (start === prev) {
        ranges.push(`${start + 1}`);
      } else {
        ranges.push(`${start + 1}-${prev + 1}`);
      }
      start = curr;
      prev = curr;
    }
  }

  return ranges.join(', ');
}
