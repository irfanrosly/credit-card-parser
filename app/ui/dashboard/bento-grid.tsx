'use client';

import React, { useMemo } from 'react';
import styled from 'styled-components';

// --- Styles ---

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-top: 2rem;
`;

const CardBase = styled.div`
  background: white;
  border-radius: 24px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
  border: 1px solid #e5e7eb;
  transition: transform 0.2s, box-shadow 0.2s;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 200px;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  }
`;

const HeroCard = styled(CardBase)`
  background: linear-gradient(135deg, #111827 0%, #1f2937 100%);
  color: white;
  border: none;
  grid-column: span 1;
  
  @media (min-width: 1024px) {
    grid-column: span 2;
  }
`;

const Label = styled.div`
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-weight: 600;
  opacity: 0.7;
  margin-bottom: 0.5rem;
`;

const BigNumber = styled.div`
  font-size: 3rem;
  font-weight: 800;
  letter-spacing: -0.02em;
`;

const CategoryHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const CategoryTitle = styled.h3`
  font-size: 1.1rem;
  font-weight: 700;
  color: #374151;
`;

const CountBadge = styled.span`
  background: #f3f4f6;
  color: #6b7280;
  font-size: 0.7rem;
  padding: 4px 8px;
  border-radius: 12px;
  font-weight: 700;
`;

const Amount = styled.div<{ $color: string }>`
  font-size: 1.75rem;
  font-weight: 700;
  color: ${props => props.$color};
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

interface Props {
    transactions: any[];
    onCategoryClick: (categoryData: any) => void;
}

export function BentoGrid({ transactions, onCategoryClick }: Props) {

    const groupedData = useMemo(() => {
        const groups: Record<string, { total: number; count: number }> = {};
        let grandTotal = 0;

        transactions.forEach(tx => {
            if (tx.type === 'DEBIT') {
                if (!groups[tx.category]) groups[tx.category] = { total: 0, count: 0 };
                groups[tx.category].total += tx.amount;
                groups[tx.category].count += 1;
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

    return (
        <Grid>
            {/* Hero Card */}
            <HeroCard>
                <div>
                    <Label>Total Spent</Label>
                    <BigNumber>
                        <span style={{ fontSize: '1.5rem', opacity: 0.6, marginRight: 8 }}>RM</span>
                        {groupedData.grandTotal.toLocaleString('en-MY', { maximumFractionDigits: 0 })}
                    </BigNumber>
                </div>
                <div style={{ fontSize: '0.875rem', opacity: 0.6 }}>
                    {transactions.length} transactions total
                </div>
            </HeroCard>

            {/* Category Cards */}
            {groupedData.sorted.map((group) => (
                <CardBase
                    key={group.category}
                    onClick={() => onCategoryClick({ ...group, items: transactions.filter(t => t.category === group.category) })}
                >
                    <CategoryHeader>
                        <CategoryTitle>{group.category}</CategoryTitle>
                        <CountBadge>{group.count}</CountBadge>
                    </CategoryHeader>

                    <div>
                        <Label style={{ fontSize: '0.7rem' }}>Total</Label>
                        <Amount $color={getCategoryColor(group.category)}>
                            <span style={{ fontSize: '1rem', color: '#9ca3af', marginRight: 4 }}>RM</span>
                            {group.total.toLocaleString('en-MY', { maximumFractionDigits: 0 })}
                        </Amount>
                    </div>
                </CardBase>
            ))}
        </Grid>
    );
}