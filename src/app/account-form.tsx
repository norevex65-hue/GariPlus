import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const COLORS = {
  background: '#071B45',
  surface: '#102957',
  text: '#F7F9FF',
  muted: '#B7C7E4',
  green: '#34B77A',
};

type AccountMode = 'register' | 'login';
type UserRole = 'owner' | 'driver' | 'client';

export default function AccountFormScreen() {
  const { mode: routeMode, role: routeRole, vehicle } = useLocalSearchParams<{
    mode?: string;
    role?: string;
    vehicle?: string;
  }>();
  const mode: AccountMode = routeMode === 'login' ? 'login' : 'register';
  const role: UserRole | null =
    routeRole === 'owner' || routeRole === 'driver' || routeRole === 'client'
      ? routeRole
      : null;
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [message, setMessage] = useState('');
  const roleLabel =
    role === 'owner' ? 'propriétaire' : role === 'driver' ? 'chauffeur' : 'client';

  const submit = () => {
    if (!role) {
      router.replace({ pathname: '/login', params: { mode } });
      return;
    }

    if (role === 'client') {
      setMessage(
        'Mode démonstration : votre compte et cette demande ne sont pas enregistrés. La réservation en ligne sera disponible ultérieurement.',
      );
      return;
    }

    router.replace({ pathname: '/dashboard', params: { role } });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={role === 'client' ? 'Retour au catalogue des véhicules' : undefined}
              onPress={() => router.back()}
              style={styles.backButton}>
              <Text style={styles.backArrow}>‹</Text>
              <Text style={styles.backLabel}>
                {role === 'client' ? 'Retour au catalogue' : 'Retour aux profils'}
              </Text>
            </Pressable>

            <View style={styles.logoTile}>
              <Image
                source={require('@/assets/images/gariplus-logo.png')}
                contentFit="contain"
                style={styles.logo}
                accessibilityLabel="Logo GariPlus"
              />
            </View>

            <Text style={styles.eyebrow}>
              {role
                ? `ESPACE ${role === 'owner' ? 'PROPRIÉTAIRE' : role === 'driver' ? 'CHAUFFEUR' : 'CLIENT'}`
                : 'ESPACE GARIPLUS'}
            </Text>
            <Text style={styles.title}>
              {mode === 'register' ? 'Créer mon compte' : 'Se connecter'}
            </Text>
            <Text style={styles.subtitle}>
              {role
                ? `Saisissez vos informations pour ${mode === 'register' ? 'créer' : 'ouvrir'} votre espace ${roleLabel}.`
                : 'Le profil sélectionné est introuvable. Revenez en arrière pour le choisir.'}
            </Text>
            {vehicle ? (
              <Text style={styles.vehicleNotice}>
                Véhicule sélectionné : {vehicle}. Connectez-vous ou créez un compte pour continuer.
              </Text>
            ) : null}

            {role ? (
              <View style={styles.formCard}>
                {mode === 'register' ? (
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Nom complet</Text>
                    <TextInput
                      accessibilityLabel="Nom complet"
                      autoComplete="name"
                      onChangeText={setFullName}
                      placeholder="Votre nom complet"
                      placeholderTextColor="#8093B5"
                      style={styles.input}
                      value={fullName}
                    />
                  </View>
                ) : null}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Numéro de téléphone</Text>
                  <View style={styles.phoneInput}>
                    <Text style={styles.countryCode}>+243</Text>
                    <TextInput
                      accessibilityLabel="Numéro de téléphone"
                      autoComplete="tel-national"
                      keyboardType="phone-pad"
                      onChangeText={setPhoneNumber}
                      placeholder="Votre numéro"
                      placeholderTextColor="#8093B5"
                      returnKeyType="done"
                      style={styles.phoneNumber}
                      value={phoneNumber}
                    />
                  </View>
                </View>
                <Pressable
                  accessibilityRole="button"
                  onPress={submit}
                  style={({ pressed }) => [styles.submitButton, pressed && styles.pressed]}>
                  <Text style={styles.submitButtonText}>
                    {mode === 'register' ? 'Créer mon compte' : 'Se connecter'}
                  </Text>
                  <Text style={styles.submitArrow}>›</Text>
                </Pressable>
                {message ? <Text style={styles.successMessage}>{message}</Text> : null}
              </View>
            ) : (
              <Pressable
                accessibilityRole="button"
                onPress={() => router.replace({ pathname: '/login', params: { mode } })}
                style={styles.submitButton}>
                <Text style={styles.submitButtonText}>Choisir mon profil</Text>
              </Pressable>
            )}

            <Pressable
              accessibilityRole="button"
              onPress={() =>
                router.replace({
                  pathname: '/account-form',
                  params: {
                    mode: mode === 'register' ? 'login' : 'register',
                    role: role ?? '',
                    ...(vehicle ? { vehicle } : {}),
                  },
                })
              }
              style={styles.switchMode}>
              <Text style={styles.switchModeText}>
                {mode === 'register' ? 'Vous avez déjà un compte ? Se connecter' : 'Pas encore de compte ? Créer un compte'}
              </Text>
            </Pressable>

            <Text style={styles.note}>
              Mode démonstration : aucun numéro n’est vérifié et ces informations ne sont pas
              enregistrées.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboard: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  content: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    alignItems: 'center',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginBottom: 18,
  },
  backArrow: {
    color: COLORS.text,
    fontSize: 28,
    lineHeight: 31,
    marginRight: 8,
  },
  backLabel: {
    color: COLORS.muted,
    fontSize: 13,
    fontWeight: '600',
  },
  logoTile: {
    width: 138,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 23,
    marginBottom: 22,
  },
  logo: {
    width: 126,
    height: 90,
  },
  eyebrow: {
    color: COLORS.green,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 9,
  },
  title: {
    color: COLORS.text,
    fontSize: 27,
    lineHeight: 34,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 23,
  },
  formCard: {
    width: '100%',
    padding: 18,
    gap: 16,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: '#28436E',
  },
  inputGroup: {
    gap: 8,
  },
  inputLabel: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '700',
  },
  input: {
    minHeight: 50,
    paddingHorizontal: 14,
    borderRadius: 13,
    backgroundColor: '#F4F7FD',
    color: '#19345F',
    fontSize: 14,
  },
  phoneInput: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderRadius: 13,
    backgroundColor: '#F4F7FD',
  },
  countryCode: {
    color: '#19345F',
    fontSize: 14,
    fontWeight: '700',
    paddingRight: 12,
    marginRight: 12,
    borderRightWidth: 1,
    borderRightColor: '#D5DCE8',
  },
  phoneNumber: {
    flex: 1,
    minHeight: 50,
    color: '#19345F',
    fontSize: 14,
  },
  submitButton: {
    width: '100%',
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: COLORS.green,
  },
  submitButtonText: {
    color: '#062B29',
    fontSize: 15,
    fontWeight: '800',
  },
  submitArrow: {
    position: 'absolute',
    right: 18,
    color: '#062B29',
    fontSize: 23,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.8,
  },
  switchMode: {
    padding: 12,
    marginTop: 12,
  },
  switchModeText: {
    color: COLORS.green,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  note: {
    color: '#93A7C9',
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
    maxWidth: 320,
    marginTop: 10,
  },
  vehicleNotice: {
    width: '100%',
    color: COLORS.green,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginBottom: 14,
  },
  successMessage: {
    color: COLORS.green,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 14,
    textAlign: 'center',
  },
});
