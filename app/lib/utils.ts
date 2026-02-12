import { getCategory, Category } from './categoryRules';

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'DEBIT' | 'CREDIT';
  category: Category;
}

type Bank = 'MAYBANK' | 'CIMB' | 'UNKNOWN';

// --- Helper: Detect Bank ---
export const detectBank = (text: string): Bank => {
  const upperText = text.toUpperCase();
  if (upperText.includes('MALAYAN BANKING') || upperText.includes('MAYBANK')) {
    return 'MAYBANK';
  }
  if (upperText.includes('CIMB BANK') || upperText.includes('CIMB ISLAMIC') || upperText.includes('CIMB GROUP')) {
    return 'CIMB';
  }
  return 'UNKNOWN';
};

// --- Parser: Maybank ---
const parseMaybankStatement = (rawText: string): Transaction[] => {
  const transactions: Transaction[] = [];
  // Maybank Pattern: DD/MM DD/MM Description Amount(CR?)
  const regex = /(\d{2}\/\d{2})\s+(\d{2}\/\d{2})\s+([\s\S]+?)\s+([\d,]+\.\d{2})(CR)?/g;
  let match;

  while ((match = regex.exec(rawText)) !== null) {
    const [_, postingDate, transDate, rawDesc, rawAmount, creditMarker] = match;
    const cleanDesc = rawDesc.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
    const numericAmount = parseFloat(rawAmount.replace(/,/g, ''));
    const isCredit = !!creditMarker || cleanDesc.includes('PAYMENT');

    transactions.push({
      id: crypto.randomUUID(),
      date: transDate,
      description: cleanDesc,
      amount: numericAmount,
      type: isCredit ? 'CREDIT' : 'DEBIT',
      category: getCategory(cleanDesc)
    });
  }
  return transactions;
};

// --- Parser: CIMB ---
const parseCIMBStatement = (rawText: string): Transaction[] => {
  const transactions: Transaction[] = [];

  // CIMB Pattern: DD MMM DD MMM Description Amount (CR?)
  // Example: 20 NOV 19 NOV CASH REBATE 28.00 CR
  // Regex Explanation:
  // (\d{2}\s[A-Z]{3})      -> Group 1: Posting Date (e.g., 20 NOV)
  // \s+                    -> Separator
  // (\d{2}\s[A-Z]{3})      -> Group 2: Transaction Date (e.g., 19 NOV)
  // \s+                    -> Separator
  // ([\s\S]+?)             -> Group 3: Description (Lazy match)
  // \s+                    -> Separator
  // ((?:\d{1,3},)*\d{1,3}\.\d{2}) -> Group 4: Amount (handles commas 1,200.00)
  // (\s?CR)?               -> Group 5: Optional CR marker

  const regex = /(\d{2}\s[A-Z]{3})\s+(\d{2}\s[A-Z]{3})\s+([\s\S]+?)\s+((?:\d{1,3},)*\d{1,3}\.\d{2})(\s?CR)?/gi;

  let match;

  while ((match = regex.exec(rawText)) !== null) {
    const [_, postingDate, transDate, rawDesc, rawAmount, creditMarker] = match;

    // Filter out common false positives in CIMB statements (like header rows that get matched by accident)
    if (rawDesc.includes('Transaction Description')) continue;

    const cleanDesc = rawDesc.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
    const numericAmount = parseFloat(rawAmount.replace(/,/g, ''));

    // CIMB Explicitly marks credits with 'CR' at the end of the line
    const isCredit = !!creditMarker;

    transactions.push({
      id: crypto.randomUUID(),
      date: transDate, // Returns "19 NOV"
      description: cleanDesc,
      amount: numericAmount,
      type: isCredit ? 'CREDIT' : 'DEBIT',
      category: getCategory(cleanDesc)
    });
  }
  return transactions;
};

// --- Main Export ---
export const parseStatement = (rawText: string) => {
  const bank = detectBank(rawText);

  if (bank === 'MAYBANK') {
    return { bank: 'Maybank', data: parseMaybankStatement(rawText) };
  }

  if (bank === 'CIMB') {
    return { bank: 'CIMB', data: parseCIMBStatement(rawText) };
  }

  throw new Error('UNSUPPORTED_BANK');
};