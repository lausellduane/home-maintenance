import { LinearGradient } from 'expo-linear-gradient';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useAuth } from '../../hooks/useAuth';

export default function ForgotPasswordScreen() {
  const { email: paramEmail } = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState((paramEmail || '').toString());
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [step, setStep] = useState<'request' | 'confirm'>('request');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const {
    resetPassword,
    confirmResetPassword,
    error: authError,
    clearError,
  } = useAuth();

  const handleRequestCode = async () => {
    if (!email) {
      Alert.alert('Error', 'Please enter your email');
      return;
    }
    setLoading(true);
    clearError();

    try {
      const result = await resetPassword(email.trim().toLowerCase());
      if (result.success) {
        setStep('confirm');
        Alert.alert('Code Sent', 'Check your email for the password reset code.');
      } else {
        Alert.alert('Error', result.error || 'Could not send reset code');
      }
    } catch (e: any) {
      Alert.alert('Error', authError || 'Failed to request password reset');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async () => {
    if (!email || !code || !newPassword || !confirmNewPassword) {
      Alert.alert('Error', 'Please fill out all fields');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }
    if (newPassword.length < 8) {
      Alert.alert('Error', 'Password must be at least 8 characters');
      return;
    }

    setLoading(true);
    clearError();

    try {
      const result = await confirmResetPassword(
        email.trim().toLowerCase(),
        code.trim(),
        newPassword
      );

      if (result.success) {
        Alert.alert(
          'Password Reset',
          'Your password has been updated. Please sign in with your new password.',
          [
            {
              text: 'Sign In',
              onPress: () => router.replace('/(auth)/login'),
            },
          ]
        );
      } else {
        Alert.alert('Reset Failed', result.error || authError || 'Invalid code or password');
      }
    } catch (e: any) {
      Alert.alert('Reset Failed', authError || e?.message || 'Could not reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <LinearGradient
          colors={['#f0f9ff', '#e0f2fe', '#bae6fd']}
          style={{ flex: 1 }}
        >
          <View className="flex-1 justify-center px-6 pt-12 pb-10 dark:bg-zinc-950">
            <StatusBar style="auto" />

            <View className="items-center mb-8">
              <Text className="text-3xl font-semibold text-center text-zinc-900 dark:text-white">
                {step === 'request' ? 'Reset Password' : 'Set New Password'}
              </Text>
              <Text className="text-zinc-500 dark:text-zinc-400 mt-2 text-center">
                {step === 'request'
                  ? 'Enter your email and we will send a reset code'
                  : 'Enter the code from your email and choose a new password'}
              </Text>
            </View>

            <View className="bg-white/90 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white">
              {/* Email (only editable in request step or if not passed) */}
              <View>
                <Text className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-1.5 ml-1">
                  Email
                </Text>
                <TextInput
                  className="bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl px-4 py-4 text-base"
                  placeholder="your@email.com"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  editable={step === 'request'}
                  style={{ borderCurve: 'continuous', opacity: step === 'request' ? 1 : 0.7 }}
                />
              </View>

              {step === 'confirm' && (
                <>
                  <View className="mt-4">
                    <Text className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-1.5 ml-1">
                      Reset Code
                    </Text>
                    <TextInput
                      className="bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl px-4 py-4 text-base text-center tracking-[6px] text-lg"
                      placeholder="123456"
                      value={code}
                      onChangeText={setCode}
                      keyboardType="number-pad"
                      maxLength={6}
                      style={{ borderCurve: 'continuous' }}
                    />
                  </View>

                  <View className="mt-4">
                    <Text className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-1.5 ml-1">
                      New Password
                    </Text>
                    <TextInput
                      className="bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl px-4 py-4 text-base"
                      placeholder="New password (min 8 chars)"
                      value={newPassword}
                      onChangeText={setNewPassword}
                      secureTextEntry
                      style={{ borderCurve: 'continuous' }}
                    />
                  </View>

                  <View className="mt-4">
                    <Text className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-1.5 ml-1">
                      Confirm New Password
                    </Text>
                    <TextInput
                      className="bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl px-4 py-4 text-base"
                      placeholder="Confirm new password"
                      value={confirmNewPassword}
                      onChangeText={setConfirmNewPassword}
                      secureTextEntry
                      style={{ borderCurve: 'continuous' }}
                      onSubmitEditing={handleConfirmReset}
                    />
                  </View>
                </>
              )}

              {step === 'request' ? (
                <Pressable
                  onPress={handleRequestCode}
                  disabled={loading}
                  className="bg-zinc-900 dark:bg-white mt-6 py-4 rounded-2xl active:opacity-90"
                  style={{ borderCurve: 'continuous' }}
                >
                  <Text className="text-white dark:text-black text-center font-semibold text-lg">
                    {loading ? 'Sending Code...' : 'Send Reset Code'}
                  </Text>
                </Pressable>
              ) : (
                <Pressable
                  onPress={handleConfirmReset}
                  disabled={loading}
                  className="bg-zinc-900 dark:bg-white mt-6 py-4 rounded-2xl active:opacity-90"
                  style={{ borderCurve: 'continuous' }}
                >
                  <Text className="text-white dark:text-black text-center font-semibold text-lg">
                    {loading ? 'Resetting...' : 'Reset Password'}
                  </Text>
                </Pressable>
              )}

              {step === 'confirm' && (
                <Pressable
                  onPress={() => setStep('request')}
                  className="mt-4 items-center"
                >
                  <Text className="text-blue-600 dark:text-blue-500 font-medium text-sm">
                    Use a different email
                  </Text>
                </Pressable>
              )}
            </View>

            <View className="flex-row justify-center mt-8">
              <Link href="/(auth)/login" asChild>
                <Pressable>
                  <Text className="text-zinc-500 dark:text-zinc-400">Back to Sign In</Text>
                </Pressable>
              </Link>
            </View>
          </View>
        </LinearGradient>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
