import { FC, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Box, Button, Typography } from '@mui/material';
import Stack from '@mui/material/Stack';

// eslint-disable-next-line import/no-extraneous-dependencies
import { isEqual } from 'lodash';

import {
  ExclusionSettings,
  FullScreenSettings,
  NextStepSettings,
  OtherElementType,
  QuestionTypes,
  SectionSettings,
} from '@/modules/config/AppSettings';
import { useSettings } from '@/modules/context/SettingsContext';

import ExclusionSettingsView from './ExclusionSettingsView';
import FullScreenSettingsView from './FullScreenSettingsView';
import NextStepSettingsView from './NextStepSettingsView';
import SectionSettingsView from './SectionSettingsView';

// Older saved settings have no `beginExperimentText`; treat an empty value the
// same as a missing one so clearing the field doesn't count as a change.
const normalizeFullScreen = (
  settings: FullScreenSettings,
): FullScreenSettings => {
  const { beginExperimentText, ...rest } = settings;
  return beginExperimentText ? { ...rest, beginExperimentText } : rest;
};

const SettingsView: FC = () => {
  const { t } = useTranslation('translations', {
    keyPrefix: 'SETTINGS',
  });
  const {
    sectionSettings: sectionSavedState,
    fullScreenSettings: fullScreenSavedState,
    nextStepSettings: nextStepSettingsSavedState,
    exclusionSettings: exclusionSettingsSavedState,
    saveSettings,
  } = useSettings();

  const [sections, setSections] = useState<SectionSettings>(sectionSavedState);
  const [fullScreenSettings, setFullScreenSettings] =
    useState<FullScreenSettings>(fullScreenSavedState);
  const [nextStepSettings, setNextStepSettings] = useState<NextStepSettings>(
    nextStepSettingsSavedState,
  );
  const [exclusionSettings, setExclusionSettings] = useState<ExclusionSettings>(
    exclusionSettingsSavedState,
  );

  const questionOptions = useMemo(
    () =>
      sections.sections
        .flat()
        .filter((element) => element.type !== OtherElementType.Text)
        .map((element) => {
          if (element.type === QuestionTypes.LikertBlock) {
            return {
              value: element.name,
              label: element.description || element.name,
            };
          }

          return {
            value: element.name,
            label: element.question || element.name,
          };
        }),
    [sections.sections],
  );

  const sectionsChanged = !isEqual(sectionSavedState, sections);
  const fullScreenChanged = !isEqual(
    normalizeFullScreen(fullScreenSavedState),
    normalizeFullScreen(fullScreenSettings),
  );
  const nextStepChanged = !isEqual(
    nextStepSettingsSavedState,
    nextStepSettings,
  );
  const exclusionChanged = !isEqual(
    exclusionSettingsSavedState,
    exclusionSettings,
  );

  // Only save what changed: firing all four mutations at once lets each
  // mutation's refetch overwrite the optimistic values of the others.
  const saveAllSettings = (): void => {
    if (sectionsChanged) saveSettings('sectionSettings', sections);
    if (nextStepChanged) saveSettings('nextStepSettings', nextStepSettings);
    if (fullScreenChanged) {
      saveSettings(
        'fullScreenSettings',
        normalizeFullScreen(fullScreenSettings),
      );
    }
    if (exclusionChanged) saveSettings('exclusionSettings', exclusionSettings);
  };

  const disableSave =
    !sectionsChanged &&
    !fullScreenChanged &&
    !nextStepChanged &&
    !exclusionChanged;

  return (
    <Stack spacing={2}>
      <Typography variant="h4">{t('TITLE')}</Typography>
      <FullScreenSettingsView
        fullScreenSettings={fullScreenSettings}
        onChange={(newSetting: FullScreenSettings) => {
          setFullScreenSettings(newSetting);
        }}
      />
      <SectionSettingsView
        sectionSettings={sections}
        onChange={(newSetting: SectionSettings) => {
          setSections(newSetting);
        }}
      />
      <NextStepSettingsView
        nextStepSettings={nextStepSettings}
        onChange={(newSetting: NextStepSettings) => {
          setNextStepSettings(newSetting);
        }}
      />
      <ExclusionSettingsView
        exclusionSettings={exclusionSettings}
        questionOptions={questionOptions}
        onChange={(newSetting: ExclusionSettings) => {
          setExclusionSettings(newSetting);
        }}
      />
      <Box>
        <Button
          variant="contained"
          onClick={saveAllSettings}
          disabled={disableSave}
        >
          Save
        </Button>
      </Box>
    </Stack>
  );
};

export default SettingsView;
