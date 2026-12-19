import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FormSection, FormTextField, UploadField } from '@/components/owner-form-fields';
import { pickFormDocument, pickFormPhoto } from '@/utils/form-file-picker';
import { addDriverRecord } from '@/utils/owner-records';
import type { DriverRecord } from '@/utils/owner-records';

const COLORS = {
  background: '#071B45',
  surface: '#102957',
  text: '#F7F9FF',
  muted: '#B7C7E4',
  orange: '#F5A33B',
  green: '#34B77A',
};

type DriverAttachmentKey = 'profilePhoto' | 'licensePhoto' | 'identityDocument' | 'criminalRecord';

const EMPTY_DRIVER: DriverRecord = {
  lastName: '',
  firstName: '',
  birthDate: '',
  phone: '',
  address: '',
  licenseNumber: '',
  licenseExpiry: '',
  profilePhoto: null,
  licensePhoto: null,
  identityDocument: null,
  criminalRecord: null,
  experience: '',
  languages: ['Français'],
};

const AVAILABLE_LANGUAGES = ['Français', 'Anglais', 'Swahili', 'Lingala', 'Arabe'];

export default function DriverFormScreen() {
  const [form, setForm] = useState<DriverRecord>(EMPTY_DRIVER);
  const [feedback, setFeedback] = useState('');

  const updateField = <K extends keyof DriverRecord>(key: K, value: DriverRecord[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const choosePhoto = async (key: 'profilePhoto' | 'licensePhoto') => {
    try {
      const file = await pickFormPhoto();
      if (!file) return;
      if (file.size !== undefined && file.size > 5 * 1024 * 1024) {
        setFeedback('La photo dépasse la limite de 5 Mo.');
        return;
      }

      updateField(key, file);
      setFeedback('');
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Impossible d’ouvrir la galerie photo.');
    }
  };

  const chooseDocument = async (key: Exclude<DriverAttachmentKey, 'profilePhoto' | 'licensePhoto'>) => {
    try {
      const file = await pickFormDocument();
      if (!file) return;
      if (file.size !== undefined && file.size > 5 * 1024 * 1024) {
        setFeedback('Le fichier dépasse la limite de 5 Mo.');
        return;
      }

      updateField(key, file);
      setFeedback('');
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Impossible d’ouvrir les documents.');
    }
  };

  const toggleLanguage = (language: string) => {
    setForm((current) => ({
      ...current,
      languages: current.languages.includes(language)
        ? current.languages.filter((item) => item !== language)
        : [...current.languages, language],
    }));
  };

  const saveDriver = () => {
    if (
      !form.lastName.trim() ||
      !form.firstName.trim() ||
      !form.phone.trim() ||
      !form.licenseNumber.trim()
    ) {
      setFeedback('Renseignez le nom, le prénom, le téléphone et le numéro de permis.');
      return;
    }

    addDriverRecord(form);
    router.back();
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
            <FormHeader title="Enregistrer un chauffeur" />

            <View style={styles.intro}>
              <Text style={styles.eyebrow}>ESPACE PROPRIÉTAIRE · ÉTAPE 1</Text>
              <Text style={styles.pageTitle}>Profil du chauffeur</Text>
              <Text style={styles.subtitle}>
                Ajoutez ses coordonnées, son permis et les documents requis.
              </Text>
            </View>

            <View style={styles.formCard}>
              <View style={styles.profilePhoto}>
                {form.profilePhoto ? (
                  <Image
                    accessibilityLabel="Photo de profil du chauffeur"
                    contentFit="cover"
                    source={{ uri: form.profilePhoto.uri }}
                    style={styles.profileImage}
                  />
                ) : (
                  <Text style={styles.profilePlaceholder}>+</Text>
                )}
              </View>
              <UploadField
                label="Photo de profil"
                hint="JPG ou PNG · 5 Mo maximum"
                tone="green"
                fileName={form.profilePhoto?.name ?? null}
                onPress={() => void choosePhoto('profilePhoto')}
              />

              <FormSection title="Informations personnelles">
                <View style={styles.fieldRow}>
                  <FormTextField
                    half
                    label="Nom *"
                    placeholder="Nom"
                    value={form.lastName}
                    onChangeText={(value) => updateField('lastName', value)}
                  />
                  <FormTextField
                    half
                    label="Prénom *"
                    placeholder="Prénom"
                    value={form.firstName}
                    onChangeText={(value) => updateField('firstName', value)}
                  />
                  <FormTextField
                    half
                    label="Date de naissance"
                    placeholder="JJ/MM/AAAA"
                    value={form.birthDate}
                    onChangeText={(value) => updateField('birthDate', value)}
                  />
                  <FormTextField
                    label="Téléphone WhatsApp *"
                    placeholder="+243 ..."
                    keyboardType="phone-pad"
                    value={form.phone}
                    onChangeText={(value) => updateField('phone', value)}
                  />
                  <FormTextField
                    label="Adresse"
                    placeholder="Adresse du chauffeur"
                    value={form.address}
                    onChangeText={(value) => updateField('address', value)}
                  />
                </View>
              </FormSection>

              <FormSection title="Permis de conduire">
                <View style={styles.fieldRow}>
                  <FormTextField
                    label="Numéro du permis *"
                    placeholder="Numéro du permis"
                    autoCapitalize="characters"
                    value={form.licenseNumber}
                    onChangeText={(value) => updateField('licenseNumber', value)}
                  />
                  <FormTextField
                    label="Date d’expiration"
                    placeholder="JJ/MM/AAAA"
                    value={form.licenseExpiry}
                    onChangeText={(value) => updateField('licenseExpiry', value)}
                  />
                </View>
                <UploadField
                  label="Photo du permis"
                  hint="JPG ou PNG · 5 Mo maximum"
                  fileName={form.licensePhoto?.name ?? null}
                  onPress={() => void choosePhoto('licensePhoto')}
                />
              </FormSection>

              <FormSection title="Documents">
                <UploadField
                  label="Carte d’identité"
                  hint="Recto et verso · PDF ou image"
                  tone="green"
                  fileName={form.identityDocument?.name ?? null}
                  onPress={() => void chooseDocument('identityDocument')}
                />
                <UploadField
                  label="Casier judiciaire"
                  hint="PDF ou image · document récent"
                  fileName={form.criminalRecord?.name ?? null}
                  onPress={() => void chooseDocument('criminalRecord')}
                />
              </FormSection>

              <FormSection title="Profil professionnel">
                <FormTextField
                  label="Expérience"
                  placeholder="Ex. 5 ans dans le transport de personnes"
                  multiline
                  value={form.experience}
                  onChangeText={(value) => updateField('experience', value)}
                />
                <View style={styles.languageSection}>
                  <Text style={styles.languageTitle}>Langues parlées</Text>
                  <View style={styles.languageOptions}>
                    {AVAILABLE_LANGUAGES.map((language) => {
                      const selected = form.languages.includes(language);
                      return (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityState={{ selected }}
                          key={language}
                          onPress={() => toggleLanguage(language)}
                          style={[styles.languageChip, selected && styles.languageChipSelected]}>
                          <Text
                            style={[
                              styles.languageText,
                              selected && styles.languageTextSelected,
                            ]}>
                            {language} {selected ? '✓' : '+'}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              </FormSection>

              {feedback ? <Text style={styles.feedback}>{feedback}</Text> : null}
              <Text style={styles.demoNotice}>
                Les informations et pièces jointes restent dans cette session de démonstration.
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={saveDriver}
                style={({ pressed }) => [styles.submitButton, pressed && styles.pressed]}>
                <Text style={styles.submitButtonText}>Enregistrer le chauffeur</Text>
                <Text style={styles.submitArrow}>›</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function FormHeader({ title }: { title: string }) {
  return (
    <View style={styles.topBar}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Retour au tableau de bord"
        onPress={() => router.back()}
        style={styles.backButton}>
        <Text style={styles.backArrow}>‹</Text>
      </Pressable>
      <Text style={styles.topBarTitle}>{title}</Text>
      <View style={styles.headerSpacer} />
    </View>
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
    paddingHorizontal: 18,
    paddingBottom: 32,
  },
  content: {
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
  },
  topBar: {
    minHeight: 55,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: COLORS.surface,
  },
  backArrow: {
    color: COLORS.text,
    fontSize: 28,
    lineHeight: 31,
  },
  topBarTitle: {
    flex: 1,
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
    paddingHorizontal: 6,
  },
  headerSpacer: {
    width: 42,
  },
  intro: {
    marginTop: 22,
    marginBottom: 18,
  },
  eyebrow: {
    color: COLORS.green,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  pageTitle: {
    color: COLORS.text,
    fontSize: 25,
    lineHeight: 32,
    fontWeight: '800',
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 6,
  },
  formCard: {
    padding: 17,
    borderRadius: 22,
    backgroundColor: '#0D244B',
    borderWidth: 1,
    borderColor: '#28436E',
    gap: 12,
  },
  profilePhoto: {
    width: 84,
    height: 84,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: 42,
    backgroundColor: '#E8EDF4',
    borderWidth: 3,
    borderColor: '#D5DCE8',
    marginBottom: 2,
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },
  profilePlaceholder: {
    color: COLORS.orange,
    fontSize: 34,
    fontWeight: '400',
  },
  fieldRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  languageSection: {
    gap: 9,
  },
  languageTitle: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '700',
  },
  languageOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  languageChip: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#47BC82',
    backgroundColor: COLORS.surface,
  },
  languageChipSelected: {
    backgroundColor: COLORS.green,
  },
  languageText: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: '700',
  },
  languageTextSelected: {
    color: '#062B29',
  },
  feedback: {
    color: '#FFD18D',
    fontSize: 12,
    lineHeight: 18,
  },
  demoNotice: {
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 16,
  },
  submitButton: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    backgroundColor: COLORS.green,
  },
  submitButtonText: {
    color: '#062B29',
    fontSize: 15,
    fontWeight: '800',
  },
  submitArrow: {
    position: 'absolute',
    right: 17,
    color: '#062B29',
    fontSize: 24,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.8,
  },
});
