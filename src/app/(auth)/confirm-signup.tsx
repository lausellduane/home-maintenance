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

export default function ConfirmSignupScreen() {
  const { email: paramEmail } = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState((paramEmail || '').toString());
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const router = useRouter();
  const { confirmSignUp, resendSignUpCode, error: authError, clearError } = useAuth();

  const handleConfirm = async () => {
    if (!email || !code) {
      Alert.alert('Error', 'Please enter your email and the verification code');
      return;
    }
    if (code.length !== 6) {
      Alert.alert('Error', 'Verification code is usually 6 digits');
      return;
    }

    setLoading(true);
    clearError();

    try {
      const result = await confirmSignUp(email.trim().toLowerCase(), code.trim());

      if (result.success) {
        Alert.alert(
          'Success',
          'Your account has been verified. You can now sign in.',
          [
            {
              text: 'Sign In',
              onPress: () => router.replace('/(auth)/login'),
            },
          ]
        );
      } else {
        Alert.alert('Verification Failed', result.error || authError || 'Invalid code');
      }
    } catch (e: any) {
      Alert.alert('Verification Failed', authError || e?.message || 'Could not verify code');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      Alert.alert('Error', 'Please enter your email address');
      return;
    }
    setResending(true);
    clearError();

    try {
      const result = await resendSignUpCode(email.trim().toLowerCase());
      if (result.success) {
        Alert.alert('Code Sent', 'A new verification code has been sent to your email.');
      } else {
        Alert.alert('Error', result.error || 'Could not resend code');
      }
    } catch (e: any) {
      Alert.alert('Error', authError || 'Could not resend code');
    } finally {
      setResending(false);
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
                Verify Your Email
              </Text>
              <Text className="text-zinc-500 dark:text-zinc-400 mt-2 text-center max-w-[260px]">
                Enter the 6-digit code we sent to {email || 'your email'}
              </Text>
            </View>

            <View className="bg-white/90 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white">
              {!paramEmail && (
                <View className="mb-4">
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
                    style={{ borderCurve: 'continuous' }}
                  />
                </View>
              )}

              <View>
                <Text className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-1.5 ml-1">
                  Verification Code
                </Text>
                <TextInput
                  className="bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl px-4 py-4 text-base text-center tracking-[8px] text-lg"
                  placeholder="123456"
                  value={code}
                  onChangeText={setCode}
                  keyboardType="number-pad"
                  maxLength={6}
                  style={{ borderCurve: 'continuous' }}
                  onSubmitEditing={handleConfirm}
                />
              </View>

              <Pressable
                onPress={handleConfirm}
                disabled={loading}
                className="bg-zinc-900 dark:bg-white mt-6 py-4 rounded-2xl active:opacity-90"
                style={{ borderCurve: 'continuous' }}
              >
                <Text className="text-white dark:text-black text-center font-semibold text-lg">
                  {loading ? 'Verifying...' : 'Verify Account'}
                </Text>
              </Pressable>

              <Pressable
                onPress={handleResend}
                disabled={resending}
                className="mt-4 items-center"
              >
                <Text className="text-blue-600 dark:text-blue-500 font-medium">
                  {resending ? 'Sending...' : "Didn't receive a code? Resend"}
                </Text>
              </Pressable>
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
