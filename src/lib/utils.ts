
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import Papa from 'papaparse';


export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export interface ParsedFileData {
  headers: string[];
  rows: string[][];
}

/**
 * A robust, standardized CSV file parser for the entire application,
 * implementing expert-level handling of common CSV issues.
 * @param file The file object from a file input.
 * @returns A promise resolving to an object with `headers` and `rows`.
 */
export const parseFile = (file: File): Promise<ParsedFileData> => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      dynamicTyping: false,
      skipEmptyLines: true,
      transformHeader: (header) => header.replace(/^\uFEFF/, '').trim(),
      complete: (results) => {
        if (results.errors.length > 0) {
          console.error("PapaParse errors:", results.errors);
          // Return the first error message to the user
          return reject(new Error(results.errors[0].message));
        }

        // 1. Get the raw headers from PapaParse
        const rawHeaders = results.meta.fields || [];

        // 2. Filter out invalid, empty, or auto-generated headers, as per instructions.
        // This prevents headers like '', '_1', or 'Unnamed: 4' from being used.
        const validHeaders = rawHeaders.filter(h => h && !h.startsWith('Unnamed:') && !/^_\d+$/.test(h));
        
        if (validHeaders.length === 0) {
          return resolve({ headers: [], rows: [] });
        }
        
        // 3. The `data` property is an array of objects.
        const dataObjects = results.data as Record<string, string>[];

        // 4. Map the data objects to a 2D array, but ONLY for the valid headers.
        const rows: string[][] = dataObjects.map(obj => {
          return validHeaders.map(header => obj[header] || '');
        });

        // 5. Return the clean headers and the perfectly aligned rows.
        resolve({ headers: validHeaders, rows });
      },
      error: (error: any) => {
        console.error("PapaParse streaming error:", error);
        reject(error);
      }
    });
  });
};


/**
 * Converts an array of headers and an array of data rows back into a CSV string.
 * This uses PapaParse for consistent, reliable CSV generation.
 * @param headers An array of strings for the header row.
 * @param rows An array of string arrays for the data.
 * @returns A single string in CSV format.
 */
export const toCSV = (headers: string[], rows: string[][]): string => {
    // PapaParse's `unparse` works correctly with an array of arrays,
    // where the first inner array is the header.
    const dataForCsv = [headers, ...rows];
    return Papa.unparse(dataForCsv);
};

