import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, Text, View } from 'react-native';
import { useAuth } from '../../hooks/useAuth';

export default function MainHome() {
  const { user, signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.replace('/(auth)/login');
  };

  return (
    <LinearGradient
      colors={['#f0f9ff', '#e0f2fe', '#bae6fd']}
      style={{ flex: 1 }}
    >
      <View className="flex-1 px-6 pt-16 pb-10 dark:bg-zinc-950">
        <StatusBar style="auto" />

        <View className="flex-1 justify-center items-center">
          <View className="bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl rounded-3xl p-8 w-full max-w-md items-center border border-white/60 shadow-2xl">
            <Text className="text-4xl mb-2">🏠</Text>
            <Text className="text-3xl font-semibold text-zinc-900 dark:text-white text-center">
              Welcome Home
            </Text>

            <Text className="text-zinc-500 dark:text-zinc-400 mt-2 text-center">
              {user?.email ? `Signed in as ${user.email}` : 'You are now authenticated'}
            </Text>

            <View className="mt-8 w-full">
              <Pressable
                onPress={handleSignOut}
                className="bg-zinc-900 dark:bg-white py-4 rounded-2xl active:opacity-90"
                style={{ borderCurve: 'continuous' }}
              >
                <Text className="text-white dark:text-black text-center font-semibold text-lg">
                  Sign Out
                </Text>
              </Pressable>
            </View>

            <Text className="mt-6 text-[11px] text-zinc-400 dark:text-zinc-500 text-center">
              This is a placeholder for your main app screens.{'\n'}
              Replace this with your real main app (tabs, dashboard, etc).
            </Text>
          </View>
        </View>
      </View>
    </LinearGradient>
  );
}
