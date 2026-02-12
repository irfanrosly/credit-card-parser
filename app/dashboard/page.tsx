'use client';

import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { supabase } from '@/lib/supabase';
import { DateSwitcher } from '@/ui/dashboard/date-switcher';
import { UploadZone } from '@/ui/dashboard/upload-zone';
import { BentoGrid } from '@/ui/dashboard/bento-grid';
import { TransactionDrawer } from '@/ui/dashboard/transaction-drawer';
import { useRouter } from 'next/navigation';

// --- Styles ---

const PageWrapper = styled.div`
  min-height: 100vh;
  background-color: #f9fafb;
  padding: 2rem;
  font-family: system-ui, sans-serif;
`;

const Container = styled.div`
  max-width: 1400px;
  margin: 0 auto;
`;

const Header = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 3rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
`;

const LeftHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 2rem;
`;

const Title = styled.h1`
  font-size: 1.8rem;
  font-weight: 800;
  color: #111827;
  letter-spacing: -0.02em;
`;

const LogoutButton = styled.button`
  font-size: 0.875rem;
  font-weight: 600;
  color: #6b7280;
  background: white;
  border: 1px solid #e5e7eb;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #fee2e2;
    color: #ef4444;
    border-color: #fecaca;
  }
`;

const UploadWrapper = styled.div`
  width: 280px;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 4rem;
  background: white;
  border-radius: 24px;
  border: 2px dashed #e5e7eb;
  color: #6b7280;
`;

// --- Page Logic ---

export default function DashboardPage() {
    const router = useRouter();
    const [session, setSession] = useState<any>(null);
    const [availableDates, setAvailableDates] = useState<string[]>([]);
    const [selectedDate, setSelectedDate] = useState<string | null>(null);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    // State for the Side Drawer
    const [selectedCategoryData, setSelectedCategoryData] = useState<any>(null);

    // 2. Fetch Dates
    const fetchMonths = async (userId: string) => {
        const { data } = await supabase
            .from('statement_uploads')
            .select('statement_date')
            .eq('user_id', userId)
            .order('statement_date', { ascending: true });

        if (data && data.length > 0) {
            const dates = Array.from(new Set(data.map(d => d.statement_date)));
            setAvailableDates(dates);
            // If no date selected, default to latest
            if (!selectedDate) setSelectedDate(dates[dates.length - 1]);
        } else {
            setLoading(false);
        }
    };

    // 1. Auth & Init
    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (session) {
                setSession(session);
                fetchMonths(session.user.id);
            } else {
                router.push('/login');
            }
        });
    }, []);



    // 3. Fetch Transactions
    useEffect(() => {
        if (!selectedDate || !session) return;
        setLoading(true);

        const loadData = async () => {
            const { data: upload } = await supabase
                .from('statement_uploads')
                .select('id')
                .eq('user_id', session.user.id)
                .eq('statement_date', selectedDate)
                .single();

            if (upload) {
                const { data: txs } = await supabase
                    .from('transactions')
                    .select('*')
                    .eq('upload_id', upload.id);
                setTransactions(txs || []);
            }
            setLoading(false);
        };
        loadData();
    }, [selectedDate]); // Re-run when date changes

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push('/login');
    };

    if (!session) return <PageWrapper>Loading...</PageWrapper>;

    return (
        <PageWrapper>
            <Container>
                <Header>
                    <LeftHeader>
                        <Title>Expenses.</Title>
                        <LogoutButton onClick={handleLogout}>Sign Out</LogoutButton>
                    </LeftHeader>

                    <UploadWrapper>
                        <UploadZone
                            userId={session.user.id}
                            onUploadSuccess={() => fetchMonths(session.user.id)}
                        />
                    </UploadWrapper>
                </Header>

                {/* Timeline Switcher */}
                {availableDates.length > 0 && selectedDate && (
                    <DateSwitcher
                        currentDate={selectedDate}
                        availableDates={availableDates}
                        onChange={setSelectedDate}
                    />
                )}

                {/* Main Grid */}
                <main>
                    {loading ? (
                        <div style={{ textAlign: 'center', color: '#9ca3af', marginTop: '2rem' }}>Loading data...</div>
                    ) : transactions.length > 0 ? (
                        <BentoGrid
                            transactions={transactions}
                            onCategoryClick={(data) => setSelectedCategoryData(data)}
                        />
                    ) : (
                        <EmptyState>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                                No data for {selectedDate}
                            </h2>
                            <p>Upload a statement to see insights.</p>
                        </EmptyState>
                    )}
                </main>

                {/* Side Drawer for Details */}
                <TransactionDrawer
                    isOpen={!!selectedCategoryData}
                    onClose={() => setSelectedCategoryData(null)}
                    category={selectedCategoryData?.category || null}
                    transactions={selectedCategoryData?.items || []}
                    total={selectedCategoryData?.total || 0}
                />
            </Container>
        </PageWrapper>
    );
}