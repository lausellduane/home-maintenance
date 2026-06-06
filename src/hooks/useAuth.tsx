import {
  AuthError,
  confirmResetPassword,
  confirmSignUp,
  fetchAuthSession,
  getCurrentUser,
  resendSignUpCode,
  resetPassword,
  signIn,
  signOut,
  signUp,
} from 'aws-amplify/auth';
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import { isAmplifyConfigured } from '../lib/amplify';

export interface AuthUser {
  userId: string;
  username: string;
  email?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  signIn: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; nextStep?: any; error?: string }>;
  signUp: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; nextStep?: any; error?: string }>;
  confirmSignUp: (
    email: string,
    code: string
  ) => Promise<{ success: boolean; error?: string }>;
  resendSignUpCode: (
    email: string
  ) => Promise<{ success: boolean; error?: string }>;
  resetPassword: (
    email: string
  ) => Promise<{ success: boolean; nextStep?: any; error?: string }>;
  confirmResetPassword: (
    email: string,
    code: string,
    newPassword: string
  ) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  clearError: () => void;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isAuthenticated = !!user;

  const clearError = () => setError(null);

  const mapUser = (cognitoUser: any): AuthUser => ({
    userId: cognitoUser.userId,
    username: cognitoUser.username,
    // email may be in attributes if fetched separately; for simplicity use username if email login
    email: cognitoUser.signInDetails?.loginId || cognitoUser.username,
  });

  const loadCurrentUser = async () => {
    if (!isAmplifyConfigured()) {
      setIsLoading(false);
      return;
    }
    try {
      const currentUser = await getCurrentUser();
      setUser(mapUser(currentUser));
    } catch (e) {
      // No authenticated user
      setUser(null);
    }
  };

  const refreshSession = async () => {
    if (!isAmplifyConfigured()) return;
    try {
      await fetchAuthSession({ forceRefresh: true });
      await loadCurrentUser();
    } catch (e) {
      // ignore
    }
  };

  // Check for existing session on mount
  useEffect(() => {
    const initAuth = async () => {
      setIsLoading(true);
      await loadCurrentUser();
      setIsLoading(false);
    };
    initAuth();
  }, []);

  const handleSignIn = async (email: string, password: string) => {
    console.log('Attempting sign-in for email: ', email);
    console.log(
      'Attempting sign-in isAmplifyConfigured: ',
      isAmplifyConfigured()
    );
    clearError();
    if (!isAmplifyConfigured()) {
      const msg =
        'Amplify is not configured. Make sure amplify_outputs.json is present (run npx ampx sandbox).';
      setError(msg);
      return { success: false, error: msg };
    }
    try {
      const result = await signIn({
        username: email,
        password,
      });

      const { nextStep } = result;
      console.log('Sign-in nextStep: ', nextStep);

      if (nextStep.signInStep === 'DONE') {
        const currentUser = await getCurrentUser();
        setUser(mapUser(currentUser));
        return { success: true, nextStep };
      }

      // Return nextStep to caller for handling (confirm sign up, new password, MFA, etc.)
      return { success: false, nextStep };
    } catch (err: any) {
      console.error('Sign-in error: ', err);
      const message = getAuthErrorMessage(err);
      setError(message);
      return { success: false, error: message };
    }
  };

  const handleSignUp = async (email: string, password: string) => {
    clearError();
    if (!isAmplifyConfigured()) {
      const msg =
        'Amplify is not configured. Make sure amplify_outputs.json is present (run npx ampx sandbox).';
      setError(msg);
      return { success: false, error: msg };
    }
    try {
      const result = await signUp({
        username: email,
        password,
        options: {
          userAttributes: {
            email,
          },
        },
      });

      return {
        success: true,
        nextStep: result.nextStep,
      };
    } catch (err: any) {
      const message = getAuthErrorMessage(err);
      setError(message);
      return { success: false, error: message };
    }
  };

  const handleConfirmSignUp = async (email: string, code: string) => {
    clearError();
    try {
      const result = await confirmSignUp({
        username: email,
        confirmationCode: code,
      });

      // After confirm, often auto sign in is possible if enabled, but we don't assume.
      return { success: true };
    } catch (err: any) {
      const message = getAuthErrorMessage(err);
      setError(message);
      return { success: false, error: message };
    }
  };

  const handleResendSignUpCode = async (email: string) => {
    clearError();
    try {
      await resendSignUpCode({ username: email });
      return { success: true };
    } catch (err: any) {
      const message = getAuthErrorMessage(err);
      setError(message);
      return { success: false, error: message };
    }
  };

  const handleResetPassword = async (email: string) => {
    clearError();
    try {
      const result = await resetPassword({ username: email });
      return { success: true, nextStep: result.nextStep };
    } catch (err: any) {
      const message = getAuthErrorMessage(err);
      setError(message);
      return { success: false, error: message };
    }
  };

  const handleConfirmResetPassword = async (
    email: string,
    code: string,
    newPassword: string
  ) => {
    clearError();
    try {
      await confirmResetPassword({
        username: email,
        confirmationCode: code,
        newPassword,
      });
      return { success: true };
    } catch (err: any) {
      const message = getAuthErrorMessage(err);
      setError(message);
      return { success: false, error: message };
    }
  };

  const handleSignOut = async () => {
    clearError();
    try {
      await signOut();
    } catch (err) {
      // still clear local state
    }
    setUser(null);
  };

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    error,
    signIn: handleSignIn,
    signUp: handleSignUp,
    confirmSignUp: handleConfirmSignUp,
    resendSignUpCode: handleResendSignUpCode,
    resetPassword: handleResetPassword,
    confirmResetPassword: handleConfirmResetPassword,
    signOut: handleSignOut,
    clearError,
    refreshSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Helper to extract friendly messages from Amplify / Cognito (Gen 2) errors
function getAuthErrorMessage(err: any): string {
  if (err instanceof AuthError) {
    console.error('AuthError: ', err);
    switch (err.name) {
      case 'UserNotFoundException':
      case 'NotAuthorizedException':
        return 'Invalid email or password';
      case 'UsernameExistsException':
        return 'An account with this email already exists';
      case 'InvalidPasswordException':
        return 'Password does not meet requirements';
      case 'CodeMismatchException':
        return 'Invalid verification code';
      case 'ExpiredCodeException':
        return 'Verification code has expired';
      case 'LimitExceededException':
        return 'Too many attempts. Please try again later';
      case 'UserNotConfirmedException':
        return 'Please confirm your email address first';
      default:
        return err.message || 'Authentication failed';
    }
  }
  if (err?.message) {
    // Common network / config issues
    if (err.message.includes('Network'))
      return 'Network error. Check your connection.';
    if (err.message.toLowerCase().includes('configured'))
      return 'Auth service not configured.';
    console.error('Auth error: ', err);
    return err.message;
  }
  console.error('Unexpected auth error: ', err);
  return 'An unexpected error occurred';
}
