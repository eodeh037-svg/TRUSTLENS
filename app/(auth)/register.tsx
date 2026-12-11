import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';

import { useRouter } from 'expo-router';
import { registerUser } from '@/src/services/firebase/auth.service';

export default function RegisterScreen() {
  const router = useRouter();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [focusedField, setFocusedField] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    if (!displayName.trim() || !email.trim() || !password || !confirmPassword) {
      Alert.alert('Missing information', 'Please complete all fields.');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Weak password', 'Your password must contain at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Password mismatch', 'Your passwords do not match.');
      return;
    }

    try {
      setLoading(true);

      const user = await registerUser(email.trim(), password, displayName.trim());

      console.log('Account created:', user.uid);

      router.replace('/(tabs)');
    } catch (error: any) {
      console.error('Registration error:', error);

      if (error.code === 'auth/email-already-in-use') {
        Alert.alert('Account exists', 'An account with this email already exists.');
      } else if (error.code === 'auth/invalid-email') {
        Alert.alert('Invalid email', 'Please enter a valid email address.');
      } else if (error.code === 'auth/weak-password') {
        Alert.alert('Weak password', 'Please choose a stronger password.');
      } else {
        Alert.alert('Registration failed', 'Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-[#0B0B2F]"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: 24,
          paddingBottom: 35,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {/* Logo */}
        <View className="mt-10 items-center">
          <Image
            source={require('../../assets/logo.png')}
            className="h-24 w-24"
            resizeMode="contain"
          />

          <Text className="mt-2 text-3xl font-bold text-white">
            TRUST<Text className="text-[#6C4DFF]">LENS</Text>
          </Text>

          <Text className="mt-1 tracking-widest text-gray-400">Scan. Verify. Stay Safe.</Text>
        </View>

        {/* Welcome */}
        <View className="mt-9">
          <Text className="text-3xl font-bold text-white">Create Account ✨</Text>

          <Text className="mt-2 text-base text-gray-400">
            Join TRUSTLENS and take control of your digital safety.
          </Text>
        </View>

        {/* Form */}
        <View className="mt-8 gap-5">
          {/* Display Name */}
          <View>
            <Text className="mb-3 font-medium text-gray-300">Full Name</Text>

            <TextInput
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="Enter your full name"
              placeholderTextColor="#A5A5C7"
              autoCapitalize="words"
              onFocus={() => setFocusedField('name')}
              onBlur={() => setFocusedField('')}
              className={`rounded-xl border bg-[#15153D] px-5 py-4 text-base text-white ${
                focusedField === 'name' ? 'border-[#6C4DFF]' : 'border-[#393979]'
              }`}
            />
          </View>

          {/* Email */}
          <View>
            <Text className="mb-3 font-medium text-gray-300">Email Address</Text>

            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              placeholderTextColor="#A5A5C7"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              onFocus={() => setFocusedField('email')}
              onBlur={() => setFocusedField('')}
              className={`rounded-xl border bg-[#15153D] px-5 py-4 text-base text-white ${
                focusedField === 'email' ? 'border-[#6C4DFF]' : 'border-[#393979]'
              }`}
            />
          </View>

          {/* Password */}
          <View>
            <Text className="mb-3 font-medium text-gray-300">Password</Text>

            <View
              className={`flex-row items-center rounded-xl border bg-[#15153D] px-5 ${
                focusedField === 'password' ? 'border-[#6C4DFF]' : 'border-[#393979]'
              }`}>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Create a password"
                placeholderTextColor="#A5A5C7"
                secureTextEntry={!showPassword}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField('')}
                className="flex-1 py-4 text-base text-white"
              />

              <Pressable onPress={() => setShowPassword(!showPassword)}>
                <Text className="font-medium text-[#A5A5C7]">{showPassword ? 'Hide' : 'Show'}</Text>
              </Pressable>
            </View>
          </View>

          {/* Confirm Password */}
          <View>
            <Text className="mb-3 font-medium text-gray-300">Confirm Password</Text>

            <View
              className={`flex-row items-center rounded-xl border bg-[#15153D] px-5 ${
                focusedField === 'confirmPassword' ? 'border-[#6C4DFF]' : 'border-[#393979]'
              }`}>
              <TextInput
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Confirm your password"
                placeholderTextColor="#A5A5C7"
                secureTextEntry={!showConfirmPassword}
                onFocus={() => setFocusedField('confirmPassword')}
                onBlur={() => setFocusedField('')}
                className="flex-1 py-4 text-base text-white"
              />

              <Pressable onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                <Text className="font-medium text-[#A5A5C7]">
                  {showConfirmPassword ? 'Hide' : 'Show'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>

        <Pressable
          onPress={handleRegister}
          disabled={loading}
          className="mt-9 items-center rounded-xl bg-[#6C4DFF] py-5 active:opacity-80">
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text className="text-lg font-bold text-white">Create Account →</Text>
          )}
        </Pressable>

        {/* Login */}
        <View className="mt-8 flex-row items-center justify-center">
          <Text className="text-gray-400">Already have an account? </Text>

          <Pressable onPress={() => router.replace('/login')}>
            <Text className="font-bold text-[#22D3EE]">Sign In</Text>
          </Pressable>
        </View>

        {/* Footer */}
        <Text className="mt-10 text-center text-xs text-gray-500">
          Your digital safety starts here.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
