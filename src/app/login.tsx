import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const COLORS = {
  background: '#071B45',
  surface: '#102957',
  raised: '#173565',
  border: '#28436E',
  text: '#F7F9FF',
  muted: '#B7C7E4',
  orange: '#F5A33B',
  green: '#34B77A',
};

type AccountMode = 'register' | 'login';
type UserRole = 'owner' | 'driver';

export default function AccountScreen() {
  const { mode: routeMode } = useLocalSearchParams<{ mode?: string }>();
  const mode: AccountMode = routeMode === 'login' ? 'login' : 'register';

  const selectRole = (role: UserRole) =>
    router.push({ pathname: '/account-form', params: { mode, role } });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Retour à l’accueil"
              onPress={() => router.replace('/')}
              style={styles.backButton}>
              <Text style={styles.backButtonText}>‹</Text>
              <Text style={styles.backButtonLabel}>Accueil</Text>
            </Pressable>

            <View style={styles.logoTile}>
              <Image
                source={require('@/assets/images/gariplus-logo.png')}
                contentFit="contain"
                style={styles.logo}
                accessibilityLabel="Logo GariPlus"
              />
            </View>

            <View style={styles.modeSwitch}>
              <ModeButton
                label="Créer un compte"
                selected={mode === 'register'}
                onPress={() => router.replace({ pathname: '/login', params: { mode: 'register' } })}
              />
              <ModeButton
                label="Se connecter"
                selected={mode === 'login'}
                onPress={() => router.replace({ pathname: '/login', params: { mode: 'login' } })}
              />
            </View>

            <Text style={styles.title}>
              {mode === 'register' ? 'Créez votre espace' : 'Retrouvez votre espace'}
            </Text>
            <Text style={styles.subtitle}>
              {mode === 'register'
                ? 'Choisissez votre profil pour créer votre espace.'
                : 'Choisissez votre profil pour retrouver votre espace.'}
            </Text>

            <View style={styles.roleRow}>
              <RoleCard
                number="01"
                title="Propriétaire"
                description="Gérer mes véhicules et mes chauffeurs"
                accent={COLORS.orange}
                onPress={() => selectRole('owner')}
              />
              <RoleCard
                number="02"
                title="Chauffeur"
                description="Trouver des missions et suivre mes trajets"
                accent={COLORS.green}
                onPress={() => selectRole('driver')}
              />
            </View>

            <Text style={styles.note}>
              Sélectionnez un profil pour ouvrir son formulaire dédié.
            </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

type ModeButtonProps = {
  label: string;
  onPress: () => void;
  selected: boolean;
};

function ModeButton({ label, onPress, selected }: ModeButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.modeButton, selected && styles.modeButtonSelected]}>
      <Text style={[styles.modeButtonText, selected && styles.modeButtonTextSelected]}>{label}</Text>
    </Pressable>
  );
}

type RoleCardProps = {
  accent: string;
  description: string;
  number: string;
  onPress: () => void;
  title: string;
};

function RoleCard({
  accent,
  description,
  number,
  onPress,
  title,
}: RoleCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title} : ${description}`}
      onPress={onPress}
      style={({ pressed }) => [styles.roleCard, pressed && styles.pressed]}>
      <Text style={[styles.roleNumber, { color: accent }]}>{number}</Text>
      <Text style={styles.roleTitle}>{title}</Text>
      <Text style={styles.roleDescription}>{description}</Text>
      <Text style={[styles.roleSelect, { color: accent }]}>Choisir ›</Text>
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
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  content: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    alignItems: 'center',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  backButtonText: {
    color: COLORS.text,
    fontSize: 30,
    lineHeight: 32,
    marginRight: 7,
  },
  backButtonLabel: {
    color: COLORS.muted,
    fontSize: 14,
    fontWeight: '600',
  },
  logoTile: {
    width: 138,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 23,
    marginBottom: 20,
  },
  logo: {
    width: 126,
    height: 90,
  },
  modeSwitch: {
    width: '100%',
    flexDirection: 'row',
    padding: 4,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    marginBottom: 22,
  },
  modeButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 42,
    borderRadius: 12,
  },
  modeButtonSelected: {
    backgroundColor: COLORS.raised,
  },
  modeButtonText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '600',
  },
  modeButtonTextSelected: {
    color: COLORS.text,
    fontWeight: '800',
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
    marginTop: 7,
    marginBottom: 18,
  },
  roleRow: {
    width: '100%',
    flexDirection: 'row',
    gap: 12,
  },
  roleCard: {
    flex: 1,
    minHeight: 164,
    padding: 14,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pressed: {
    opacity: 0.8,
  },
  roleNumber: {
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 13,
  },
  roleTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 6,
  },
  roleDescription: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 17,
  },
  roleSelect: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 'auto',
    paddingTop: 10,
  },
  note: {
    color: '#93A7C9',
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
    maxWidth: 320,
    marginTop: 19,
  },
});
