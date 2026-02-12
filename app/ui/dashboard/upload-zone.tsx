'use client';

import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import * as pdfjsLib from 'pdfjs-dist';
import styled from 'styled-components';
import { supabase } from '@/lib/supabase';
import { parseStatement } from '@/lib/parsers';

// Worker Config
pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

// --- Styles ---
const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  height: 100%;
`;

const PasswordInput = styled.input`
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 0.875rem;
  color: #374151;
  text-align: center;
  transition: border-color 0.2s;

  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }

  &::placeholder {
    color: #9ca3af;
  }
`;

const ZoneContainer = styled.div<{ $isDragActive: boolean }>`
  padding: 2rem;
  border: 2px dashed ${props => props.$isDragActive ? '#3b82f6' : '#d1d5db'};
  border-radius: 12px;
  background-color: ${props => props.$isDragActive ? '#eff6ff' : 'white'};
  text-align: center;
  cursor: pointer;
  transition: all 0.2s ease;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;

  &:hover {
    border-color: #9ca3af;
    background-color: #f9fafb;
  }
`;

const Icon = styled.div`
  font-size: 2rem;
  margin-bottom: 0.5rem;
`;

const Text = styled.p`
  font-size: 0.875rem;
  font-weight: 500;
  color: #4b5563;
`;

interface Props {
    onUploadSuccess: () => void;
    userId: string;
}

export function UploadZone({ onUploadSuccess, userId }: Props) {
    const [loading, setLoading] = useState(false);
    const [password, setPassword] = useState('');

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const file = acceptedFiles[0];
        if (file) processFile(file);
    }, [password]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'application/pdf': ['.pdf'] },
        multiple: false
    });

    const processFile = async (file: File) => {
        setLoading(true);
        try {
            const arrayBuffer = await file.arrayBuffer();

            // Pass the password here
            const loadingTask = pdfjsLib.getDocument({
                data: arrayBuffer,
                password: password
            });

            const pdf = await loadingTask.promise;
            let fullText = '';

            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const textContent = await page.getTextContent();
                fullText += textContent.items.map((item: any) => item.str).join(' ') + '\n';
            }

            const result = parseStatement(fullText);

            // 1. Insert Parent Record
            const { data: uploadData, error: uploadError } = await supabase
                .from('statement_uploads')
                .insert({
                    user_id: userId,
                    bank_name: result.metadata.bank,
                    account_number: result.metadata.accountNumber,
                    statement_date: result.metadata.statementDate
                })
                .select()
                .single();

            if (uploadError) {
                if (uploadError.code === '23505') alert('⚠️ You have already uploaded this statement.');
                else throw uploadError;
                setLoading(false);
                return;
            }

            // 2. Insert Transactions
            const txToSave = result.data.map(tx => ({
                upload_id: uploadData.id,
                date: tx.date,
                description: tx.description,
                amount: tx.amount,
                type: tx.type,
                category: tx.category
            }));

            const { error: txError } = await supabase.from('transactions').insert(txToSave);
            if (txError) throw txError;

            alert('✅ Upload Successful!');
            onUploadSuccess();

        } catch (err: any) {
            if (err.name === 'PasswordException') {
                alert('🔒 Incorrect Password. Please enter the PDF password and try again.');
            } else {
                alert('Error: ' + err.message);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <Wrapper>
            <PasswordInput
                type="password"
                placeholder="PDF Password (if encrypted)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            />

            <ZoneContainer {...getRootProps()} $isDragActive={isDragActive}>
                <input {...getInputProps()} />
                {loading ? (
                    <Text style={{ color: '#2563eb' }}>Processing...</Text>
                ) : (
                    <>
                        <Icon>📂</Icon>
                        <Text>Drop PDF here</Text>
                    </>
                )}
            </ZoneContainer>
        </Wrapper>
    );
}