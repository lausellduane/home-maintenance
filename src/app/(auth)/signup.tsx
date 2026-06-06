import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Link, useRouter } from 'expo-router';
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

export default function SignupScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { signUp, error: authError, clearError } = useAuth();

  const handleSignUp = async () => {
    if (!email || !password || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }
    if (password.length < 8) {
      Alert.alert('Error', 'Password must be at least 8 characters');
      return;
    }

    setLoading(true);
    clearError();

    try {
      const result = await signUp(email.trim().toLowerCase(), password);

      if (result.success) {
        const step = result.nextStep?.signUpStep;

        if (step === 'CONFIRM_SIGN_UP') {
          router.replace({
            pathname: '/(auth)/confirm-signup',
            params: { email: email.trim().toLowerCase() },
          });
          return;
        }

        if (step === 'DONE' || result.nextStep?.signUpStep === 'COMPLETE_AUTO_SIGN_IN') {
          // Rare if auto sign in enabled
          router.replace('/(main)');
          return;
        }

        // Default: go to confirm
        router.replace({
          pathname: '/(auth)/confirm-signup',
          params: { email: email.trim().toLowerCase() },
        });
      } else {
        Alert.alert('Sign Up Failed', result.error || authError || 'Could not create account');
      }
    } catch (e: any) {
      Alert.alert('Sign Up Failed', authError || e?.message || 'Unable to create account');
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

            {/* Header */}
            <View className="items-center mb-10">
              <Image
                source={{ uri: 'https://picsum.photos/id/64/120/120' }}
                style={{ width: 80, height: 80 }}
                contentFit="contain"
              />
              <Text className="text-3xl font-semibold mt-6 text-center text-zinc-900 dark:text-white">
                Create Account
              </Text>
              <Text className="text-zinc-500 dark:text-zinc-400 mt-2 text-center">
                Join to manage your home maintenance
              </Text>
            </View>

            {/* Form */}
            <View className="bg-white/90 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white">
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
                  autoComplete="email"
                  style={{ borderCurve: 'continuous' }}
                />
              </View>

              <View className="mt-4">
                <Text className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-1.5 ml-1">
                  Password
                </Text>
                <TextInput
                  className="bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl px-4 py-4 text-base"
                  placeholder="Create a password (min 8 chars)"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  autoComplete="new-password"
                  style={{ borderCurve: 'continuous' }}
                />
              </View>

              <View className="mt-4">
                <Text className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-1.5 ml-1">
                  Confirm Password
                </Text>
                <TextInput
                  className="bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl px-4 py-4 text-base"
                  placeholder="Confirm password"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                  autoComplete="new-password"
                  style={{ borderCurve: 'continuous' }}
                  onSubmitEditing={handleSignUp}
                />
              </View>

              {/* Sign Up Button */}
              <Pressable
                onPress={handleSignUp}
                disabled={loading}
                className="bg-zinc-900 dark:bg-white mt-6 py-4 rounded-2xl active:opacity-90"
                style={{ borderCurve: 'continuous' }}
              >
                <Text className="text-white dark:text-black text-center font-semibold text-lg">
                  {loading ? 'Creating Account...' : 'Create Account'}
                </Text>
              </Pressable>

              <Text className="text-[10px] text-zinc-400 dark:text-zinc-500 text-center mt-3">
                By signing up you agree to our Terms &amp; Privacy Policy
              </Text>
            </View>

            {/* Login Link */}
            <View className="flex-row justify-center mt-10">
              <Text className="text-zinc-500 dark:text-zinc-400">
                Already have an account?{' '}
              </Text>
              <Link href="/(auth)/login" asChild>
                <Pressable>
                  <Text className="text-blue-600 dark:text-blue-500 font-medium">
                    Sign in
                  </Text>
                </Pressable>
              </Link>
            </View>
          </View>
        </LinearGradient>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
