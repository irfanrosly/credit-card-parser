import { getCategory, Category } from './categoryRules';

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'DEBIT' | 'CREDIT';
  category: Category;
}

export interface StatementMetadata {
  bank: string;
  accountNumber: string;
  statementDate: string;
  uniqueId: string;
}

export interface ParseResult {
  metadata: StatementMetadata;
  data: Transaction[];
}

type Bank = 'MAYBANK' | 'CIMB' | 'UNKNOWN';

// --- Helper: Detect Bank ---
const detectBank = (text: string): Bank => {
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
const parseMaybankStatement = (text: string): ParseResult => {
  // 1. Extract Metadata using Regex

  // Find date like "18 DEC 25"
  const dateMatch = text.match(/Statement Date.*?(\d{2}\s[A-Z]{3}\s\d{2})/i);
  // Find account like "1234 123456 12345"
  const accountMatch = text.match(/(\d{4}\s\d{6}\s\d{5})/);

  const date = dateMatch ? dateMatch[1] : 'UNKNOWN_DATE';
  const account = accountMatch ? accountMatch[1].replace(/\s/g, '') : 'UNKNOWN_ACCOUNT';

  // 2. Extract Transactions
  const transactions: Transaction[] = [];
  const regex = /(\d{2}\/\d{2})\s+(\d{2}\/\d{2})\s+([\s\S]+?)\s+([\d,]+\.\d{2})(CR)?/g;
  let match;

  while ((match = regex.exec(text)) !== null) {
    const [_, postingDate, transDate, rawDesc, rawAmount, creditMarker] = match;
    const cleanDesc = rawDesc.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
    const numericAmount = parseFloat(rawAmount.replace(/,/g, ''));
    const isCredit = !!creditMarker || cleanDesc.includes('PAYMENT') || cleanDesc.includes('PYMT');

    transactions.push({
      id: crypto.randomUUID(),
      date: transDate,
      description: cleanDesc,
      amount: numericAmount,
      type: isCredit ? 'CREDIT' : 'DEBIT',
      category: getCategory(cleanDesc)
    });
  }

  return {
    metadata: {
      bank: 'Maybank',
      statementDate: date, // e.g., "18 DEC 25"
      accountNumber: account,
      uniqueId: `MAYBANK_${account}_${date.replace(/\s/g, '-')}`
    },
    data: transactions
  };
};

// --- Parser: CIMB ---
const parseCIMBStatement = (text: string): ParseResult => {
  // 1. Extract Metadata using Regex

  // Find date like "19 DEC 2025"
  const dateMatch = text.match(/Statement Date.*?(\d{2}\s[A-Z]{3}\s\d{4})/i);
  // Find account like "1234-5678-9012-3456"
  const accountMatch = text.match(/(\d{4}-\d{4}-\d{4}-\d{4})/);

  const date = dateMatch ? dateMatch[1] : 'UNKNOWN_DATE';
  const account = accountMatch ? accountMatch[1].replace(/-/g, '') : 'UNKNOWN_ACCOUNT';

  // 2. Extract Transactions
  const transactions: Transaction[] = [];
  const regex = /(\d{2}\s[A-Z]{3})\s+(\d{2}\s[A-Z]{3})\s+([\s\S]+?)\s+((?:\d{1,3},)*\d{1,3}\.\d{2})(\s?CR)?/gi;
  let match;

  while ((match = regex.exec(text)) !== null) {
    const [_, postingDate, transDate, rawDesc, rawAmount, creditMarker] = match;

    if (rawDesc.includes('Transaction Description')) continue;

    const cleanDesc = rawDesc.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
    const numericAmount = parseFloat(rawAmount.replace(/,/g, ''));
    const isCredit = !!creditMarker;

    transactions.push({
      id: crypto.randomUUID(),
      date: transDate,
      description: cleanDesc,
      amount: numericAmount,
      type: isCredit ? 'CREDIT' : 'DEBIT',
      category: getCategory(cleanDesc)
    });
  }

  return {
    metadata: {
      bank: 'CIMB',
      statementDate: date,
      accountNumber: account,
      uniqueId: `CIMB_${account}_${date.replace(/\s/g, '-')}`
    },
    data: transactions
  };
};

// --- Main Export ---
export const parseStatement = (rawText: string): ParseResult => {
  const bank = detectBank(rawText);

  if (bank === 'MAYBANK') {
    return parseMaybankStatement(rawText);
  }

  if (bank === 'CIMB') {
    return parseCIMBStatement(rawText);
  }

  throw new Error('UNSUPPORTED_BANK');
};