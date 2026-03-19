import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useForm, Controller } from 'react-hook-form';
import { Button, TextInput } from '../../components/ui';
import { useAuthStore } from '../../stores/authStore';
import { Colors, Spacing, Typography } from '../../constants/theme';

interface SignUpForm {
  displayName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export default function SignUpScreen() {
  const { signUpWithEmail, isLoading } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SignUpForm>({
    defaultValues: { displayName: '', email: '', password: '', confirmPassword: '' },
  });

  const password = watch('password');

  const onSubmit = async (data: SignUpForm) => {
    try {
      await signUpWithEmail(data.email, data.password, data.displayName);
      Alert.alert(
        'Check your email',
        'We sent you a confirmation link. Click it to activate your account, then sign in.',
        [{ text: 'OK', onPress: () => router.replace('/(auth)/sign-in') }],
      );
    } catch (err) {
      Alert.alert('Sign Up Failed', err instanceof Error ? err.message : 'Something went wrong.');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={Colors.text.primary} />
          </TouchableOpacity>

          <View style={styles.heading}>
            <Text style={styles.title}>Create account</Text>
            <Text style={styles.subtitle}>Start building your professional resume today</Text>
          </View>

          <View style={styles.form}>
            <Controller
              control={control}
              name="displayName"
              rules={{ required: 'Name is required' }}
              render={({ field }) => (
                <TextInput
                  label="Full Name"
                  placeholder="Your full name"
                  value={field.value}
                  onChangeText={field.onChange}
                  autoCapitalize="words"
                  error={errors.displayName?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="email"
              rules={{
                required: 'Email is required',
                pattern: { value: /^[^@\s]+@[^@\s]+\.[^@\s]+$/, message: 'Invalid email' },
              }}
              render={({ field }) => (
                <TextInput
                  label="Email"
                  placeholder="you@email.com"
                  value={field.value}
                  onChangeText={field.onChange}
                  keyboardType="email-address"
                  error={errors.email?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="password"
              rules={{
                required: 'Password is required',
                minLength: { value: 8, message: 'Min 8 characters' },
              }}
              render={({ field }) => (
                <TextInput
                  label="Password"
                  placeholder="At least 8 characters"
                  value={field.value}
                  onChangeText={field.onChange}
                  secureTextEntry={!showPassword}
                  error={errors.password?.message}
                  rightIcon={
                    <TouchableOpacity onPress={() => setShowPassword((v) => !v)}>
                      <Ionicons
                        name={showPassword ? 'eye-off' : 'eye'}
                        size={20}
                        color={Colors.text.tertiary}
                      />
                    </TouchableOpacity>
                  }
                />
              )}
            />

            <Controller
              control={control}
              name="confirmPassword"
              rules={{
                required: 'Please confirm your password',
                validate: (val) => val === password || 'Passwords do not match',
              }}
              render={({ field }) => (
                <TextInput
                  label="Confirm Password"
                  placeholder="Repeat your password"
                  value={field.value}
                  onChangeText={field.onChange}
                  secureTextEntry={!showPassword}
                  error={errors.confirmPassword?.message}
                />
              )}
            />

            <Button
              title="Create Account"
              onPress={handleSubmit(onSubmit)}
              isLoading={isLoading}
              fullWidth
              size="lg"
              style={styles.submitBtn}
            />
          </View>

          <Text style={styles.legal}>
            By creating an account you agree to our Terms of Service and Privacy Policy.
          </Text>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.replace('/(auth)/sign-in')}>
              <Text style={styles.footerLink}>Sign in</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:      { flex: 1, backgroundColor: Colors.surface.DEFAULT },
  flex:      { flex: 1 },
  container: { flexGrow: 1, paddingHorizontal: Spacing['2xl'], paddingVertical: Spacing['2xl'] },
  backBtn:   { marginBottom: Spacing['2xl'] },
  heading:   { marginBottom: Spacing['2xl'] },
  title: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize['3xl'],
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.base,
    color: Colors.text.secondary,
  },
  form:      { gap: Spacing.xs },
  submitBtn: { marginTop: Spacing.md },
  legal: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
    textAlign: 'center',
    marginTop: Spacing.lg,
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: Spacing.lg,
  },
  footerText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.base,
    color: Colors.text.secondary,
  },
  footerLink: {
    fontFamily: Typography.fontFamily.semiBold,
    fontSize: Typography.fontSize.base,
    color: Colors.primary[600],
  },
});
