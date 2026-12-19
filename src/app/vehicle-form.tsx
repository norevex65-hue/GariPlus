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

import { FormSection, FormSelect, FormTextField, UploadField } from '@/components/owner-form-fields';
import { pickFormDocument, pickFormPhoto } from '@/utils/form-file-picker';
import { addVehicleRecord } from '@/utils/owner-records';
import type { VehicleRecord } from '@/utils/owner-records';

const COLORS = {
  background: '#071B45',
  surface: '#102957',
  text: '#F7F9FF',
  muted: '#B7C7E4',
  orange: '#F5A33B',
  green: '#34B77A',
};

type VehicleAttachmentKey = 'photo' | 'registrationDocument' | 'insuranceDocument';

const EMPTY_VEHICLE: VehicleRecord = {
  make: '',
  model: '',
  year: '',
  plate: '',
  color: '',
  seats: '',
  fuel: '',
  vin: '',
  insuranceExpiry: '',
  inspectionExpiry: '',
  mileage: '',
  photo: null,
  registrationDocument: null,
  insuranceDocument: null,
};

export default function VehicleFormScreen() {
  const [form, setForm] = useState<VehicleRecord>(EMPTY_VEHICLE);
  const [feedback, setFeedback] = useState('');

  const updateField = <K extends keyof VehicleRecord>(key: K, value: VehicleRecord[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const choosePhoto = async (key: 'photo') => {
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

  const chooseDocument = async (key: Exclude<VehicleAttachmentKey, 'photo'>) => {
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

  const saveVehicle = () => {
    if (!form.make.trim() || !form.model.trim() || !form.plate.trim()) {
      setFeedback('Renseignez au minimum la marque, le modèle et la plaque.');
      return;
    }

    addVehicleRecord(form);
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
            <FormHeader title="Enregistrer un véhicule" />

            <View style={styles.intro}>
              <Text style={styles.eyebrow}>ESPACE PROPRIÉTAIRE · ÉTAPE 1</Text>
              <Text style={styles.pageTitle}>Informations du véhicule</Text>
              <Text style={styles.subtitle}>
                Ajoutez les détails du véhicule et ses documents pour compléter votre flotte.
              </Text>
            </View>

            <View style={styles.formCard}>
              <FormSection title="Identification">
                <View style={styles.fieldRow}>
                  <FormTextField
                    half
                    label="Marque *"
                    placeholder="Ex. Toyota"
                    value={form.make}
                    onChangeText={(value) => updateField('make', value)}
                  />
                  <FormTextField
                    half
                    label="Modèle *"
                    placeholder="Ex. Corolla"
                    value={form.model}
                    onChangeText={(value) => updateField('model', value)}
                  />
                  <FormTextField
                    half
                    label="Année"
                    placeholder="Ex. 2022"
                    keyboardType="number-pad"
                    value={form.year}
                    onChangeText={(value) => updateField('year', value)}
                  />
                  <FormTextField
                    half
                    label="Plaque d’immatriculation *"
                    placeholder="Ex. AB-123-CD"
                    autoCapitalize="characters"
                    value={form.plate}
                    onChangeText={(value) => updateField('plate', value)}
                  />
                  <FormTextField
                    half
                    label="Couleur"
                    placeholder="Ex. Bleu marine"
                    value={form.color}
                    onChangeText={(value) => updateField('color', value)}
                  />
                  <FormTextField
                    half
                    label="Nombre de places"
                    placeholder="Ex. 5"
                    keyboardType="number-pad"
                    value={form.seats}
                    onChangeText={(value) => updateField('seats', value)}
                  />
                  <FormTextField
                    label="Numéro de châssis (VIN)"
                    placeholder="Numéro VIN"
                    autoCapitalize="characters"
                    value={form.vin}
                    onChangeText={(value) => updateField('vin', value)}
                  />
                  <FormSelect
                    label="Carburant"
                    options={['Essence', 'Diesel', 'Hybride', 'Électrique']}
                    value={form.fuel}
                    onChange={(value) => updateField('fuel', value)}
                  />
                  <FormTextField
                    label="Kilométrage (km)"
                    placeholder="Ex. 45 000"
                    keyboardType="decimal-pad"
                    value={form.mileage}
                    onChangeText={(value) => updateField('mileage', value)}
                  />
                </View>
              </FormSection>

              <FormSection title="Assurance et contrôle">
                <View style={styles.fieldRow}>
                  <FormTextField
                    half
                    label="Expiration de l’assurance"
                    placeholder="JJ/MM/AAAA"
                    value={form.insuranceExpiry}
                    onChangeText={(value) => updateField('insuranceExpiry', value)}
                  />
                  <FormTextField
                    half
                    label="Contrôle technique valide jusqu’au"
                    placeholder="JJ/MM/AAAA"
                    value={form.inspectionExpiry}
                    onChangeText={(value) => updateField('inspectionExpiry', value)}
                  />
                </View>
              </FormSection>

              <FormSection title="Photos et documents">
                <UploadField
                  label="Photo du véhicule"
                  hint="JPG ou PNG · 5 Mo maximum"
                  fileName={form.photo?.name ?? null}
                  onPress={() => void choosePhoto('photo')}
                />
                <UploadField
                  label="Carte grise"
                  hint="PDF ou image · 5 Mo maximum"
                  fileName={form.registrationDocument?.name ?? null}
                  onPress={() => void chooseDocument('registrationDocument')}
                />
                <UploadField
                  label="Attestation d’assurance"
                  hint="PDF ou image · 5 Mo maximum"
                  tone="green"
                  fileName={form.insuranceDocument?.name ?? null}
                  onPress={() => void chooseDocument('insuranceDocument')}
                />
              </FormSection>

              {feedback ? <Text style={styles.feedback}>{feedback}</Text> : null}
              <Text style={styles.demoNotice}>
                Les informations et pièces jointes restent dans cette session de démonstration.
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={saveVehicle}
                style={({ pressed }) => [styles.submitButton, pressed && styles.pressed]}>
                <Text style={styles.submitButtonText}>Enregistrer le véhicule</Text>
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
    color: COLORS.orange,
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
  },
  fieldRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  feedback: {
    color: '#FFD18D',
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 8,
  },
  demoNotice: {
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 16,
    marginBottom: 12,
  },
  submitButton: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    backgroundColor: COLORS.orange,
  },
  submitButtonText: {
    color: '#19345F',
    fontSize: 15,
    fontWeight: '800',
  },
  submitArrow: {
    position: 'absolute',
    right: 17,
    color: '#19345F',
    fontSize: 24,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.8,
  },
});
