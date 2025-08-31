

import React, { useState } from 'react';
import LoginPage from './LoginPage';
import SignupPage from './SignupPage';
import type { User } from '../../types';

interface AuthPageProps {
  onLoginSuccess: (user: User) => void;
}

const AuthPage: React.FC<AuthPageProps> = ({ onLoginSuccess }) => {
  const [isLoginView, setIsLoginView] = useState(true);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
        <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-800">
                Savanna<span className="text-primary-light">Sync</span>
            </h1>
            <p className="text-gray-500 mt-2">ECDE Management Dashboard for Schools</p>
        </div>
      
      <div className="w-full max-w-md">
        {isLoginView ? (
          <LoginPage onLoginSuccess={onLoginSuccess} onSwitchToSignup={() => setIsLoginView(false)} />
        ) : (
          <SignupPage onLoginSuccess={onLoginSuccess} onSwitchToLogin={() => setIsLoginView(true)} />
        )}
      </div>
    </div>
  );
};

export default AuthPage;