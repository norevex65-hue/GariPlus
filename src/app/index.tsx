import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const COLORS = {
  background: '#071B45',
  surface: '#102957',
  text: '#F7F9FF',
  muted: '#B7C7E4',
  green: '#34B77A',
  orange: '#F5A33B',
};

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <View style={styles.logoTile}>
            <Image
              source={require('@/assets/images/gariplus-logo.png')}
              contentFit="contain"
              style={styles.logo}
              accessibilityLabel="Logo GariPlus"
            />
          </View>

          <View style={styles.locationBadge}>
            <View style={styles.locationDot} />
            <Text style={styles.locationText}>LA MOBILITÉ À BUKAVU</Text>
          </View>

          <Text style={styles.title}>Bienvenue chez GariPlus</Text>
          <Text style={styles.subtitle}>
            Explorez les véhicules ou gérez votre activité, simplement.
          </Text>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/vehicles')}
            style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
            <View>
              <Text style={styles.primaryButtonTitle}>Démarrer maintenant</Text>
              <Text style={styles.primaryButtonSubtitle}>Découvrir les véhicules sans compte</Text>
            </View>
            <Text style={styles.primaryArrow}>›</Text>
          </Pressable>

          <View style={styles.separator}>
            <View style={styles.separatorLine} />
            <Text style={styles.separatorText}>GÉRER MON ESPACE</Text>
            <View style={styles.separatorLine} />
          </View>

          <View style={styles.accountActions}>
            <AccountButton
              title="Créer un compte"
              description="Propriétaire ou chauffeur"
              accent={COLORS.orange}
              onPress={() => router.push({ pathname: '/login', params: { mode: 'register' } })}
            />
            <AccountButton
              title="Se connecter"
              description="J’ai déjà un compte"
              accent={COLORS.green}
              onPress={() => router.push({ pathname: '/login', params: { mode: 'login' } })}
            />
          </View>

          <Text style={styles.footer}>
            Le catalogue est ouvert à tous. Un compte est nécessaire pour gérer votre espace.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

type AccountButtonProps = {
  accent: string;
  description: string;
  onPress: () => void;
  title: string;
};

function AccountButton({ accent, description, onPress, title }: AccountButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.accountButton, pressed && styles.pressed]}>
      <View style={[styles.accountMarker, { backgroundColor: accent }]} />
      <Text style={styles.accountTitle}>{title}</Text>
      <Text style={styles.accountDescription}>{description}</Text>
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
    paddingVertical: 28,
  },
  content: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    alignItems: 'center',
  },
  logoTile: {
    width: 174,
    height: 126,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    marginBottom: 22,
  },
  logo: {
    width: 158,
    height: 114,
  },
  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 13,
    paddingVertical: 8,
    backgroundColor: COLORS.surface,
    borderRadius: 30,
    marginBottom: 18,
  },
  locationDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.green,
  },
  locationText: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
  },
  title: {
    color: COLORS.text,
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 15,
    lineHeight: 23,
    maxWidth: 330,
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 30,
  },
  primaryButton: {
    width: '100%',
    minHeight: 84,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 20,
    backgroundColor: COLORS.green,
  },
  primaryButtonTitle: {
    color: '#062B29',
    fontSize: 17,
    fontWeight: '800',
  },
  primaryButtonSubtitle: {
    color: '#0A413B',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 5,
  },
  primaryArrow: {
    color: '#062B29',
    fontSize: 32,
    lineHeight: 36,
    fontWeight: '700',
  },
  separator: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 32,
    marginBottom: 16,
  },
  separatorLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#28436E',
  },
  separatorText: {
    color: '#92A8CC',
    fontSize: 10,
    letterSpacing: 1.1,
    fontWeight: '700',
  },
  accountActions: {
    width: '100%',
    flexDirection: 'row',
    gap: 12,
  },
  accountButton: {
    flex: 1,
    minHeight: 124,
    padding: 15,
    borderRadius: 19,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: '#28436E',
  },
  pressed: {
    opacity: 0.8,
  },
  accountMarker: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 14,
  },
  accountTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  accountDescription: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 5,
  },
  footer: {
    color: '#93A7C9',
    fontSize: 11,
    lineHeight: 17,
    textAlign: 'center',
    marginTop: 24,
  },
});
