'use client';

import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import * as pdfjsLib from 'pdfjs-dist';
import styled, { css } from 'styled-components';
import { parseStatement, Transaction } from './lib/utils';
import { Category } from './lib/categoryRules';
// --- Worker Configuration ---
// Ensure this version matches your installed pdfjs-dist version
pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

// --- Styled Components ---

const Container = styled.div`
  max-width: 1000px;
  margin: 0 auto;
  padding: 3rem 1.5rem;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  color: #1a202c;
`;

const Header = styled.div`
  margin-bottom: 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const PageTitle = styled.h1`
  font-size: 1.875rem;
  font-weight: 700;
  color: #2d3748;
`;

const Card = styled.div`
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  border: 1px solid #edf2f7;
  margin-bottom: 2rem;
`;

const Title = styled.h2`
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 1.5rem;
  color: #2d3748;
  border-bottom: 2px solid #edf2f7;
  padding-bottom: 0.75rem;
`;

const FormGroup = styled.div`
  margin-bottom: 1.5rem;
`;

const Label = styled.label`
  display: block;
  font-size: 0.875rem;
  font-weight: 600;
  color: #4a5568;
  margin-bottom: 0.5rem;
`;

const PasswordInput = styled.input`
  width: 100%;
  max-width: 320px;
  padding: 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  font-size: 1rem;
  outline: none;
  transition: all 0.2s;

  &:focus {
    border-color: #3182ce;
    box-shadow: 0 0 0 3px rgba(49, 130, 206, 0.15);
  }

  &::placeholder {
    color: #a0aec0;
  }
`;

const HelperText = styled.p`
  font-size: 0.75rem;
  color: #718096;
  margin-top: 0.5rem;
`;

const DropzoneContainer = styled.div<{ $isDragActive: boolean }>`
  border: 2px dashed ${props => props.$isDragActive ? '#3182ce' : '#cbd5e0'};
  background-color: ${props => props.$isDragActive ? '#ebf8ff' : '#f8fafc'};
  border-radius: 8px;
  padding: 4rem 2rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
  
  &:hover {
    border-color: #a0aec0;
    background-color: #f1f5f9;
  }
`;

const DropzoneText = styled.p`
  color: #4a5568;
  font-size: 1rem;
  font-weight: 500;
`;

const ErrorMessage = styled.div`
  margin-top: 1rem;
  padding: 1rem;
  background-color: #fff5f5;
  color: #c53030;
  border-radius: 6px;
  font-size: 0.875rem;
  border-left: 4px solid #f56565;
`;

// --- Table Styles ---

const TableWrapper = styled.div`
  overflow-x: auto;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
  text-align: left;
`;

const Th = styled.th`
  background-color: #f7fafc;
  color: #4a5568;
  font-weight: 600;
  padding: 1rem;
  border-bottom: 2px solid #e2e8f0;
  white-space: nowrap;
`;

const Tr = styled.tr`
  border-bottom: 1px solid #edf2f7;
  transition: background-color 0.15s;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background-color: #f8fafc;
  }
`;

const Td = styled.td<{ $align?: 'left' | 'right' | 'center' }>`
  padding: 1rem;
  color: #2d3748;
  vertical-align: middle;
  text-align: ${props => props.$align || 'left'};
`;

const Badge = styled.span<{ $type: 'DEBIT' | 'CREDIT' }>`
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;

  ${props => props.$type === 'CREDIT'
    ? css`
        background-color: #c6f6d5;
        color: #22543d;
      `
    : css`
        background-color: #fed7d7;
        color: #822727;
      `
  }
`;

const Button = styled.button`
  background-color: #3182ce;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-weight: 500;
  font-size: 0.875rem;
  border: none;
  cursor: pointer;
  transition: background 0.2s;

  &:hover {
    background-color: #2b6cb0;
  }
`;

const ToggleLink = styled.button`
  background: none;
  border: none;
  color: #718096;
  font-size: 0.875rem;
  text-decoration: underline;
  cursor: pointer;
  margin-top: 1rem;

  &:hover {
    color: #4a5568;
  }
`;

const DebugTextArea = styled.textarea`
  width: 100%;
  height: 300px;
  margin-top: 1rem;
  padding: 1rem;
  font-family: 'Menlo', 'Monaco', 'Courier New', monospace;
  font-size: 0.75rem;
  background-color: #1a202c; /* Dark bg */
  color: #a0aec0; /* Light text for contrast */
  border-radius: 6px;
  resize: vertical;
`;

// --- Main Component ---

const getCategoryColor = (cat: Category) => {
  switch (cat) {
    case 'FOOD': return { bg: '#FEF3C7', text: '#92400E' }; // Amber
    case 'GROCERIES': return { bg: '#D1FAE5', text: '#065F46' }; // Emerald
    case 'TRANSPORT': return { bg: '#DBEAFE', text: '#1E40AF' }; // Blue
    case 'SHOPPING': return { bg: '#FCE7F3', text: '#9D174D' }; // Pink
    case 'UTILITIES': return { bg: '#E0E7FF', text: '#3730A3' }; // Indigo
    case 'FINANCIAL': return { bg: '#F3F4F6', text: '#1F2937' }; // Gray
    default: return { bg: '#F3F4F6', text: '#6B7280' };
  }
};

const CategoryBadge = styled.span<{ $cat: Category }>`
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  background-color: ${props => getCategoryColor(props.$cat).bg};
  color: ${props => getCategoryColor(props.$cat).text};
`;

export default function StatementUploader() {
  const [rawText, setRawText] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showDebug, setShowDebug] = useState(false);
  const [detectedBank, setDetectedBank] = useState<string | null>(null);


  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      extractTextFromPDF(file);
    }
  }, [password]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    multiple: false
  });

  const extractTextFromPDF = async (file: File) => {
    setIsLoading(true);
    setError(null);
    setRawText('');
    setTransactions([]);

    try {
      const arrayBuffer = await file.arrayBuffer();

      const loadingTask = pdfjsLib.getDocument({
        data: arrayBuffer,
        password: password,
      });

      const pdf = await loadingTask.promise;
      let fullText = '';

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageStrings = textContent.items.map((item: any) => item.str);

        fullText += `--- Page ${i} ---\n`;
        fullText += pageStrings.join('\n');
        fullText += '\n\n';
      }

      setRawText(fullText);

      // --- NEW LOGIC START ---
      try {
        const result = parseStatement(fullText);
        setTransactions(result.data);
        setDetectedBank(result.bank);
      } catch (err: any) {
        if (err.message === 'UNSUPPORTED_BANK') {
          setError('We could not detect a supported bank (Maybank or CIMB).');
          setTransactions([]);
        } else {
          throw err; // rethrow unexpected errors
        }
      }
      // --- NEW LOGIC END ---

    } catch (err: any) {
      console.error(err);
      if (err.name === 'PasswordException') {
        setError('Incorrect Password. Please check your input and try again.');
      } else {
        setError('Failed to parse PDF. Please ensure this is a valid bank statement.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setTransactions([]);
    setRawText('');
    setError(null);
    setPassword('');
  };

  return (
    <Container>
      <Header>
        <PageTitle>Expenses Tracker</PageTitle>
        {transactions.length > 0 && (
          <Button onClick={handleReset}>Upload New File</Button>
        )}
      </Header>

      {/* Upload Section - Only show if no transactions yet */}
      {transactions.length === 0 && (
        <Card>
          <Title>1. Upload Statement</Title>

          <FormGroup>
            <Label>PDF Password (Optional)</Label>
            <PasswordInput
              type="text"
              placeholder="e.g. IC Number or Birth Date"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <HelperText>* If your PDF is encrypted, enter the password here before dropping the file.</HelperText>
          </FormGroup>

          <DropzoneContainer {...getRootProps()} $isDragActive={isDragActive}>
            <input {...getInputProps()} />
            {isLoading ? (
              <DropzoneText style={{ color: '#3182ce' }}>Processing PDF...</DropzoneText>
            ) : (
              <div>
                <DropzoneText>Drag & drop your bank statement (PDF) here</DropzoneText>
                <HelperText>or click to browse files</HelperText>
              </div>
            )}
          </DropzoneContainer>

          {error && <ErrorMessage>{error}</ErrorMessage>}
        </Card>
      )}

      {/* Results Section */}
      {transactions.length > 0 && (
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Title>Parsed Transactions ({transactions.length})</Title>
            {detectedBank && (
              <span style={{
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '0.75rem',
                fontWeight: 'bold',
                backgroundColor: detectedBank === 'Maybank' ? '#FFD700' : '#ED1C24', // Yellow for Maybank, Red for CIMB
                color: detectedBank === 'Maybank' ? '#000' : '#FFF'
              }}>
                {detectedBank}
              </span>
            )}
          </div>
          <TableWrapper>
            <Table>
              <thead>
                <tr>
                  <Th>Date</Th>
                  <Th>Category</Th>
                  <Th>Description</Th>
                  <Th style={{ textAlign: 'right' }}>Amount</Th>
                  <Th style={{ textAlign: 'center' }}>Type</Th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <Tr key={tx.id}>
                    <Td style={{ whiteSpace: 'nowrap' }}>{tx.date}</Td>
                    <Td>
                      <CategoryBadge $cat={tx.category}>
                        {tx.category}
                      </CategoryBadge>
                    </Td>
                    <Td>{tx.description}</Td>
                    <Td $align="right" style={{ fontFamily: 'monospace', fontWeight: 600 }}>
                      {tx.amount.toFixed(2)}
                    </Td>
                    <Td $align="center">
                      <Badge $type={tx.type}>{tx.type}</Badge>
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          </TableWrapper>
        </Card>
      )}

      {/* Debug Toggle */}
      {rawText && (
        <div style={{ textAlign: 'center', paddingBottom: '2rem' }}>
          <ToggleLink onClick={() => setShowDebug(!showDebug)}>
            {showDebug ? 'Hide Raw Text' : 'Debug: Show Raw PDF Text'}
          </ToggleLink>

          {showDebug && (
            <DebugTextArea
              readOnly
              value={rawText}
              placeholder="Raw extracted text will appear here..."
            />
          )}
        </div>
      )}
    </Container>
  );
}