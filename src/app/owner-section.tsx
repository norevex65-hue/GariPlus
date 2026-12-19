import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import type { ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { addFinanceTransaction, useOwnerRecords } from '@/utils/owner-records';
import type { FinanceTransaction } from '@/utils/owner-records';

const COLORS = {
  background: '#071B45',
  surface: '#102957',
  raised: '#173565',
  border: '#28436E',
  text: '#F7F9FF',
  muted: '#B7C7E4',
  orange: '#F5A33B',
  green: '#34B77A',
  blue: '#53B9E8',
};

type OwnerSection = 'vehicles' | 'drivers' | 'finances' | 'alerts';

const SECTION_COPY: Record<OwnerSection, { title: string; subtitle: string }> = {
  vehicles: {
    title: 'Mes véhicules',
    subtitle: 'Consultez votre flotte et enregistrez un nouveau véhicule.',
  },
  drivers: {
    title: 'Mes chauffeurs',
    subtitle: 'Consultez les chauffeurs de votre flotte et gérez leurs profils.',
  },
  finances: {
    title: 'Recettes & carburant',
    subtitle: 'Suivez les recettes, les frais de carburant et le bénéfice net.',
  },
  alerts: {
    title: 'Zones & alertes',
    subtitle: 'Préparez vos zones de géorepérage et vos alertes de véhicule.',
  },
};

export default function OwnerSectionScreen() {
  const { section } = useLocalSearchParams<{ section?: string }>();

  if (
    section !== 'vehicles' &&
    section !== 'drivers' &&
    section !== 'finances' &&
    section !== 'alerts'
  ) {
    return (
      <OwnerSectionLayout title="Espace propriétaire" subtitle="Rubrique introuvable.">
        <ActionButton label="Retour au tableau de bord" onPress={() => router.back()} />
      </OwnerSectionLayout>
    );
  }

  const copy = SECTION_COPY[section];
  return (
    <OwnerSectionLayout title={copy.title} subtitle={copy.subtitle}>
      {section === 'vehicles' ? <VehiclesContent /> : null}
      {section === 'drivers' ? <DriversContent /> : null}
      {section === 'finances' ? <FinancesContent /> : null}
      {section === 'alerts' ? <AlertsContent /> : null}
    </OwnerSectionLayout>
  );
}

function VehiclesContent() {
  const { vehicles } = useOwnerRecords();
  return (
    <>
      <ActionButton
        label="＋  Enregistrer un véhicule"
        onPress={() => router.push('/vehicle-form')}
      />
      <Text style={styles.listHeading}>Ma flotte · {vehicles.length}</Text>
      {vehicles.length ? (
        vehicles.map((vehicle, index) => (
          <View key={`${vehicle.plate}-${index}`} style={styles.recordCard}>
            <View style={[styles.recordMarker, { backgroundColor: COLORS.orange }]} />
            <View style={styles.recordCopy}>
              <Text style={styles.recordTitle}>
                {vehicle.make} {vehicle.model}
              </Text>
              <Text style={styles.recordSubtitle}>
                {vehicle.plate} · {vehicle.year || 'Année non précisée'}
              </Text>
            </View>
            <Text style={styles.recordArrow}>›</Text>
          </View>
        ))
      ) : (
        <EmptyState
          title="Votre flotte est vide"
          subtitle="Ajoutez votre premier véhicule pour commencer à le gérer ici."
        />
      )}
    </>
  );
}

function DriversContent() {
  const { drivers } = useOwnerRecords();
  return (
    <>
      <ActionButton
        label="＋  Enregistrer un chauffeur"
        onPress={() => router.push('/driver-form')}
      />
      <Text style={styles.listHeading}>Mes chauffeurs · {drivers.length}</Text>
      {drivers.length ? (
        drivers.map((driver, index) => (
          <View key={`${driver.phone}-${index}`} style={styles.recordCard}>
            <View style={[styles.recordMarker, { backgroundColor: COLORS.blue }]} />
            <View style={styles.recordCopy}>
              <Text style={styles.recordTitle}>
                {driver.firstName} {driver.lastName}
              </Text>
              <Text style={styles.recordSubtitle}>{driver.phone}</Text>
            </View>
            <Text style={styles.recordArrow}>›</Text>
          </View>
        ))
      ) : (
        <EmptyState
          title="Aucun chauffeur enregistré"
          subtitle="Ajoutez un chauffeur pour compléter votre équipe."
        />
      )}
    </>
  );
}

function FinancesContent() {
  const { transactions, vehicles } = useOwnerRecords();
  const [type, setType] = useState<FinanceTransaction['type']>('income');
  const [date, setDate] = useState(() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  });
  const [category, setCategory] = useState('Course');
  const [amount, setAmount] = useState('');
  const [vehicle, setVehicle] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Espèces');
  const [details, setDetails] = useState('');
  const [feedback, setFeedback] = useState('');
  const income = transactions
    .filter((transaction) => transaction.type === 'income')
    .reduce((total, transaction) => total + transaction.amount, 0);
  const expenses = transactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce((total, transaction) => total + transaction.amount, 0);
  const categories =
    type === 'income'
      ? ['Course', 'Location', 'Autre recette']
      : ['Carburant', 'Entretien', 'Réparation', 'Autre dépense'];

  const selectType = (nextType: FinanceTransaction['type']) => {
    setType(nextType);
    setCategory(nextType === 'income' ? 'Course' : 'Carburant');
    setFeedback('');
  };

  const saveTransaction = () => {
    const numericAmount = Number(amount.replace(/\s/g, '').replace(',', '.'));
    const dateParts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    const parsedDate = dateParts
      ? new Date(Number(dateParts[1]), Number(dateParts[2]) - 1, Number(dateParts[3]))
      : null;
    if (
      !parsedDate ||
      parsedDate.getFullYear() !== Number(dateParts?.[1]) ||
      parsedDate.getMonth() + 1 !== Number(dateParts?.[2]) ||
      parsedDate.getDate() !== Number(dateParts?.[3])
    ) {
      setFeedback('Saisissez une date valide au format AAAA-MM-JJ.');
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setFeedback('Saisissez un montant supérieur à zéro.');
      return;
    }
    if (!details.trim()) {
      setFeedback('Ajoutez une description pour cette opération.');
      return;
    }

    addFinanceTransaction({
      id: `${Date.now()}-${transactions.length}`,
      type,
      date,
      category,
      amount: numericAmount,
      vehicle: vehicle.trim(),
      details: details.trim(),
      paymentMethod,
    });
    setAmount('');
    setVehicle('');
    setDetails('');
    setFeedback('Opération enregistrée dans cette session.');
  };

  return (
    <>
      <View style={styles.financeCard}>
        <Text style={styles.formLabel}>Type d’opération</Text>
        <View style={styles.choiceRow}>
          <ChoiceButton selected={type === 'income'} label="＋ Recette" onPress={() => selectType('income')} />
          <ChoiceButton selected={type === 'expense'} label="− Dépense" onPress={() => selectType('expense')} />
        </View>
        <View style={styles.fieldRow}>
          <View style={styles.halfField}>
            <Text style={styles.formLabel}>Date</Text>
            <TextInput
              accessibilityLabel="Date de l’opération"
              onChangeText={setDate}
              placeholder="AAAA-MM-JJ"
              placeholderTextColor="#8093B5"
              style={styles.textInput}
              value={date}
            />
          </View>
          <View style={styles.halfField}>
            <Text style={styles.formLabel}>Montant (FC)</Text>
            <TextInput
              accessibilityLabel="Montant en francs congolais"
              keyboardType="decimal-pad"
              onChangeText={setAmount}
              placeholder="Ex. 25 000"
              placeholderTextColor="#8093B5"
              style={styles.textInput}
              value={amount}
            />
          </View>
        </View>
        <Text style={styles.formLabel}>Catégorie</Text>
        <View style={styles.choiceRow}>
          {categories.map((item) => (
            <ChoiceButton
              key={item}
              label={item}
              selected={category === item}
              onPress={() => setCategory(item)}
            />
          ))}
        </View>
        <Text style={styles.formLabel}>Véhicule concerné (facultatif)</Text>
        {vehicles.length ? (
          <View style={styles.choiceRow}>
            {vehicles.map((item) => {
              const label = `${item.make} ${item.model}`;
              return (
                <ChoiceButton
                  key={item.plate}
                  label={label}
                  selected={vehicle === label}
                  onPress={() => setVehicle(vehicle === label ? '' : label)}
                />
              );
            })}
          </View>
        ) : (
          <TextInput
            accessibilityLabel="Véhicule concerné"
            onChangeText={setVehicle}
            placeholder="Ex. Toyota Corolla · AB-123-CD"
            placeholderTextColor="#8093B5"
            style={styles.textInput}
            value={vehicle}
          />
        )}
        <Text style={styles.formLabel}>Mode de paiement</Text>
        <View style={styles.choiceRow}>
          {['Espèces', 'Mobile Money', 'Banque'].map((item) => (
            <ChoiceButton
              key={item}
              label={item}
              selected={paymentMethod === item}
              onPress={() => setPaymentMethod(item)}
            />
          ))}
        </View>
        <Text style={styles.formLabel}>Description</Text>
        <TextInput
          accessibilityLabel="Description de l’opération"
          multiline
          onChangeText={setDetails}
          placeholder={type === 'income' ? 'Ex. Course Bukavu centre' : 'Ex. Plein de carburant'}
          placeholderTextColor="#8093B5"
          style={[styles.textInput, styles.textArea]}
          value={details}
        />
        {feedback ? <Text style={styles.feedback}>{feedback}</Text> : null}
        <ActionButton
          label={type === 'income' ? 'Enregistrer la recette' : 'Enregistrer la dépense'}
          onPress={saveTransaction}
        />
        <View style={styles.profitRow}>
          <View>
            <Text style={styles.profitLabel}>Bénéfice net enregistré</Text>
            <Text style={styles.profitHint}>
              Recettes {income.toLocaleString('fr-FR')} FC · Dépenses {expenses.toLocaleString('fr-FR')} FC
            </Text>
          </View>
          <Text style={styles.profitValue}>
            {(income - expenses).toLocaleString('fr-FR')} FC
          </Text>
        </View>
      </View>
      <Text style={styles.listHeading}>Historique des opérations · {transactions.length}</Text>
      {transactions.length ? (
        transactions.map((transaction) => (
          <View key={transaction.id} style={styles.transactionCard}>
            <View
              style={[
                styles.recordMarker,
                { backgroundColor: transaction.type === 'income' ? COLORS.green : COLORS.orange },
              ]}
            />
            <View style={styles.recordCopy}>
              <Text style={styles.recordTitle}>{transaction.category} · {transaction.date}</Text>
              <Text style={styles.recordSubtitle}>
                {transaction.details}
                {transaction.vehicle ? ` · ${transaction.vehicle}` : ''}
                {` · ${transaction.paymentMethod}`}
              </Text>
            </View>
            <Text
              style={[
                styles.transactionAmount,
                { color: transaction.type === 'income' ? COLORS.green : COLORS.orange },
              ]}>
              {transaction.type === 'income' ? '+' : '−'}
              {transaction.amount.toLocaleString('fr-FR')} FC
            </Text>
          </View>
        ))
      ) : (
        <EmptyState
          title="Aucune opération enregistrée"
          subtitle="Ajoutez une recette ou une dépense pour commencer votre suivi."
        />
      )}
      <Text style={styles.disclaimer}>
        Les opérations restent disponibles pendant cette session de démonstration.
      </Text>
    </>
  );
}

function AlertsContent() {
  const [zoneName, setZoneName] = useState('');
  const [zones, setZones] = useState<string[]>([]);
  const [message, setMessage] = useState('');

  const addZone = () => {
    const name = zoneName.trim();
    if (!name) {
      setMessage('Saisissez un nom pour la zone.');
      return;
    }

    setZones((current) => [...current, name]);
    setZoneName('');
    setMessage('Zone ajoutée à cette session.');
  };

  return (
    <>
      <View style={styles.financeCard}>
        <Text style={styles.formLabel}>Nouvelle zone</Text>
        <TextInput
          accessibilityLabel="Nom de la zone"
          onChangeText={setZoneName}
          placeholder="Ex. Centre-ville"
          placeholderTextColor="#8093B5"
          style={styles.textInput}
          value={zoneName}
        />
        <ActionButton label="Ajouter une zone" onPress={addZone} />
        {message ? <Text style={styles.feedback}>{message}</Text> : null}
      </View>
      <Text style={styles.listHeading}>Zones configurées · {zones.length}</Text>
      {zones.length ? (
        zones.map((zone, index) => (
          <View key={`${zone}-${index}`} style={styles.recordCard}>
            <View style={[styles.recordMarker, { backgroundColor: COLORS.orange }]} />
            <View style={styles.recordCopy}>
              <Text style={styles.recordTitle}>{zone}</Text>
              <Text style={styles.recordSubtitle}>Alerte à configurer</Text>
            </View>
          </View>
        ))
      ) : (
        <EmptyState
          title="Aucune zone configurée"
          subtitle="Ajoutez une zone pour préparer vos alertes de géorepérage."
        />
      )}
      <Text style={styles.disclaimer}>
        Les zones et alertes sont une maquette locale ; la géolocalisation n’est pas encore
        connectée.
      </Text>
    </>
  );
}

function OwnerSectionLayout({
  children,
  subtitle,
  title,
}: {
  children: ReactNode;
  subtitle: string;
  title: string;
}) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <View style={styles.topBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Retour au tableau de bord"
              onPress={() => router.back()}
              style={styles.backButton}>
              <Text style={styles.backArrow}>‹</Text>
            </Pressable>
            <Text style={styles.roleLabel}>ESPACE PROPRIÉTAIRE</Text>
            <View style={styles.headerSpacer} />
          </View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
          <View style={styles.body}>{children}</View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function EmptyState({ subtitle, title }: { subtitle: string; title: string }) {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptySubtitle}>{subtitle}</Text>
    </View>
  );
}

function ActionButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}>
      <Text style={styles.actionButtonText}>{label}</Text>
      {label.startsWith('＋') ? null : <Text style={styles.actionArrow}>›</Text>}
    </Pressable>
  );
}

function ChoiceButton({
  label,
  onPress,
  selected,
}: {
  label: string;
  onPress: () => void;
  selected: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.choiceButton, selected && styles.choiceButtonSelected]}>
      <Text style={[styles.choiceText, selected && styles.choiceTextSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  content: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },
  topBar: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: COLORS.surface,
  },
  backArrow: {
    color: COLORS.text,
    fontSize: 28,
    lineHeight: 31,
  },
  roleLabel: {
    color: COLORS.green,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.3,
  },
  headerSpacer: {
    width: 40,
  },
  title: {
    color: COLORS.text,
    fontSize: 28,
    lineHeight: 35,
    fontWeight: '800',
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 7,
    marginBottom: 22,
  },
  body: {
    gap: 13,
  },
  actionButton: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderRadius: 15,
    backgroundColor: COLORS.green,
  },
  actionButtonText: {
    color: '#062B29',
    fontSize: 14,
    fontWeight: '800',
  },
  actionArrow: {
    color: '#062B29',
    fontSize: 23,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.8,
  },
  listHeading: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '800',
    marginTop: 15,
    marginBottom: 2,
  },
  recordCard: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  recordMarker: {
    width: 9,
    height: 9,
    borderRadius: 5,
    marginRight: 13,
  },
  recordCopy: {
    flex: 1,
    paddingVertical: 11,
  },
  recordTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
  },
  recordSubtitle: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 4,
  },
  recordArrow: {
    color: COLORS.muted,
    fontSize: 23,
  },
  transactionCard: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  transactionAmount: {
    maxWidth: 115,
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'right',
    marginLeft: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 30,
    borderRadius: 17,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptySubtitle: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 7,
  },
  financeCard: {
    gap: 15,
    padding: 17,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  inputGroup: {
    gap: 7,
  },
  fieldRow: {
    flexDirection: 'row',
    gap: 10,
  },
  halfField: {
    flex: 1,
    minWidth: 0,
    gap: 7,
  },
  choiceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  choiceButton: {
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: COLORS.raised,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  choiceButtonSelected: {
    backgroundColor: COLORS.orange,
    borderColor: COLORS.orange,
  },
  choiceText: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: '600',
  },
  choiceTextSelected: {
    color: '#19345F',
    fontWeight: '800',
  },
  formLabel: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '700',
  },
  textInput: {
    minHeight: 48,
    paddingHorizontal: 13,
    borderRadius: 12,
    backgroundColor: '#F4F7FD',
    color: '#19345F',
    fontSize: 14,
  },
  textArea: {
    minHeight: 82,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  profitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 13,
    borderRadius: 13,
    backgroundColor: COLORS.raised,
  },
  profitLabel: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '700',
  },
  profitHint: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 4,
  },
  profitValue: {
    color: COLORS.green,
    fontSize: 15,
    fontWeight: '800',
  },
  feedback: {
    color: COLORS.orange,
    fontSize: 12,
  },
  disclaimer: {
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 4,
  },
});
