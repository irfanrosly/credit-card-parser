'use client';

import React, { useEffect } from 'react';
import styled, { keyframes } from 'styled-components';

// --- Animations ---
const slideIn = keyframes`
  from { transform: translateX(100%); }
  to { transform: translateX(0); }
`;

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

// --- Styles ---
const Overlay = styled.div`
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  z-index: 40;
  animation: ${fadeIn} 0.2s ease-out;
  backdrop-filter: blur(2px);
`;

const Sheet = styled.div`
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

const Header = styled.div`
  padding: 2rem;
  border-bottom: 1px solid #f3f4f6;
  background: #fff;
  position: relative;
`;

const Title = styled.h2`
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #111827;
`;

const TotalAmount = styled.div<{ $color: string }>`
  font-size: 2rem;
  font-weight: 800;
  color: ${props => props.$color};
  letter-spacing: -0.02em;
`;

const CloseButton = styled.button`
  position: absolute;
  top: 1.5rem;
  right: 1.5rem;
  background: #f3f4f6;
  border: none;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  color: #6b7280;
  transition: all 0.2s;

  &:hover { background: #e5e7eb; color: #111827; transform: scale(1.1); }
`;

const Content = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 0 2rem 2rem 2rem;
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
  font-family: monospace;
  font-weight: 600;
  color: #111827;
  font-size: 1rem;
`;

// --- Helpers ---
const getCategoryColor = (cat: string) => {
    const colors: Record<string, string> = {
        FOOD: '#d97706', GROCERIES: '#059669', TRANSPORT: '#2563eb',
        SHOPPING: '#db2777', UTILITIES: '#4f46e5', FINANCIAL: '#4b5563',
        TRAVEL: '#ea580c', HEALTH: '#dc2626'
    };
    return colors[cat] || '#6b7280';
};

interface Transaction {
    id: string;
    description: string;
    amount: number;
    date: string;
    type: string;
}

interface Props {
    isOpen: boolean;
    onClose: () => void;
    category: string | null;
    transactions: Transaction[];
    total: number;
}

export function TransactionDrawer({ isOpen, onClose, category, transactions, total }: Props) {
    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [onClose]);

    if (!isOpen || !category) return null;

    return (
        <>
            <Overlay onClick={onClose} />
            <Sheet>
                <Header>
                    <CloseButton onClick={onClose}>×</CloseButton>
                    <div style={{ textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: 600, color: '#9ca3af', marginBottom: '0.5rem' }}>
                        Category Details
                    </div>
                    <Title>{category}</Title>
                    <TotalAmount $color={getCategoryColor(category)}>
                        <span style={{ fontSize: '1rem', opacity: 0.5, marginRight: '6px' }}>RM</span>
                        {total.toLocaleString('en-MY', { minimumFractionDigits: 2 })}
                    </TotalAmount>
                </Header>

                <Content>
                    {transactions.map((tx) => (
                        <TxRow key={tx.id}>
                            <div>
                                <TxDesc>{tx.description}</TxDesc>
                                <TxMeta>{tx.date}</TxMeta>
                            </div>
                            <TxAmount>{tx.amount.toFixed(2)}</TxAmount>
                        </TxRow>
                    ))}
                </Content>
            </Sheet>
        </>
    );
}