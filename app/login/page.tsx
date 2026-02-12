'use client';

import React from 'react';
import styled from 'styled-components';
import AuthForm from '../ui/auth-form';

const PageContainer = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f3f4f6; /* Light gray background */
`;

export default function LoginPage() {
    return (
        <PageContainer>
            <AuthForm />
        </PageContainer>
    );
}