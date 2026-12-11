
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { auth } from '../../src/services/firebase/firebase.config';
import {
  forgotPassword,
  logoutUser,
} from '../../src/services/firebase/auth.service';
import { getUserDocument } from '../../src/services/firebase/firestore.service';

const COLORS = {
  background: '#0B0B2F',
  card: '#15153D',
  primary: '#6C4DFF',
  cyan: '#22D3EE',
  text: '#FFFFFF',
  secondary: '#A5A5C7',
  muted: '#77779F',
  border: '#393979',
};

interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  accountStatus: string;
}

function ProfileRow({
  icon,
  title,
  description,
  onPress,
  danger = false,
  disabled = false,
}: {
  icon: string;
  title: string;
  description: string;
  onPress?: () => void;
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      disabled={disabled || !onPress}
      onPress={onPress}
      className="flex-row items-center rounded-2xl border border-[#393979] bg-[#15153D] px-4 py-4 active:opacity-70"
    >
      <View className="mr-4 h-11 w-11 items-center justify-center rounded-xl bg-[#0B0B2F]">
        <Text className="text-xl">{icon}</Text>
      </View>

      <View className="flex-1">
        <Text
          className={`text-sm font-bold ${
            danger ? 'text-red-400' : 'text-white'
          }`}
        >
          {title}
        </Text>

        <Text className="mt-1 text-xs text-[#A5A5C7]">
          {description}
        </Text>
      </View>

      <Text className="text-lg text-[#77779F]">›</Text>
    </Pressable>
  );
}

export default function ProfileScreen() {
  const user = auth.currentUser;

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [resetLoading, setResetLoading] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      if (!user) {
        if (isMounted) {
          setProfile(null);
          setProfileError('No authenticated user found.');
          setProfileLoading(false);
        }
        return;
      }

      try {
        setProfileLoading(true);
        setProfileError(null);

        const data = await getUserDocument(user.uid);

        if (!isMounted) return;

        if (!data) {
          setProfileError('Your profile document could not be found.');
          return;
        }

        setProfile({
          uid: user.uid,
          displayName:
            typeof data.displayName === 'string'
              ? data.displayName
              : 'TRUSTLENS User',
          email:
            typeof data.email === 'string'
              ? data.email
              : user.email || 'No email available',
          photoURL:
            typeof data.photoURL === 'string'
              ? data.photoURL
              : null,
          accountStatus:
            typeof data.accountStatus === 'string'
              ? data.accountStatus
              : 'active',
        });
      } catch (error) {
        if (isMounted) {
          setProfileError(
            error instanceof Error
              ? error.message
              : 'Unable to load your profile.'
          );
        }
      } finally {
        if (isMounted) {
          setProfileLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [user]);

  const displayName = profile?.displayName || 'TRUSTLENS User';
  const email = profile?.email || user?.email || 'No email available';

  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  async function handlePasswordReset() {
    if (!user?.email) {
      Alert.alert(
        'Unavailable',
        'No email address is linked to this account.'
      );
      return;
    }

    try {
      setResetLoading(true);
      await forgotPassword(user.email);

      Alert.alert(
        'Password reset email sent',
        `Check ${user.email} for the password reset link.`
      );
    } catch (error) {
      Alert.alert(
        'Password reset failed',
        error instanceof Error ? error.message : 'Please try again later.'
      );
    } finally {
      setResetLoading(false);
    }
  }

  function confirmLogout() {
    Alert.alert(
      'Sign out',
      'Are you sure you want to sign out of TRUSTLENS?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign out',
          style: 'destructive',
          onPress: handleLogout,
        },
      ]
    );
  }

  async function handleLogout() {
    try {
      setLogoutLoading(true);
      await logoutUser();
      router.replace('/welcome');
    } catch (error) {
      Alert.alert(
        'Sign out failed',
        error instanceof Error ? error.message : 'Please try again.'
      );
    } finally {
      setLogoutLoading(false);
    }
  }

  if (profileLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#0B0B2F]">
        <ActivityIndicator size="large" color={COLORS.cyan} />
        <Text className="mt-4 text-sm text-[#A5A5C7]">
          Loading your profile...
        </Text>
      </View>
    );
  }

  if (profileError || !profile) {
    return (
      <View className="flex-1 items-center justify-center bg-[#0B0B2F] px-6">
        <Text className="text-4xl">⚠️</Text>

        <Text className="mt-4 text-xl font-bold text-white">
          Profile unavailable
        </Text>

        <Text className="mt-2 text-center text-sm leading-6 text-[#A5A5C7]">
          {profileError || 'We could not load your account information.'}
        </Text>

        <Pressable
          onPress={() => router.replace('/')}
          className="mt-6 rounded-xl bg-[#6C4DFF] px-6 py-4"
        >
          <Text className="font-bold text-white">Return to Dashboard</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor:"#0B0B2F" }}>
    <ScrollView
      className="flex-1 bg-[#0B0B2F]"
      contentContainerStyle={{ padding: 24, paddingBottom: 48 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View className="mb-8">
        <Text className="text-xs font-bold tracking-[3px] text-[#22D3EE]">
          ACCOUNT
        </Text>

        <Text className="mt-2 text-3xl font-extrabold text-white">
          My Profile
        </Text>

        <Text className="mt-2 text-sm text-[#A5A5C7]">
          Manage your account and security preferences.
        </Text>
      </View>

      {/* User card */}
      <View className="mb-8 rounded-3xl border border-[#393979] bg-[#15153D] p-5">
        <View className="flex-row items-center">
          <View className="h-16 w-16 items-center justify-center rounded-2xl border border-[#6C4DFF] bg-[#0B0B2F]">
            <Text className="text-2xl font-extrabold text-[#22D3EE]">
              {initials || 'TL'}
            </Text>
          </View>

          <View className="ml-4 flex-1">
            <Text className="text-lg font-bold text-white">
              {displayName}
            </Text>

            <Text className="mt-1 text-xs text-[#A5A5C7]">
              {email}
            </Text>
          </View>
        </View>

        <View className="mt-5 flex-row items-center border-t border-[#393979] pt-4">
          <View
            className={`h-2 w-2 rounded-full ${
              profile.accountStatus === 'active'
                ? 'bg-[#22D3EE]'
                : 'bg-yellow-400'
            }`}
          />

          <Text className="ml-2 text-xs font-semibold uppercase text-[#22D3EE]">
            {profile.accountStatus}
          </Text>

          <View className="flex-1" />

          <Text className="text-xs text-[#77779F]">
            TRUSTLENS MEMBER
          </Text>
        </View>
      </View>

      {/* Account settings */}
      <Text className="mb-3 text-xs font-bold tracking-[2px] text-[#22D3EE]">
        ACCOUNT SETTINGS
      </Text>

      <View className="gap-3">
        <ProfileRow
          icon="👤"
          title="Account information"
          description="View your registered email and account details."
          onPress={() =>
            Alert.alert(
              'Account information',
              `Name: ${displayName}\nEmail: ${email}\nUser ID: ${profile.uid}`
            )
          }
        />

        <ProfileRow
          icon="🔐"
          title="Reset password"
          description="Receive a password reset link by email."
          disabled={resetLoading || !user?.email}
          onPress={handlePasswordReset}
        />

        {resetLoading && (
          <View className="flex-row items-center gap-2 px-2">
            <ActivityIndicator color={COLORS.cyan} size="small" />
            <Text className="text-xs text-[#A5A5C7]">
              Sending reset email...
            </Text>
          </View>
        )}
      </View>

      {/* About */}
      <Text className="mb-3 mt-8 text-xs font-bold tracking-[2px] text-[#22D3EE]">
        ABOUT
      </Text>

      <View className="gap-3">
        <ProfileRow
          icon="🛡️"
          title="About TRUSTLENS"
          description="Your digital safety and threat investigation companion."
          onPress={() =>
            Alert.alert(
              'TRUSTLENS',
              'Analyze suspicious messages, uncover warning signs, and make safer digital decisions.\n\nScan. Verify. Stay Safe.'
            )
          }
        />

        <ProfileRow
          icon="ℹ️"
          title="Application version"
          description="TRUSTLENS MVP · Version 1.0.0"
          onPress={() =>
            Alert.alert(
              'TRUSTLENS',
              'You are using the TRUSTLENS MVP.'
            )
          }
        />
      </View>

      {/* Sign out */}
      <Pressable
        disabled={logoutLoading}
        onPress={confirmLogout}
        className="mt-9 flex-row items-center justify-center rounded-2xl border border-red-500/40 bg-red-500/10 py-5 active:opacity-70"
      >
        {logoutLoading ? (
          <ActivityIndicator color="#F87171" />
        ) : (
          <Text className="text-sm font-bold text-red-400">
            Sign Out
          </Text>
        )}
      </Pressable>

      <Text className="mt-8 text-center text-xs tracking-widest text-[#77779F]">
        BUILT FOR A SAFER DIGITAL WORLD
      </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
