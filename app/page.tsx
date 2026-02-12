'use client';

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import * as pdfjsLib from 'pdfjs-dist';
import styled, { css, keyframes } from 'styled-components';
import { parseStatement, Transaction } from './lib/utils';
import { Category } from './lib/categoryRules';

// --- Worker Configuration ---
pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

// --- Animations ---
const slideIn = keyframes`
  from { transform: translateX(100%); }
  to { transform: translateX(0); }
`;

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

// --- Layout Components ---

const PageWrapper = styled.div`
  min-height: 100vh;
  background-color: #f3f4f6;
  padding: 2rem;
  font-family: 'Inter', sans-serif;
  color: #1f2937;
`;

const Container = styled.div`
  max-width: 1400px;
  margin: 0 auto;
`;

const Header = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
`;

const Logo = styled.h1`
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: #111827;
`;

// --- Hero Section ---
const SummarySection = styled.div`
  width: 100%;
  margin-bottom: 2.5rem;
`;

const HeroCard = styled.div`
  background: linear-gradient(135deg, #111827 0%, #1f2937 100%);
  color: white;
  border-radius: 24px;
  padding: 3rem;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
`;

// --- Grid ---
const CategoryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  padding-bottom: 4rem;
`;

// --- Cards ---
const CategoryCard = styled.div`
  background: white;
  border-radius: 24px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
  border: 1px solid #e5e7eb;
  transition: transform 0.2s, box-shadow 0.2s;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  height: 200px; /* Fixed height for consistent grid */
  justify-content: space-between;

  &:hover {
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.05);
    transform: translateY(-4px);
    border-color: #d1d5db;
  }
`;

// --- Side Sheet (Drawer) Components ---

const Overlay = styled.div`
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  z-index: 40;
  animation: ${fadeIn} 0.2s ease-out;
  backdrop-filter: blur(2px);
`;

const SideSheet = styled.div`
  position: fixed;
  top: 0; right: 0; bottom: 0;
  width: 100%;
  max-width: 500px;
  background: white;
  z-index: 50;
  box-shadow: -10px 0 25px -5px rgba(0, 0, 0, 0.1);
  animation: ${slideIn} 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  display: flex;
  flex-direction: column;
`;

const SheetHeader = styled.div`
  padding: 2rem;
  border-bottom: 1px solid #f3f4f6;
  background: #fff;
`;

const SheetTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const SheetContent = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 0 2rem 2rem 2rem;
`;

const CloseButton = styled.button`
  position: absolute;
  top: 1.25rem;
  right: 1.25rem;
  background: #f3f4f6;
  border: none;
  border-radius: 50%;
  width: 48px;  /* Increased from 32px to 48px (Mobile Friendly) */
  height: 48px; /* Increased from 32px to 48px */
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.75rem; /* Larger icon */
  color: #6b7280;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  z-index: 10;

  &:hover { 
    background: #e5e7eb; 
    color: #111827; 
    transform: scale(1.1); /* Subtle zoom on hover */
  }

  &:active {
    transform: scale(0.95);
  }
`;

// --- Typography ---

const Label = styled.div`
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-weight: 600;
  opacity: 0.8;
  margin-bottom: 0.5rem;
`;

const BigNumber = styled.div`
  font-size: 3.5rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1;
`;

const CardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
`;

const CategoryTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #374151;
`;

const CategoryTotal = styled.div<{ $color: string }>`
  font-size: 2rem;
  font-weight: 800;
  color: ${props => props.$color};
  letter-spacing: -0.02em;
`;

const TxCountBadge = styled.span`
  background-color: #f3f4f6;
  color: #6b7280;
  padding: 4px 8px;
  border-radius: 99px;
  font-size: 0.75rem;
  font-weight: 600;
`;

// --- Transaction List Styles ---

const DateHeader = styled.div`
  font-size: 0.85rem;
  font-weight: 600;
  color: #9ca3af;
  margin-top: 1.5rem;
  margin-bottom: 0.5rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
`;

const TxRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 0;
  border-bottom: 1px solid #f9fafb;
  font-size: 0.95rem;

  &:last-child { border-bottom: none; }
`;

const TxDesc = styled.div`
  font-weight: 500;
  color: #374151;
  margin-bottom: 0.25rem;
`;

const TxMeta = styled.div`
  font-size: 0.75rem;
  color: #9ca3af;
`;

const TxAmount = styled.div`
  font-family: 'Monaco', 'Consolas', monospace;
  font-weight: 600;
  color: #111827;
  font-size: 1rem;
`;

// --- Upload Styles ---
const UploadContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 80vh;
`;

const UploadZone = styled.div<{ $isDragActive: boolean }>`
  width: 100%;
  max-width: 500px;
  padding: 4rem;
  border: 2px dashed ${props => props.$isDragActive ? '#3b82f6' : '#d1d5db'};
  border-radius: 24px;
  background-color: ${props => props.$isDragActive ? '#eff6ff' : 'white'};
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
  &:hover { border-color: #9ca3af; transform: scale(1.01); }
`;

// --- Helpers ---
const getCategoryColor = (cat: Category) => {
  switch (cat) {
    case 'FOOD': return '#d97706';
    case 'GROCERIES': return '#059669';
    case 'TRANSPORT': return '#2563eb';
    case 'SHOPPING': return '#db2777';
    case 'UTILITIES': return '#4f46e5';
    case 'FINANCIAL': return '#4b5563';
    case 'TRAVEL': return '#ea580c';
    default: return '#6b7280';
  }
};

const getCategoryIcon = (cat: Category) => {
  switch (cat) {
    case 'FOOD': return '🍔';
    case 'GROCERIES': return '🥦';
    case 'TRANSPORT': return '⛽';
    case 'SHOPPING': return '🛍️';
    case 'UTILITIES': return '⚡';
    case 'FINANCIAL': return '🏦';
    case 'TRAVEL': return '✈️';
    case 'HEALTH': return '🏥';
    default: return '📦';
  }
};

// --- Main Component ---

export default function StatementUploader() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [password, setPassword] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Close sheet on Escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedGroup(null);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) processFile(file);
  }, [password]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'application/pdf': ['.pdf'] }, multiple: false
  });

  const processFile = async (file: File) => {
    setIsLoading(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer, password });
      const pdf = await loadingTask.promise;
      let fullText = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        fullText += textContent.items.map((item: any) => item.str).join(' ') + '\n';
      }
      setTransactions(parseStatement(fullText).data);
    } catch (err) {
      alert('Error parsing PDF. Check password or file format.');
    } finally {
      setIsLoading(false);
    }
  };

  const groupedData = useMemo(() => {
    const groups: Record<string, { total: number; items: Transaction[] }> = {};
    let grandTotal = 0;

    transactions.forEach(tx => {
      if (tx.type === 'DEBIT') {
        if (!groups[tx.category]) groups[tx.category] = { total: 0, items: [] };
        groups[tx.category].items.push(tx);
        groups[tx.category].total += tx.amount;
        grandTotal += tx.amount;
      }
    });

    return {
      sorted: Object.entries(groups)
        .map(([cat, data]) => ({ category: cat, ...data }))
        .sort((a, b) => b.total - a.total),
      grandTotal
    };
  }, [transactions]);

  if (transactions.length === 0) {
    return (
      <PageWrapper>
        <UploadContainer>
          <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
            <h1 style={{ fontSize: '3rem', fontWeight: 800, color: '#111827', marginBottom: '0.5rem' }}>Expenses.</h1>
            <p style={{ color: '#6b7280', fontSize: '1.1rem' }}>Upload your bank statement PDF.</p>
          </div>

          <div style={{ width: '100%', maxWidth: '300px', marginBottom: '1.5rem' }}>
            <input
              type="password"
              placeholder="PDF Password (if any)"
              value={password}
              onChange={e => setPassword(e.target.value)}
              style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #d1d5db', textAlign: 'center' }}
            />
          </div>

          <UploadZone {...getRootProps()} $isDragActive={isDragActive}>
            <input {...getInputProps()} />
            {isLoading ? (
              <p style={{ color: '#2563eb', fontWeight: 600 }}>Reading Statement...</p>
            ) : (
              <div>
                <span style={{ fontSize: '3rem' }}>📂</span>
                <p style={{ marginTop: '1rem', fontWeight: 500, color: '#374151' }}>Drop PDF here</p>
              </div>
            )}
          </UploadZone>
        </UploadContainer>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <Container>
        <Header>
          <Logo>Expenses.</Logo>
          <button
            onClick={() => setTransactions([])}
            style={{ padding: '0.5rem 1.25rem', background: '#e5e7eb', border: 'none', borderRadius: '99px', cursor: 'pointer', fontWeight: 600, color: '#374151' }}
          >
            Upload New
          </button>
        </Header>

        {/* Hero Section */}
        <SummarySection>
          <HeroCard>
            <Label style={{ color: '#9ca3af' }}>Total Spent</Label>
            <BigNumber>
              <span style={{ fontSize: '2rem', verticalAlign: 'top', marginRight: '8px', opacity: 0.7 }}>RM</span>
              {groupedData.grandTotal.toLocaleString('en-MY', { maximumFractionDigits: 0 })}
            </BigNumber>
          </HeroCard>
        </SummarySection>

        {/* Category Grid */}
        <CategoryGrid>
          {groupedData.sorted.map((group) => {
            const color = getCategoryColor(group.category as Category);

            return (
              <CategoryCard
                key={group.category}
                onClick={() => setSelectedGroup(group)}
              >
                <CardHeader>
                  <CategoryTitle>
                    <span>{getCategoryIcon(group.category as Category)}</span>
                    {group.category}
                  </CategoryTitle>
                  <TxCountBadge>{group.items.length}</TxCountBadge>
                </CardHeader>

                <CategoryTotal $color={color}>
                  <span style={{ fontSize: '1rem', opacity: 0.5, marginRight: '4px', color: '#6b7280' }}>RM</span>
                  {group.total.toLocaleString('en-MY', { maximumFractionDigits: 2 })}
                </CategoryTotal>
              </CategoryCard>
            );
          })}
        </CategoryGrid>
      </Container>

      {/* Side Sheet Drawer */}
      {selectedGroup && (
        <>
          <Overlay onClick={() => setSelectedGroup(null)} />
          <SideSheet>
            <SheetHeader>
              <CloseButton onClick={() => setSelectedGroup(null)}>×</CloseButton>
              <Label style={{ color: getCategoryColor(selectedGroup.category) }}>Category Details</Label>
              <SheetTitle>
                <span>{getCategoryIcon(selectedGroup.category)}</span>
                {selectedGroup.category}
              </SheetTitle>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1f2937' }}>
                RM {selectedGroup.total.toLocaleString('en-MY', { minimumFractionDigits: 2 })}
              </div>
            </SheetHeader>

            <SheetContent>
              {selectedGroup.items.map((tx: Transaction) => (
                <div key={tx.id}>
                  {/* Optional: Add Date Headers if you want to group by date inside the list */}
                  {/* <DateHeader>{tx.date}</DateHeader> */}

                  <TxRow>
                    <div>
                      <TxDesc>{tx.description}</TxDesc>
                      <TxMeta>{tx.date} • {tx.type}</TxMeta>
                    </div>
                    <TxAmount>
                      {tx.amount.toFixed(2)}
                    </TxAmount>
                  </TxRow>
                </div>
              ))}
            </SheetContent>
          </SideSheet>
        </>
      )}
    </PageWrapper>
  );
}