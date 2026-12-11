import {
  View,
  Text,
  Image,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';

import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { loginUser, forgotPassword } from '@/src/services/firebase/auth.service';
export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [focusedField, setFocusedField] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  async function handleForgotPassword() {
    if (!email.trim()) {
      Alert.alert('Please enter your email address to reset your password.');
      return;
    }

    try {
      await forgotPassword(email.trim());
      Alert.alert(
        'Password Reset Email Sent',
        'Please check your email for instructions to reset your password.'
      );
    } catch (err: any) {
      console.error('Forgot password error:', err);
      alert(err.message || 'Failed to send password reset email. Please try again.');
    }
  }
  async function handleLogin() {
    if (!email.trim() || !password) {
      Alert.alert('Please enter both email and password.');
      return;
    }

    try {
      setLoading(true);

      const user = await loginUser(email.trim(), password);

      console.log('Logged in:', user.uid);

      router.replace('/(tabs)');
    } catch (err: any) {
      console.error('Login error:', err);

      if (err.code === 'auth/invalid-credential') {
        alert('Incorrect email or password.');
      } else if (err.code === 'auth/too-many-requests') {
        alert('Too many attempts. Please try again later.');
      } else {
        alert(err.message || 'Login failed. Please try again.');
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
        contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingBottom: 30 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {/* Logo */}
        <View className="mt-12 items-center">
          <Image
            source={require('../../assets/logo.png')}
            className="h-28 w-28"
            resizeMode="contain"
          />

          <Text className="mt-2 text-4xl font-bold text-white">
            TRUST<Text className="text-[#6C4DFF]">LENS</Text>
          </Text>

          <Text className="mt-1 tracking-widest text-gray-400">Scan. Verify. Stay Safe.</Text>
        </View>

        {/* Welcome */}
        <View className="mt-12">
          <Text className="text-3xl font-bold text-white">Welcome Back 👋</Text>

          <Text className="mt-2 text-base text-gray-400">
            Sign in to continue your security journey.
          </Text>
        </View>

        {/* Form */}
        <View className="mt-9 gap-6">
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
                placeholder="Enter your password"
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
        </View>

        {/* Remember me + Forgot password */}
        <View className="mt-6 flex-row items-center justify-between">
          <Pressable
            onPress={() => setRememberMe(!rememberMe)}
            className="flex-row items-center gap-2">
            <View
              className={`h-5 w-5 items-center justify-center rounded-md border ${
                rememberMe ? 'border-[#6C4DFF] bg-[#6C4DFF]' : 'border-[#7777A5]'
              }`}>
              {rememberMe && <Text className="text-xs font-bold text-white">✓</Text>}
            </View>

            <Text className="text-sm text-gray-300">Remember me</Text>
          </Pressable>

          <Pressable onPress={handleForgotPassword}>
            <Text className="text-sm font-medium text-[#22D3EE]">Forgot Password?</Text>
          </Pressable>
        </View>

        {/* Sign in */}
        <Pressable
          onPress={handleLogin}
          disabled={loading}
          className="mt-9 items-center rounded-xl bg-[#6C4DFF] py-5 active:opacity-80">
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text className="text-lg font-bold text-white">Sign In →</Text>
          )}
        </Pressable>
        {/* Divider */}
        <View className="mt-9 flex-row items-center">
          <View className="h-[1px] flex-1 bg-[#393979]" />
          <Text className="mx-4 text-gray-400">OR</Text>
          <View className="h-[1px] flex-1 bg-[#393979]" />
        </View>

        {/* Signup */}
        <View className="mt-10 flex-row items-center justify-center">
          <Text className="text-gray-400">{"Don't have an account? "}</Text>

          <Pressable onPress={() => router.push('/(auth)/register')}>
            <Text className="font-bold text-[#22D3EE]">Sign Up</Text>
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
