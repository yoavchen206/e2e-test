import React from 'react';
import { View } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import type { ContactContent } from '@resumeapp/shared-types';
import { TextInput } from '../ui/TextInput';

interface ContactSectionProps {
  value: ContactContent;
  onChange: (content: ContactContent) => void;
}

export function ContactSection({ value, onChange }: ContactSectionProps) {
  const { control, handleSubmit } = useForm<ContactContent>({
    defaultValues: value,
  });

  const onFieldChange = (field: keyof ContactContent, text: string) => {
    onChange({ ...value, [field]: text });
  };

  return (
    <View>
      <Controller
        control={control}
        name="fullName"
        render={({ field }) => (
          <TextInput
            label="Full Name"
            placeholder="e.g. Maya Chen"
            value={field.value ?? ''}
            onChangeText={(text) => {
              field.onChange(text);
              onFieldChange('fullName', text);
            }}
            autoCapitalize="words"
            autoCorrect={false}
          />
        )}
      />
      <Controller
        control={control}
        name="headline"
        render={({ field }) => (
          <TextInput
            label="Professional Headline"
            placeholder="e.g. Software Engineering Intern"
            value={field.value ?? ''}
            onChangeText={(text) => {
              field.onChange(text);
              onFieldChange('headline', text);
            }}
            autoCapitalize="words"
          />
        )}
      />
      <Controller
        control={control}
        name="email"
        render={({ field }) => (
          <TextInput
            label="Email"
            placeholder="you@email.com"
            value={field.value ?? ''}
            onChangeText={(text) => {
              field.onChange(text);
              onFieldChange('email', text);
            }}
            keyboardType="email-address"
          />
        )}
      />
      <Controller
        control={control}
        name="phone"
        render={({ field }) => (
          <TextInput
            label="Phone"
            placeholder="+1 (555) 000-0000"
            value={field.value ?? ''}
            onChangeText={(text) => {
              field.onChange(text);
              onFieldChange('phone', text);
            }}
            keyboardType="phone-pad"
          />
        )}
      />
      <Controller
        control={control}
        name="linkedinUrl"
        render={({ field }) => (
          <TextInput
            label="LinkedIn URL"
            placeholder="https://linkedin.com/in/yourname"
            value={field.value ?? ''}
            onChangeText={(text) => {
              field.onChange(text);
              onFieldChange('linkedinUrl', text);
            }}
            keyboardType="url"
          />
        )}
      />
      <Controller
        control={control}
        name="location"
        render={({ field }) => (
          <TextInput
            label="Location"
            placeholder="City, State"
            value={field.value ?? ''}
            onChangeText={(text) => {
              field.onChange(text);
              onFieldChange('location', text);
            }}
            autoCapitalize="words"
          />
        )}
      />
    </View>
  );
}
