import { useRouter } from 'expo-router';
import Constants from 'expo-constants';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { signOut } from '@/features/auth/api';
import { useAuth } from '@/features/auth/store';
import { ChangePasswordSheet } from '@/features/auth/ChangePasswordSheet';
import { DeleteAccountSheet } from '@/features/auth/DeleteAccountSheet';
import { EditProfileSheet } from '@/features/auth/EditProfileSheet';
import { TourSheet } from '@/features/onboarding/TourSheet';
import { ReminderSettings } from '@/features/reminder/ReminderSettings';
import { useTour } from '@/features/onboarding/useTour';
import { InstallGuide, useInstallGuideEntry } from '@/features/pwa/InstallGuide';
import { SUPPORT_EMAIL } from '@/features/legal/policy';
import { isNativeApp } from '@/shared/lib/platform';
import { color, fontSize, fontWeight, size, space } from '@/shared/ui/tokens';


export default function SettingsScreen() {
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [installOpen, setInstallOpen] = useState(false);
  const installEntry = useInstallGuideEntry();
  const [tourOpen, setTourOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const tour = useTour();
  const { session, profile } = useAuth();
  const buildInfo = Constants.expoConfig?.extra?.buildInfo;
  const builtAt = typeof buildInfo?.builtAt === 'string' ? new Date(buildInfo.builtAt) : null;
  const buildTime = builtAt && !Number.isNaN(builtAt.getTime())
    ? new Intl.DateTimeFormat('ko-KR', {
      timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).format(builtAt)
    : '확인할 수 없어요';

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.bar}>
        <Pressable accessibilityRole="button" accessibilityLabel="뒤로" onPress={() => router.back()} style={styles.tap}>
          <View style={styles.chevron} />
        </Pressable>
        <Text style={styles.barTitle}>설정</Text>
        <View style={styles.tap} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {profile ? (
          <Section title="계정">
            <Link label={`프로필 편집 · ${profile.display_name}`} onPress={() => setEditOpen(true)} />
            <Row label="아이디" value={`@${profile.username}`} />
            <Row label="이메일" value={session?.user.email ?? '–'} />
            <Link label="휴지통" onPress={() => router.push('/settings/trash')} />
            <Link label="비밀번호 바꾸기" onPress={() => setPasswordOpen(true)} />
            {isNativeApp() ? null : <Link label={installEntry.label} onPress={installEntry.onPress(() => setInstallOpen(true))} />}
            <Link label="닛팅 쓰는 법 다시 보기" onPress={() => setTourOpen(true)} />
          </Section>
        ) : null}

        <Section title="촬영 알림">
          <ReminderSettings />
        </Section>

        <Section title="약관과 문의">
          <Link label="이용약관" onPress={() => router.push('/legal/terms')} />
          <Link label="개인정보처리방침" onPress={() => router.push('/legal/privacy')} />
          <Link label={`문의: ${SUPPORT_EMAIL}`} onPress={() => void Linking.openURL(`mailto:${SUPPORT_EMAIL}`)} />
        </Section>

        <Section title="앱 정보">
          <Row label="화면 버전" value={Constants.expoConfig?.version ?? '확인할 수 없어요'} />
          <Row label="빌드 번호" value={typeof buildInfo?.revision === 'string' ? buildInfo.revision : '확인할 수 없어요'} />
          <Row label="빌드 시각" value={buildTime} />
          <Text style={styles.policy}>현재 화면 기준 · 한국 시간</Text>
        </Section>

        {session ? (
          <Section title="">
            <Link label="로그아웃" danger onPress={() => void signOut().then(() => router.replace('/(auth)/sign-in'))} />
            <Link label="계정 삭제" danger onPress={() => setDeleteOpen(true)} />
          </Section>
        ) : null}
      </ScrollView>

      <EditProfileSheet visible={editOpen} onClose={() => setEditOpen(false)} />
      <DeleteAccountSheet visible={deleteOpen} onClose={() => setDeleteOpen(false)} />
      {passwordOpen ? <ChangePasswordSheet onClose={() => setPasswordOpen(false)} /> : null}
      <TourSheet visible={tourOpen} onDone={() => { setTourOpen(false); tour.finish(); }} />
      <InstallGuide visible={installOpen} onClose={() => setInstallOpen(false)} />
    </SafeAreaView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      {title ? <Text style={styles.sectionTitle}>{title}</Text> : null}
      <View style={styles.card}>{children}</View>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue} numberOfLines={1}>{value}</Text>
    </View>
  );
}

function Link({ label, onPress, danger }: { label: string; onPress: () => void; danger?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.row}>
      <Text style={[styles.rowLabel, danger && styles.danger]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.bg },
  bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.md, paddingTop: space.sm },
  tap: { width: size.tap, height: size.tap, alignItems: 'center', justifyContent: 'center' },
  chevron: {
    width: 12, height: 12, borderLeftWidth: 2, borderBottomWidth: 2,
    borderColor: color.text, transform: [{ rotate: '45deg' }], marginLeft: 4,
  },
  barTitle: { flex: 1, textAlign: 'center', fontSize: fontSize.label, fontWeight: fontWeight.semibold, color: color.text },
  content: { padding: space.xl, gap: space.xl },
  section: { gap: space.sm },
  sectionTitle: { fontSize: fontSize.caption, color: color.textMuted, paddingHorizontal: space.xs },
  card: {
    backgroundColor: color.surface, borderWidth: size.hairline, borderColor: color.border,
    borderRadius: 12, paddingHorizontal: space.md,
  },
  row: {
    minHeight: size.tap + 4, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    gap: space.md, paddingVertical: space.sm,
  },
  rowLabel: { fontSize: fontSize.body, color: color.text },
  rowValue: { flex: 1, textAlign: 'right', fontSize: fontSize.caption, color: color.textMuted },
  danger: { color: color.danger },
  policy: {
    fontSize: fontSize.caption, color: color.textMuted, lineHeight: fontSize.caption * 1.7,
    paddingVertical: space.md,
  },
});
