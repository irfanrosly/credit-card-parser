'use client';

import { useState } from 'react';
import styled, { keyframes } from 'styled-components';
import { supabase } from '../lib/supabase';

// --- Styles ---
const FadeIn = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
`;

const Card = styled.div`
  background: white;
  padding: 3rem;
  border-radius: 24px;
  width: 100%;
  max-width: 420px;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
  text-align: center;
  animation: ${FadeIn} 0.4s ease-out;
`;

const Title = styled.h1`
  font-size: 2rem;
  font-weight: 800;
  color: #111827;
  margin-bottom: 0.5rem;
`;

const Subtitle = styled.p`
  color: #6b7280;
  margin-bottom: 2rem;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.875rem;
  border-radius: 12px;
  border: 1px solid #d1d5db;
  margin-bottom: 1rem;
  font-size: 1rem;
  transition: border 0.2s;

  &:focus {
    outline: none;
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  }
`;

const Button = styled.button`
  width: 100%;
  padding: 0.875rem;
  border-radius: 12px;
  background: #111827;
  color: white;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: opacity 0.2s;

  &:disabled { opacity: 0.7; cursor: not-allowed; }
  &:hover:not(:disabled) { opacity: 0.9; }
`;

const Message = styled.div`
  margin-top: 1rem;
  padding: 1rem;
  background: #ecfdf5;
  color: #065f46;
  border-radius: 8px;
  font-size: 0.9rem;
`;

// --- Component ---

export default function AuthForm() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const { error } = await supabase.auth.signInWithOtp({
            email,
            options: {
                // Redirect back to this page after clicking the link
                emailRedirectTo: typeof window !== 'undefined' ? `${window.location.origin}/dashboard` : undefined,
            },
        });

        if (error) {
            alert(error.message);
        } else {
            setSent(true);
        }
        setLoading(false);
    };

    if (sent) {
        return (
            <Card>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✉️</div>
                <Title>Check your email</Title>
                <Subtitle>
                    We sent a magic link to <strong>{email}</strong>.
                    <br />Click it to enter the app.
                </Subtitle>
                <Button onClick={() => setSent(false)} style={{ background: 'transparent', color: '#2563eb', border: '1px solid #eff6ff' }}>
                    Try different email
                </Button>
            </Card>
        );
    }

    return (
        <Card>
            <Title>Expenses.</Title>
            <Subtitle>Sign in to track your wealth</Subtitle>

            <form onSubmit={handleLogin}>
                <Input
                    type="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <Button type="submit" disabled={loading}>
                    {loading ? 'Sending Link...' : 'Send Magic Link'}
                </Button>
            </form>
        </Card>
    );
}