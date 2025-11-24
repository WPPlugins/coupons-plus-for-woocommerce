import React, {FC, useLayoutEffect} from "react";
import {__} from "./globals";
import {CurrentDashboardSectionIdAtom} from "./tree/atoms";
import {onBFCacheRestore} from "web-vitals/dist/modules/lib/onBFCacheRestore";
import {TestablesSaver} from "./tree/TestablesSaver";
import {useOpenTestablesPopupWindow} from "./tree/useOpenTestablesPopupWindow";
import {EmulatedButton} from "./tree/EmulatedButton";
import {TreeDashboardSection} from "./tree/TreeDashboardSections";
import {Button} from "./tree/cards/Button";
import {NewTreeActions} from "./tree/NewTreeActions";
import {useAtomValue} from "jotai";
import {useViewPortDimensionsStyle} from "./tree/hooks";
import {GuidedPresets} from "./tree/sections/GuidedPresets";
import {DefaultWelcomeOptions} from "./tree/sections/DefaultWelcomeOptions";
import {Presets} from "./tree/sections/Presets";

export type WelcomeNodeProps = {}
//onBFCacheRestore();
export const Welcome: FC<WelcomeNodeProps> = ({}) => {
    const {width, height, top} = useViewPortDimensionsStyle()
    const [dimensions, setDimensions] = React.useState({width: 0, height: 0});
    const currentSectionId = useAtomValue(CurrentDashboardSectionIdAtom)

    useLayoutEffect(() => {
        const containerDimensions = document.querySelector('.react-flow__container')?.getBoundingClientRect();

        if (containerDimensions) {
            setDimensions(containerDimensions);
        }
    }, [])

    if (currentSectionId !== TreeDashboardSection.Offers) {
        return null
    }
    return <div className="absolute left-0 z-[1000000]" style={{
        width, height
    }}>
        <div className="relative space-y-6 flex flex-col items-center justify-center w-full h-full"
                                                                   style={{
                                                                       //background: 'radial-gradient(circle, rgb(219 219 203 / 90%) 20%, rgb(148 187 233 / 12%) 110%)',
                                                                       //background: 'radial-gradient(circle, rgb(219 219 203 / 90%) 20%, rgb(148 187 233 / 12%) 110%)',
                                                                       background: 'radial-gradient(circle, rgb(173 177 241 / 49%) 2%, rgb(255 255 255) 87%)',
                                                                   }}
        >
            <DefaultWelcomeOptions/>
        </div>
    </div>
}
