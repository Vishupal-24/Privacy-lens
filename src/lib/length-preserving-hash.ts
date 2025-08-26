
import crypto from 'crypto';

/**
 * Length-Preserving Cryptographic Hash Algorithm
 * Creates irreversible hashes that maintain exact input length
 */
export class LengthPreservingHash {
  private secretSalt: string;
  private charSets: Record<string, string>;

  constructor(secretSalt = process.env.HASH_SECRET || 'default-salt') {
    this.secretSalt = secretSalt;
    
    // Character sets for output mapping
    this.charSets = {
      numeric: '0123456789',
      alpha: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
      alphaNum: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ',
      mixed: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
    };
  }

  /**
   * Generate a cryptographic hash and map it to preserve input length
   */
  public hashValue(input: string | number, position = 0): string {
    if (typeof input !== 'string') {
      input = String(input);
    }

    const inputLength = input.length;
    if (inputLength === 0) return '';

    // Create unique hash input with position and salt
    const hashInput = `${this.secretSalt}:${position}:${input}`;
    
    // Generate SHA-256 hash
    let hash = crypto.createHash('sha256').update(hashInput).digest('hex');
    
    // Determine output character set based on input analysis
    const outputCharSet = this.determineOutputCharSet(input);
    
    // Map hash to preserve length using the determined character set
    return this.mapHashToLength(hash, inputLength, outputCharSet);
  }

  /**
   * Analyze input to determine appropriate output character set
   */
  private determineOutputCharSet(input: string): string {
    const hasDigits = /\d/.test(input);
    const hasUpper = /[A-Z]/.test(input);
    const hasLower = /[a-z]/.test(input);
    const hasSpecial = /[^a-zA-Z0-9]/.test(input);

    // Match input character complexity
    if (hasSpecial) return this.charSets.mixed + '!@#$%^&*()_+-=[]{}|;:,.<>?';
    if (hasUpper && hasLower && hasDigits) return this.charSets.mixed;
    if (hasUpper && hasDigits) return this.charSets.alphaNum;
    if (hasDigits && hasLower) return this.charSets.mixed;
    if (hasDigits) return this.charSets.numeric;
    if (hasUpper || hasLower) return this.charSets.alpha;
    
    return this.charSets.alphaNum; // Default
  }

  /**
   * Map unlimited hash bytes to fixed-length output using specified charset
   */
  private mapHashToLength(hash: string, targetLength: number, charset: string): string {
    const charsetLength = charset.length;
    let result = '';
    let hashIndex = 0;

    for (let i = 0; i < targetLength; i++) {
      // Use multiple hash bytes for better distribution
      let byteValue = 0;
      for (let j = 0; j < 4; j++) { // Use 4 bytes per character
        if (hashIndex + 2 > hash.length) {
          // Generate more hash data if needed
          hash += crypto.createHash('sha256').update(hash + i.toString()).digest('hex');
        }
        byteValue += parseInt(hash.substring(hashIndex, hashIndex + 2), 16);
        hashIndex += 2;
      }

      // Map to character set
      const charIndex = byteValue % charsetLength;
      result += charset[charIndex];
    }

    return result;
  }

  /**
   * Hash an entire dataset while preserving all lengths
   */
  public hashDataset(dataset: Record<string, any>[], columnsToHash: string[]): Record<string, any>[] {
    if (!Array.isArray(dataset)) {
      throw new Error('Dataset must be an array of objects');
    }

    return dataset.map((row, rowIndex) => {
      const hashedRow = { ...row };

      columnsToHash.forEach(columnName => {
        if (row.hasOwnProperty(columnName) && row[columnName] != null) {
          const originalValue = String(row[columnName]);
          const hashedValue = this.hashValue(originalValue, rowIndex);
          
          // Ensure length preservation
          if (hashedValue.length !== originalValue.length) {
            throw new Error(`Length mismatch for column ${columnName}: ${originalValue.length} -> ${hashedValue.length}`);
          }
          
          hashedRow[columnName] = hashedValue;
        }
      });

      return hashedRow;
    });
  }
}
