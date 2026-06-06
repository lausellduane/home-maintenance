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

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { signIn, error: authError, clearError } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    clearError();

    try {
      const result = await signIn(email.trim().toLowerCase(), password);
      console.log('Sign-in result: ', result);

      if (result.success) {
        router.replace('/(main)');
        return;
      }

      const step = result.nextStep?.signInStep;

      if (step === 'CONFIRM_SIGN_UP') {
        router.push({
          pathname: '/(auth)/confirm-signup',
          params: { email: email.trim().toLowerCase() },
        });
        return;
      }

      if (step === 'RESET_PASSWORD') {
        Alert.alert(
          'Password Reset Required',
          'You need to reset your password.',
          [
            {
              text: 'Go to Reset',
              onPress: () =>
                router.push({
                  pathname: '/(auth)/forgot-password',
                  params: { email: email.trim().toLowerCase() },
                }),
            },
          ]
        );
        return;
      }

      // Handle other multi-step cases (MFA, new password, etc.)
      if (step) {
        Alert.alert(
          'Additional Step Required',
          `Sign-in requires: ${step.replace(/_/g, ' ')}. This flow is not fully implemented yet.`
        );
        return;
      }

      // Fallback error
      Alert.alert(
        'Login Failed',
        result.error || authError || 'Invalid email or password'
      );
    } catch (e: any) {
      Alert.alert(
        'Login Failed',
        authError || e?.message || 'Unable to sign in'
      );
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

            {/* Logo / Header */}
            <View className="items-center mb-12">
              <Image
                source={{ uri: 'https://picsum.photos/id/64/120/120' }}
                style={{ width: 80, height: 80 }}
                contentFit="contain"
              />
              <Text className="text-3xl font-semibold mt-6 text-center text-zinc-900 dark:text-white">
                Welcome Back
              </Text>
              <Text className="text-zinc-500 dark:text-zinc-400 mt-2 text-center">
                Sign in to continue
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

              <View>
                <Text className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-1.5 ml-1">
                  Password
                </Text>
                <TextInput
                  className="bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl px-4 py-4 text-base"
                  placeholder="••••••••"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  autoComplete="password"
                  style={{ borderCurve: 'continuous' }}
                />
              </View>

              {/* Forgot Password */}
              <Link href="/(auth)/forgot-password" asChild>
                <Pressable className="self-end mt-1">
                  <Text className="text-blue-600 dark:text-blue-500 font-medium text-sm">
                    Forgot password?
                  </Text>
                </Pressable>
              </Link>

              {/* Login Button */}
              <Pressable
                onPress={handleLogin}
                disabled={loading}
                className="bg-zinc-100 dark:bg-white mt-6 py-4 rounded-2xl active:opacity-90"
                style={{ borderCurve: 'continuous' }}
              >
                <View>
                  <Text className="text-black dark:text-black text-center font-semibold text-lg">
                    {loading ? 'Signing in...' : 'Sign In'}
                  </Text>
                </View>
              </Pressable>
            </View>

            {/* Sign Up Link */}
            <View className="flex-row justify-center mt-10">
              <Text className="text-zinc-500 dark:text-zinc-400">
                Don&apos;t have an account?{' '}
              </Text>
              <Link href="/(auth)/signup" asChild>
                <Pressable>
                  <Text className="text-blue-600 dark:text-blue-500 font-medium">
                    Sign up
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
