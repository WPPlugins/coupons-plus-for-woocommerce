import { FC } from "react";
import { useAtomValue } from "jotai";
import { PermissionToLoadRemoteAtom } from "../atoms";
import { PresetsHaveNoPermissionToLoad } from "./PresetsHaveNoPermissionToLoad";
import { GuidedPresets } from "./GuidedPresets";
import { PresetDecoration } from "./PresetDecoration";

export type PresetsProps = {
}

export const Presets: FC<PresetsProps> = ({}) => {
    const havePermissionToLoadPresets = useAtomValue(PermissionToLoadRemoteAtom);

    if (!havePermissionToLoadPresets) {
        return <PresetsHaveNoPermissionToLoad decoration={<PresetDecoration />} />
    }

    return <GuidedPresets/>
}
