import React, {FC, useEffect, useLayoutEffect} from "react";
import {Tree} from "./Tree";
import {atomsStore, CurrentDashboardSectionIdAtom, sidebarEdgeOffsetAtom, viewportDimensionsAtom} from "./tree/atoms";
import {Provider, useAtomValue, useSetAtom} from "jotai";
import {TestablesPopupWindow} from "./TestablesPopupWindow";
import {SelectActionPopupWindow} from "./tree/SelectActionPopupWindow";
import {SelectOptionRenderers} from "./tree/fields/SelectOptionRenderers";
import {PopupWindows} from "./tree/PopupWindows";
import {TreeSidebarLeft} from "./tree/TreeSidebarLeft";
import {TreeSidebarRight} from "./tree/TreeSidebarRight";
import {Offers} from "./tree/Offers";
import {TreeDashboardSection} from "./tree/TreeDashboardSections";
import {TreePresets} from "./tree/sections/TreePresets";
import classNames from "classnames";
import {useMeasure} from "react-use";
import {AddNewTreePopupWindow} from "./tree/AddNewTreePopupWindow";
import {Toaster} from "react-hot-toast";
import CouponURLsPanel from "./CouponURLsPanel";
import {TreeHeader} from "./tree/TreeHeader";
import {BuyXGetYSpecificProductWindow} from "./tree/BuyXGetYSpecificProductWindow";
import {BuyXGetYNotInCartNotificationPopupWindow} from "./tree/BuyXGetYNotInCartNotificationPopupWindow";
import {useViewPortDimensionsStyle} from "./tree/hooks";
import {TreePreferences} from "./tree/sections/TreePreferences";

export type TreeDashboardProps = {}

const OffersSection = {
    id: TreeDashboardSection.Offers,
    component: Tree
}

export const sections = [
    {
        id: TreeDashboardSection.Presets,
        component: TreePresets
    },
    {
        id: TreeDashboardSection.Url,
        component: CouponURLsPanel
    },
    {
        id: TreeDashboardSection.Advanced,
        component: TreePreferences
    }
]

// Inner component so that atom usage is inside Provider with atomsStore
const TreeDashboardContent: FC<{}> = () => {
    const {width, height, top, left} = useViewPortDimensionsStyle()
    const verticalOffset = useAtomValue(sidebarEdgeOffsetAtom)
    const currentSectionId = useAtomValue(CurrentDashboardSectionIdAtom)

    const setViewportDimensions = useSetAtom(viewportDimensionsAtom)

    //const [ref, {width, height}] = useMeasure<HTMLDivElement>()

    /*useEffect(() => {
        setViewportDimensions({width, height})
    }, [width, height]);*/

    const SelectedSectionComponent = sections.find(section => section.id !== OffersSection.id && section.id === currentSectionId)?.component

    return <SelectOptionRenderers>
        <div className="cp-dashboard fixed bg-white top-0 z-[1002] w-full"
             style={{
                 top,
                 left,
                 width,
                 height,
             }}
        >
            <TreeSidebarLeft/>
            <div className={classNames({
                'w-full h-full': true,
                'hidden': currentSectionId !== OffersSection.id
            })}>
                <OffersSection.component />
            </div>
            {SelectedSectionComponent && <SelectedSectionComponent/>}
            <TreeHeader />
            <TreeSidebarRight/>
            {/*
                WE HAVE TO SEPARATE THE SELECT ACTION AND THE CARD POPUP WINDOWS BECAUSE THERE'S AN ISSUE
                WHEN OPENING A POPUP WHILE INSIDE A SELECT ACTION POPUP
            */}
            <SelectActionPopupWindow/>
            <AddNewTreePopupWindow />
            <PopupWindows/>
            <BuyXGetYSpecificProductWindow />
            <BuyXGetYNotInCartNotificationPopupWindow />
            <div className="relative z-[1000000000]">
                <Toaster toastOptions={{}} containerStyle={{
                    top: top + verticalOffset
                }}/>
            </div>
        </div>
    </SelectOptionRenderers>
}

export const TreeDashboard: FC<TreeDashboardProps> = ({}) => {
    /**
     * The jotai atoms weren't updating properly so we'll use this wrapper
     */
    return <Provider store={atomsStore}>
        <TreeDashboardContent/>
    </Provider>
}
