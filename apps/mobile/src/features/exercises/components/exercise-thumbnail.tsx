import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ComponentProps } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import type { Equipment } from '../../../db/schema';
import { colors } from '../../../ui/theme';
import { getExerciseImage } from '../catalog/exercise-images';
import type { Exercise } from '../exercise-repository';
import { useT } from '../../../i18n/use-language';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

const EQUIPMENT_ICONS: Record<Equipment, IconName> = {
  barbell: 'weight-lifter',
  dumbbell: 'dumbbell',
  machine: 'cog-outline',
  cable: 'vector-line',
  bodyweight: 'human-handsup',
  other: 'shape-outline',
};

interface ExerciseThumbnailProps {
  exercise: Pick<Exercise, 'imageKey' | 'equipment'>;
  size: number;
}

export function ExerciseThumbnail({ exercise, size }: ExerciseThumbnailProps) {
  const t = useT();
  const source = getExerciseImage(exercise.imageKey);
  const frame = { width: size, height: size, borderRadius: size / 6 };

  if (!source) {
    return (
      <View style={[styles.placeholder, frame]} accessibilityLabel={t('exercises.noImage')}>
        <MaterialCommunityIcons name={EQUIPMENT_ICONS[exercise.equipment]} size={size / 2} color={colors.textMuted} />
      </View>
    );
  }

  return <Image source={source} style={[styles.image, frame]} resizeMode="cover" />;
}

const styles = StyleSheet.create({
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceAlt,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  image: { backgroundColor: '#ffffff' },
});
