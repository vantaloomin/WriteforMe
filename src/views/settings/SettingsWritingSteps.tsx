/**
 * @module views/settings/SettingsWritingSteps
 * What is done before and after the text of a scene, and how the outline is planned.
 */

import { ChoiceBar, SettingGroup, SettingRow, Switch } from '@/components';
import { CHARACTER_LINES_CHOICES } from '@/domain/cast';
import { DEFAULT_SLOP_CONFIG } from '@/domain/slop';
import { useFeatureOptionsStore } from '@/stores';
import type { SettingsPipelineTabProps } from './settingsTypes';

const SECOND_PASS = 'Second pass on each scene';
const OWN_LINES = 'Characters write their own lines';
const REAL_NAMES = 'Names of the time and place';
const BOOKENDS = 'Bookends outline';

type SettingsWritingStepsProps = Pick<
    SettingsPipelineTabProps,
    'enableStylePolish' | 'setEnableStylePolish' | 'slopConfig' | 'setSlopConfig'
>;

export function SettingsWritingSteps(props: SettingsWritingStepsProps) {
    const { enableStylePolish, setEnableStylePolish, slopConfig, setSlopConfig } = props;
    const options = useFeatureOptionsStore((state) => state.options);
    const setOption = useFeatureOptionsStore((state) => state.setOption);
    return (
        <SettingGroup>
            <SettingRow
                title={SECOND_PASS}
                help="Smooths the rhythm and adds sensory detail. Every scene takes longer and costs more."
            >
                <Switch checked={enableStylePolish} onChange={setEnableStylePolish} name={SECOND_PASS} />
            </SettingRow>
            <SettingRow
                title={OWN_LINES}
                help="Up to four people in a scene are first asked what they want and what they would say, knowing only what they know. Adds a call for each."
            >
                <ChoiceBar
                    size="sm"
                    name={OWN_LINES}
                    value={options.characterLines}
                    options={CHARACTER_LINES_CHOICES}
                    onChange={(mode) => setOption('characterLines', mode)}
                />
            </SettingRow>
            <SettingRow
                title={REAL_NAMES}
                help="The planner is offered real names that fit the story, and made-up ones are flagged."
            >
                <Switch
                    checked={slopConfig?.enableNameBank !== false}
                    onChange={(isOn) =>
                        setSlopConfig((prev) => ({ ...(prev || DEFAULT_SLOP_CONFIG), enableNameBank: isOn }))
                    }
                    name={REAL_NAMES}
                />
            </SettingRow>
            <SettingRow
                title={BOOKENDS}
                help="An experiment. The last scene, the inciting incident and the midpoint are fixed first, and the outline is planned toward them. Adds five short calls to the next outline."
            >
                <Switch
                    checked={options.bookendsOutline}
                    onChange={(isOn) => setOption('bookendsOutline', isOn)}
                    name={BOOKENDS}
                />
            </SettingRow>
        </SettingGroup>
    );
}
