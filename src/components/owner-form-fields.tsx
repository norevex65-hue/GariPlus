import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';
import type { ReactNode } from 'react';

const COLORS = {
  surface: '#102957',
  border: '#28436E',
  text: '#F7F9FF',
  muted: '#B7C7E4',
  orange: '#F5A33B',
};

type FormSectionProps = {
  children?: ReactNode;
  title: string;
};

export function FormSection({ children, title }: FormSectionProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

type FormTextFieldProps = {
  half?: boolean;
  label: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  value: string;
} & Pick<TextInputProps, 'keyboardType' | 'multiline' | 'autoCapitalize'>;

export function FormTextField({
  autoCapitalize,
  half = false,
  keyboardType,
  label,
  multiline = false,
  onChangeText,
  placeholder,
  value,
}: FormTextFieldProps) {
  return (
    <View style={[styles.field, half && styles.halfField]}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        autoCapitalize={autoCapitalize}
        keyboardType={keyboardType}
        multiline={multiline}
        onChangeText={onChangeText}
        placeholder={placeholder ?? label}
        placeholderTextColor="#8093B5"
        style={[styles.input, multiline && styles.multilineInput]}
        value={value}
      />
    </View>
  );
}

type FormSelectProps = {
  label: string;
  onChange: (value: string) => void;
  options: readonly string[];
  value: string;
};

export function FormSelect({ label, onChange, options, value }: FormSelectProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.options}>
        {options.map((option) => {
          const selected = value === option;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected }}
              key={option}
              onPress={() => onChange(option)}
              style={[styles.option, selected && styles.optionSelected]}>
              <Text style={[styles.optionText, selected && styles.optionTextSelected]}>
                {option}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

type UploadFieldProps = {
  fileName: string | null;
  hint: string;
  label: string;
  onPress: () => void;
  tone?: 'orange' | 'green';
};

export function UploadField({
  fileName,
  hint,
  label,
  onPress,
  tone = 'orange',
}: UploadFieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${fileName ? 'Remplacer' : 'Ajouter'} ${label.toLowerCase()}`}
        onPress={onPress}
        style={({ pressed }) => [
          styles.upload,
          tone === 'green' && styles.uploadGreen,
          pressed && styles.pressed,
        ]}>
        <Text style={[styles.uploadIcon, tone === 'green' && styles.uploadIconGreen]}>
          {fileName ? '✓' : '+'}
        </Text>
        <View style={styles.uploadText}>
          <Text style={styles.uploadName}>{fileName ?? `Ajouter ${label.toLowerCase()}`}</Text>
          <Text style={styles.uploadHint}>{fileName ? 'Appuyez pour remplacer' : hint}</Text>
        </View>
        <Text style={styles.uploadArrow}>›</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 12,
    marginBottom: 22,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 1,
  },
  field: {
    flexGrow: 0,
    flexBasis: '100%',
    minWidth: 0,
    gap: 7,
  },
  halfField: {
    flexBasis: '46%',
  },
  label: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '700',
  },
  input: {
    minHeight: 48,
    paddingHorizontal: 13,
    borderRadius: 12,
    backgroundColor: '#F4F7FD',
    color: '#19345F',
    fontSize: 14,
  },
  multilineInput: {
    minHeight: 92,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  option: {
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  optionSelected: {
    backgroundColor: COLORS.orange,
    borderColor: COLORS.orange,
  },
  optionText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '600',
  },
  optionTextSelected: {
    color: '#19345F',
    fontWeight: '800',
  },
  upload: {
    minHeight: 66,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 13,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.orange,
    backgroundColor: '#173254',
  },
  uploadGreen: {
    borderColor: '#47BC82',
  },
  uploadIcon: {
    width: 35,
    height: 35,
    lineHeight: 34,
    borderRadius: 11,
    overflow: 'hidden',
    backgroundColor: '#493E29',
    color: COLORS.orange,
    fontSize: 22,
    fontWeight: '600',
    textAlign: 'center',
    marginRight: 11,
  },
  uploadIconGreen: {
    color: '#47BC82',
    backgroundColor: '#153F45',
  },
  uploadText: {
    flex: 1,
  },
  uploadName: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '700',
  },
  uploadHint: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 3,
  },
  uploadArrow: {
    color: COLORS.muted,
    fontSize: 23,
    marginLeft: 8,
  },
  pressed: {
    opacity: 0.75,
  },
});
