'use client';

import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import * as pdfjsLib from 'pdfjs-dist';
import styled from 'styled-components';

// --- Worker Configuration ---
pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

// --- Styled Components Definitions ---

const Container = styled.div`
  max-width: 900px;
  margin: 0 auto;
  padding: 2rem;
  font-family: sans-serif;
`;

const Card = styled.div`
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 5px rgba(0,0,0,0.05);
  border: 1px solid #e1e4e8;
  margin-bottom: 2rem;
`;

const Title = styled.h2`
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 1rem;
  color: #333;
`;

const Label = styled.label`
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: #4a5568;
  margin-bottom: 0.5rem;
`;

const PasswordInput = styled.input`
  width: 100%;
  max-width: 300px;
  padding: 0.5rem;
  border: 1px solid #cbd5e0;
  border-radius: 4px;
  font-size: 1rem;
  outline: none;

  &:focus {
    border-color: #3182ce;
    box-shadow: 0 0 0 3px rgba(66, 153, 225, 0.2);
  }
`;

const HelperText = styled.p`
  font-size: 0.75rem;
  color: #718096;
  margin-top: 0.25rem;
`;

// Dynamic Props for Dropzone
const DropzoneContainer = styled.div<{ $isDragActive: boolean }>`
  border: 2px dashed ${props => props.$isDragActive ? '#3182ce' : '#cbd5e0'};
  background-color: ${props => props.$isDragActive ? '#ebf8ff' : '#fafafa'};
  border-radius: 8px;
  padding: 3rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
  margin-top: 1.5rem;

  &:hover {
    border-color: #a0aec0;
  }
`;

const DropzoneText = styled.p`
  color: #4a5568;
  margin: 0;
`;

const ErrorMessage = styled.div`
  margin-top: 1rem;
  padding: 0.75rem;
  background-color: #fff5f5;
  color: #c53030;
  border-radius: 4px;
  font-size: 0.875rem;
`;

const TextArea = styled.textarea`
  width: 100%;
  height: 400px;
  padding: 1rem;
  font-family: monospace;
  font-size: 0.75rem;
  background-color: #f7fafc;
  border: 1px solid #e2e8f0;
  border-radius: 4px;
  resize: vertical;
`;

// --- Main Component Logic ---

export default function StatementUploader() {
  const [rawText, setRawText] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

    } catch (err: any) {
      console.error(err);
      if (err.name === 'PasswordException') {
        setError('Password required or incorrect. Please enter password above and try again.');
      } else {
        setError('Failed to parse PDF. Is it a valid file?');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Container>
      <Card>
        <Title>1. Upload Statement</Title>

        <div>
          <Label>PDF Password (if encrypted)</Label>
          <PasswordInput
            type="text"
            placeholder="e.g. IC Number or Birth Date"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <HelperText>*Enter this BEFORE dropping the file.</HelperText>
        </div>

        <DropzoneContainer {...getRootProps()} $isDragActive={isDragActive}>
          <input {...getInputProps()} />
          {isLoading ? (
            <DropzoneText style={{ color: '#3182ce', fontWeight: 'bold' }}>Processing...</DropzoneText>
          ) : (
            <div>
              <DropzoneText>Drag & drop your bank statement PDF here</DropzoneText>
              <HelperText>or click to select file</HelperText>
            </div>
          )}
        </DropzoneContainer>

        {error && <ErrorMessage>{error}</ErrorMessage>}
      </Card>

      {rawText && (
        <Card>
          <Title>2. Raw Data Output</Title>
          <HelperText style={{ marginBottom: '1rem' }}>
            Copy a small chunk of this text so we can write the regex for it.
          </HelperText>
          <TextArea
            value={rawText}
            readOnly
          />
        </Card>
      )}
    </Container>
  );
}