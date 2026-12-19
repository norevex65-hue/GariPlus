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

import { useOwnerRecords } from '@/utils/owner-records';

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

type DriverAction = 'missions' | 'gps' | 'mileage' | 'report';
type DashboardMenuAction =
  | 'overview'
  | 'vehicles'
  | 'drivers'
  | 'finances'
  | 'alerts'
  | 'add-vehicle'
  | 'add-driver'
  | 'missions'
  | 'gps'
  | 'mileage'
  | 'report'
  | 'change-role';

type DashboardMenuItem = {
  action: DashboardMenuAction;
  label: string;
};

export default function DashboardScreen() {
  const { role } = useLocalSearchParams<{ role?: string }>();

  if (role === 'owner') return <OwnerDashboard />;
  if (role === 'driver') return <DriverDashboard />;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.invalidRole}>
        <Text style={styles.title}>Profil introuvable</Text>
        <Text style={styles.subtitle}>Revenez à l’accueil pour choisir votre espace.</Text>
        <ActionButton label="Retour à l’accueil" onPress={() => router.replace('/')} />
      </View>
    </SafeAreaView>
  );
}

function OwnerDashboard() {
  const { vehicles, drivers, transactions } = useOwnerRecords();
  const income = transactions
    .filter((transaction) => transaction.type === 'income')
    .reduce((total, transaction) => total + transaction.amount, 0);
  const expenses = transactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce((total, transaction) => total + transaction.amount, 0);

  const handleMenuSelect = (action: DashboardMenuAction) => {
    if (action === 'add-vehicle') {
      router.push('/vehicle-form');
    } else if (action === 'add-driver') {
      router.push('/driver-form');
    } else if (action === 'change-role') {
      router.replace('/');
    } else if (
      action === 'vehicles' ||
      action === 'drivers' ||
      action === 'finances' ||
      action === 'alerts'
    ) {
      router.push({ pathname: '/owner-section', params: { section: action } });
    }
  };

  const ownerMenuItems: DashboardMenuItem[] = [
    { label: 'Vue d’ensemble', action: 'overview' },
    { label: 'Mes véhicules', action: 'vehicles' },
    { label: 'Enregistrer un véhicule', action: 'add-vehicle' },
    { label: 'Mes chauffeurs', action: 'drivers' },
    { label: 'Enregistrer un chauffeur', action: 'add-driver' },
    { label: 'Recettes et carburant', action: 'finances' },
    { label: 'Zones et alertes', action: 'alerts' },
    { label: 'Changer de profil', action: 'change-role' },
  ];

  return (
    <DashboardShell
      roleLabel="PROPRIÉTAIRE"
      title="Votre activité"
      subtitle="Gérez vos véhicules, vos chauffeurs et vos recettes."
      menuItems={ownerMenuItems}
      onSelectMenu={handleMenuSelect}>
      <View style={styles.metricGrid}>
        <MetricCard label="Véhicules" value={String(vehicles.length)} accent={COLORS.orange} />
        <MetricCard label="Chauffeurs" value={String(drivers.length)} accent={COLORS.blue} />
        <MetricCard
          label="Recettes enregistrées"
          value={`${income.toLocaleString('fr-FR')} FC`}
          accent={COLORS.green}
        />
        <MetricCard
          label="Dépenses enregistrées"
          value={`${expenses.toLocaleString('fr-FR')} FC`}
          accent={COLORS.orange}
        />
      </View>

      <Text style={styles.sectionTitle}>Gestion de votre activité</Text>
      <View style={styles.optionGrid}>
        <OptionCard
          number="01"
          title="Mes véhicules"
          description="Enregistrer et gérer votre flotte"
          accent={COLORS.orange}
          onPress={() =>
            router.push({ pathname: '/owner-section', params: { section: 'vehicles' } })
          }
        />
        <OptionCard
          number="02"
          title="Mes chauffeurs"
          description="Assigner un chauffeur à un véhicule"
          accent={COLORS.blue}
          onPress={() =>
            router.push({ pathname: '/owner-section', params: { section: 'drivers' } })
          }
        />
        <OptionCard
          number="03"
          title="Recettes & carburant"
          description="Suivre les coûts et le bénéfice net"
          accent={COLORS.green}
          onPress={() =>
            router.push({ pathname: '/owner-section', params: { section: 'finances' } })
          }
        />
        <OptionCard
          number="04"
          title="Zones & alertes"
          description="Gérer les zones de géorepérage"
          accent={COLORS.orange}
          onPress={() =>
            router.push({ pathname: '/owner-section', params: { section: 'alerts' } })
          }
        />
      </View>

      <DashboardNote>
        Les options sont prêtes à être reliées à votre service de données.
      </DashboardNote>
    </DashboardShell>
  );
}

function DriverDashboard() {
  const [activeAction, setActiveAction] = useState<DriverAction | null>(null);
  const [availableForMissions, setAvailableForMissions] = useState(false);
  const [trackingPreview, setTrackingPreview] = useState(false);
  const [mileage, setMileage] = useState('');
  const [savedMileage, setSavedMileage] = useState('');
  const [reportVisible, setReportVisible] = useState(false);

  const selectAction = (action: DriverAction) => {
    setActiveAction((current) => (current === action ? null : action));
  };

  const handleMenuSelect = (action: DashboardMenuAction) => {
    if (action === 'overview') {
      setActiveAction(null);
    } else if (action === 'change-role') {
      router.replace('/');
    } else if (action === 'missions' || action === 'gps' || action === 'mileage' || action === 'report') {
      setActiveAction(action);
    }
  };

  const driverMenuItems: DashboardMenuItem[] = [
    { label: 'Vue d’ensemble', action: 'overview' },
    { label: 'Mes missions', action: 'missions' },
    { label: 'Suivi GPS', action: 'gps' },
    { label: 'Kilométrage', action: 'mileage' },
    { label: 'Rapport du jour', action: 'report' },
    { label: 'Changer de profil', action: 'change-role' },
  ];

  return (
    <DashboardShell
      roleLabel="CHAUFFEUR"
      title="Prêt pour la route ?"
      subtitle="Retrouvez vos missions, vos trajets et votre activité du jour."
      menuItems={driverMenuItems}
      onSelectMenu={handleMenuSelect}>
      <View style={styles.missionCard}>
        <View style={styles.missionHeader}>
          <Text style={styles.missionEyebrow}>MISSION EN COURS</Text>
          <View style={styles.waitingBadge}>
            <Text style={styles.waitingText}>EN ATTENTE</Text>
          </View>
        </View>
        <Text style={styles.missionTitle}>Aucune mission assignée</Text>
        <Text style={styles.panelText}>
          Vos prochaines missions apparaîtront ici lorsqu’elles seront disponibles.
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Mes outils</Text>
      <View style={styles.optionGrid}>
        <OptionCard
          number="01"
          title="Missions"
          description="Consulter vos courses"
          accent={COLORS.orange}
          selected={activeAction === 'missions'}
          onPress={() => selectAction('missions')}
        />
        <OptionCard
          number="02"
          title="Suivi GPS"
          description="Suivre un trajet en direct"
          accent={COLORS.blue}
          selected={activeAction === 'gps'}
          onPress={() => selectAction('gps')}
        />
        <OptionCard
          number="03"
          title="Kilométrage"
          description="Enregistrer les kilomètres du jour"
          accent={COLORS.green}
          selected={activeAction === 'mileage'}
          onPress={() => selectAction('mileage')}
        />
        <OptionCard
          number="04"
          title="Rapport du jour"
          description="Préparer votre résumé de 19 h"
          accent={COLORS.orange}
          selected={activeAction === 'report'}
          onPress={() => selectAction('report')}
        />
      </View>

      {activeAction ? (
        <DashboardPanel
          title={driverPanelTitle(activeAction)}
          subtitle="Les informations de cette démonstration restent sur cet appareil.">
          {activeAction === 'missions' ? (
            <>
              <Text style={styles.panelText}>
                {availableForMissions
                  ? 'Votre disponibilité est activée sur cet appareil.'
                  : 'Activez votre disponibilité pour recevoir des missions.'}
              </Text>
              <ActionButton
                label={availableForMissions ? 'Désactiver ma disponibilité' : 'Me rendre disponible'}
                onPress={() => setAvailableForMissions((current) => !current)}
                secondary={availableForMissions}
              />
              <Text style={styles.helperText}>
                Les missions seront affichées lorsque le service sera connecté.
              </Text>
            </>
          ) : null}

          {activeAction === 'gps' ? (
            <>
              <View style={styles.gpsPreview}>
                <View style={styles.gpsDot} />
                <Text style={styles.gpsText}>
                  {trackingPreview ? 'Aperçu du trajet actif' : 'Aucun trajet suivi'}
                </Text>
              </View>
              <ActionButton
                label={trackingPreview ? 'Arrêter l’aperçu' : 'Démarrer un aperçu'}
                onPress={() => setTrackingPreview((current) => !current)}
                secondary={trackingPreview}
              />
              <Text style={styles.helperText}>
                Le suivi GPS réel n’est pas connecté dans cette version.
              </Text>
            </>
          ) : null}

          {activeAction === 'mileage' ? (
            <>
              <NumericInput
                label="Kilométrage du jour (km)"
                onChangeText={setMileage}
                value={mileage}
              />
              <ActionButton
                label="Enregistrer le kilométrage"
                onPress={() => setSavedMileage(mileage.trim())}
              />
              {savedMileage ? (
                <Text style={styles.helperText}>Kilométrage enregistré : {savedMileage} km</Text>
              ) : null}
            </>
          ) : null}

          {activeAction === 'report' ? (
            <>
              <View style={styles.reportRow}>
                <Text style={styles.reportLabel}>Trajets</Text>
                <Text style={styles.reportValue}>0</Text>
              </View>
              <View style={styles.reportRow}>
                <Text style={styles.reportLabel}>Kilomètres</Text>
                <Text style={styles.reportValue}>{savedMileage || '0'} km</Text>
              </View>
              <View style={styles.reportRow}>
                <Text style={styles.reportLabel}>Recettes</Text>
                <Text style={styles.reportValue}>0 FC</Text>
              </View>
              <View style={styles.reportRow}>
                <Text style={styles.reportLabel}>Dépenses carburant</Text>
                <Text style={styles.reportValue}>0 FC</Text>
              </View>
              <ActionButton
                label={reportVisible ? 'Masquer le résumé' : 'Afficher le résumé'}
                onPress={() => setReportVisible((current) => !current)}
                secondary={reportVisible}
              />
              {reportVisible ? (
                <Text style={styles.helperText}>
                  Votre résumé est prêt à être connecté à l’envoi quotidien de rapports.
                </Text>
              ) : null}
            </>
          ) : null}
        </DashboardPanel>
      ) : null}

      <DashboardNote>
        Le suivi réel des missions, GPS et rapports sera activé avec les services correspondants.
      </DashboardNote>
    </DashboardShell>
  );
}

type DashboardShellProps = {
  children: ReactNode;
  menuItems: DashboardMenuItem[];
  onSelectMenu: (action: DashboardMenuAction) => void;
  roleLabel: string;
  subtitle: string;
  title: string;
};

function DashboardShell({
  children,
  menuItems,
  onSelectMenu,
  roleLabel,
  subtitle,
  title,
}: DashboardShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <View style={styles.topBar}>
            <View>
              <Text style={styles.brand}>GariPlus</Text>
              <Text style={styles.roleLabel}>{roleLabel}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              accessibilityState={{ expanded: menuOpen }}
              onPress={() => setMenuOpen((current) => !current)}
              style={styles.menuButton}>
              <Text style={styles.menuIcon}>{menuOpen ? '×' : '☰'}</Text>
              <Text style={styles.menuButtonText}>Menu</Text>
            </Pressable>
          </View>

          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
          {children}
        </View>
      </ScrollView>
      {menuOpen ? (
        <View style={styles.drawerOverlay}>
          <View style={styles.drawerPanel}>
            <Text style={styles.drawerBrand}>GariPlus</Text>
            <Text style={styles.drawerRole}>{roleLabel}</Text>
            <View style={styles.drawerDivider} />
            <ScrollView showsVerticalScrollIndicator={false}>
              {menuItems.map((item) => (
                <Pressable
                  accessibilityRole="button"
                  key={item.action}
                  onPress={() => {
                    setMenuOpen(false);
                    onSelectMenu(item.action);
                  }}
                  style={({ pressed }) => [styles.menuItem, pressed && styles.pressed]}>
                  <Text style={styles.menuItemText}>{item.label}</Text>
                  <Text style={styles.menuItemArrow}>›</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fermer le menu"
            onPress={() => setMenuOpen(false)}
            style={styles.drawerBackdrop}
          />
        </View>
      ) : null}
    </SafeAreaView>
  );
}

type MetricCardProps = {
  accent: string;
  label: string;
  value: string;
};

function MetricCard({ accent, label, value }: MetricCardProps) {
  return (
    <View style={styles.metricCard}>
      <View style={[styles.metricMarker, { backgroundColor: accent }]} />
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

type OptionCardProps = {
  accent: string;
  description: string;
  number: string;
  onPress: () => void;
  selected?: boolean;
  title: string;
};

function OptionCard({
  accent,
  description,
  number,
  onPress,
  selected = false,
  title,
}: OptionCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title} : ${description}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.optionCard,
        selected && styles.optionCardSelected,
        pressed && styles.pressed,
      ]}>
      <Text style={[styles.optionNumber, { color: accent }]}>{number}</Text>
      <Text style={styles.optionTitle}>{title}</Text>
      <Text style={styles.optionDescription}>{description}</Text>
      <Text style={[styles.optionLink, { color: accent }]}>{selected ? 'Fermer' : 'Ouvrir'} ›</Text>
    </Pressable>
  );
}

type DashboardPanelProps = {
  children: ReactNode;
  subtitle: string;
  title: string;
};

function DashboardPanel({ children, subtitle, title }: DashboardPanelProps) {
  return (
    <View style={styles.panel}>
      <Text style={styles.panelTitle}>{title}</Text>
      <Text style={styles.panelSubtitle}>{subtitle}</Text>
      <View style={styles.panelContent}>{children}</View>
    </View>
  );
}

type ActionButtonProps = {
  label: string;
  onPress: () => void;
  secondary?: boolean;
};

function ActionButton({ label, onPress, secondary = false }: ActionButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionButton,
        secondary && styles.actionButtonSecondary,
        pressed && styles.pressed,
      ]}>
      <Text style={[styles.actionButtonText, secondary && styles.actionButtonTextSecondary]}>
        {label}
      </Text>
    </Pressable>
  );
}

type NumericInputProps = {
  label: string;
  onChangeText: (value: string) => void;
  value: string;
};

function NumericInput({ label, onChangeText, value }: NumericInputProps) {
  return (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        keyboardType="decimal-pad"
        onChangeText={onChangeText}
        placeholder="0"
        placeholderTextColor="#8093B5"
        style={styles.textInput}
        value={value}
      />
    </View>
  );
}

function DashboardNote({ children }: { children: ReactNode }) {
  return <Text style={styles.dashboardNote}>{children}</Text>;
}

function driverPanelTitle(action: DriverAction) {
  switch (action) {
    case 'missions':
      return 'Missions disponibles';
    case 'gps':
      return 'Suivi GPS';
    case 'mileage':
      return 'Kilométrage';
    case 'report':
      return 'Rapport du soir · 19 h';
  }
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
  brand: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  roleLabel: {
    color: COLORS.green,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginTop: 4,
  },
  menuButton: {
    minWidth: 86,
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 13,
    borderRadius: 15,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  menuIcon: {
    color: COLORS.green,
    fontSize: 19,
    fontWeight: '700',
  },
  menuButtonText: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '700',
  },
  drawerOverlay: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
    zIndex: 10,
  },
  drawerPanel: {
    width: '50%',
    maxWidth: 320,
    paddingHorizontal: 10,
    paddingTop: 16,
    backgroundColor: COLORS.surface,
    borderRightWidth: 1,
    borderRightColor: COLORS.border,
  },
  drawerBrand: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '800',
    paddingHorizontal: 12,
  },
  drawerRole: {
    color: COLORS.green,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginTop: 4,
    paddingHorizontal: 12,
  },
  drawerDivider: {
    height: 1,
    marginVertical: 14,
    backgroundColor: COLORS.border,
  },
  drawerBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.58)',
  },
  menuItem: {
    minHeight: 43,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    borderRadius: 11,
  },
  menuItemText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '600',
  },
  menuItemArrow: {
    color: COLORS.muted,
    fontSize: 21,
  },
  title: {
    color: COLORS.text,
    fontSize: 29,
    lineHeight: 36,
    fontWeight: '800',
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 6,
    marginBottom: 22,
  },
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 28,
  },
  metricCard: {
    width: '48%',
    minHeight: 104,
    padding: 14,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  metricMarker: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginBottom: 10,
  },
  metricValue: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: '800',
  },
  metricLabel: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 4,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 13,
  },
  optionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  optionCard: {
    width: '48%',
    minHeight: 151,
    padding: 14,
    borderRadius: 19,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  optionCardSelected: {
    borderColor: COLORS.green,
    backgroundColor: COLORS.raised,
  },
  pressed: {
    opacity: 0.8,
  },
  optionNumber: {
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 13,
  },
  optionTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 5,
  },
  optionDescription: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 17,
  },
  optionLink: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 'auto',
    paddingTop: 10,
  },
  panel: {
    padding: 18,
    marginTop: 18,
    borderRadius: 21,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  panelTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '800',
  },
  panelSubtitle: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },
  panelContent: {
    gap: 12,
    marginTop: 16,
  },
  inputGroup: {
    gap: 7,
  },
  inputLabel: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '700',
  },
  textInput: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 13,
    backgroundColor: '#F4F7FD',
    color: '#19345F',
    fontSize: 14,
  },
  actionButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 15,
    borderRadius: 14,
    backgroundColor: COLORS.green,
  },
  actionButtonSecondary: {
    backgroundColor: COLORS.raised,
    borderWidth: 1,
    borderColor: COLORS.green,
  },
  actionButtonText: {
    color: '#062B29',
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'center',
  },
  actionButtonTextSecondary: {
    color: COLORS.text,
  },
  helperText: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
  },
  panelText: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 20,
  },
  profitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 13,
    borderRadius: 13,
    backgroundColor: COLORS.raised,
  },
  profitLabel: {
    color: COLORS.muted,
    fontSize: 12,
  },
  profitValue: {
    color: COLORS.green,
    fontSize: 14,
    fontWeight: '800',
  },
  missionCard: {
    padding: 17,
    marginBottom: 28,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  missionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  missionEyebrow: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  waitingBadge: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: '#493E29',
  },
  waitingText: {
    color: COLORS.orange,
    fontSize: 9,
    fontWeight: '800',
  },
  missionTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '700',
    marginTop: 18,
    marginBottom: 6,
  },
  gpsPreview: {
    minHeight: 82,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 15,
    backgroundColor: COLORS.raised,
  },
  gpsDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: COLORS.blue,
  },
  gpsText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
  },
  reportRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  reportLabel: {
    color: COLORS.muted,
    fontSize: 13,
  },
  reportValue: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
  },
  dashboardNote: {
    color: '#879CBF',
    fontSize: 11,
    lineHeight: 17,
    textAlign: 'center',
    marginTop: 22,
    marginBottom: 10,
  },
  invalidRole: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
});
