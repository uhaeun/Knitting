import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { useCreateProject } from '@/features/project/queries';
import { formatMonthDay, todayIso } from '@/shared/lib/dates';
import { showAlert } from '@/shared/lib/dialog';
import { BottomSheet } from '@/shared/ui/BottomSheet';
import { Button } from '@/shared/ui/Button';
import { DateField } from '@/shared/ui/DateField';
import { Field } from '@/shared/ui/Field';
import { color, fontSize, space } from '@/shared/ui/tokens';

type Props = {
  visible: boolean;
  onClose: () => void;
  onCreated?: (projectId: string) => void;
};

/** 시안 1b. 1주차는 시작일 = 오늘 고정 (날짜 선택기는 나중). */
export function CreateProjectSheet({ visible, onClose, onCreated }: Props) {
  const [name, setName] = useState('');
  const create = useCreateProject();
  const today = todayIso();
  const [startedAt, setStartedAt] = useState(today);
  const canSubmit = name.trim().length > 0 && !create.isPending;

  const submit = () => {
    create.mutate(
      { name, started_at: startedAt, default_visibility: 'private' },
      {
        onSuccess: (p) => {
          setName('');
          setStartedAt(today);
          onClose();
          onCreated?.(p.id);
        },
        onError: (e) => showAlert('저장하지 못했어요', e instanceof Error ? e.message : String(e)),
      },
    );
  };

  return (
    <BottomSheet visible={visible} title="편물 만들기" onClose={onClose}>
      <Field
        label="편물 이름"
        value={name}
        onChangeText={setName}
        placeholder="예: 회색 라글란 스웨터"
        maxLength={50}
        autoFocus
        returnKeyType="done"
        onSubmitEditing={canSubmit ? submit : undefined}
      />
      <DateField label="시작일" value={startedAt} onChange={setStartedAt} max={today} />
      {startedAt !== today ? <Text style={styles.label}>{formatMonthDay(startedAt)}부터 뜬 편물이에요</Text> : null}
      <Button label="만들기" large onPress={submit} disabled={!canSubmit} style={styles.action} />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: fontSize.caption, color: color.textMuted },
  action: { marginTop: space.sm },
});
