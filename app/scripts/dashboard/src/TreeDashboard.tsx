import React, { FC } from "react";
import { Tree } from "./Tree";
import { atomsStore, CurrentDashboardSectionIdAtom, PrivacyPolicyWindowStateAtom, sidebarEdgeOffsetAtom, viewportDimensionsAtom } from "./tree/atoms";
import { Provider, useAtomValue, useSetAtom } from "jotai";
import { SelectActionPopupWindow } from "./tree/SelectActionPopupWindow";
import { SelectOptionRenderers } from "./tree/fields/SelectOptionRenderers";
import { PopupWindows } from "./tree/PopupWindows";
import { TreeMenus } from "./tree/TreeMenus";
import { TreeSidebarRight } from "./tree/TreeSidebarRight";
import { TreeDashboardSection } from "./tree/TreeDashboardSections";
import { TreePresets } from "./tree/sections/TreePresets";
import classNames from "classnames";
import { AddNewTreePopupWindow } from "./tree/AddNewTreePopupWindow";
import { Toaster } from "react-hot-toast";
import CouponURLsPanel from "./CouponURLsPanel";
import { BuyXGetYSpecificProductWindow } from "./tree/BuyXGetYSpecificProductWindow";
import { BuyXGetYNotInCartNotificationPopupWindow } from "./tree/BuyXGetYNotInCartNotificationPopupWindow";
import { useViewPortDimensionsStyle } from "./tree/hooks";
import { TreePreferences } from "./tree/sections/TreePreferences";
import { MobileBetaBadge } from "./tree/MobileBetaBadge";
import { ExamplesPopupWindow } from "./tree/ExamplesPopupWindow";
import { SelectMenuPopupWindows } from "./tree/SelectMenuPopupWindows";
import { ProUpgradePopupWindow } from "./tree/ProUpgradePopupWindow";
import { TestableCompositeOverlay } from "./tree/TestableCompositeOverlay";
import { TestableGroupModePopupWindow } from "./tree/TestableGroupModePopupWindow";
import { PrivacyPolicyPopupWindow } from "./tree/PrivacyPolicyPopupWindow";
import { DashboardHeader } from "./DashboardHeader";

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
    const { width, height, top, left } = useViewPortDimensionsStyle()
    const verticalOffset = useAtomValue(sidebarEdgeOffsetAtom)
    const currentSectionId = useAtomValue(CurrentDashboardSectionIdAtom)

    const setViewportDimensions = useSetAtom(viewportDimensionsAtom)

    //const [ref, {width, height}] = useMeasure<HTMLDivElement>()

    /*useEffect(() => {
        setViewportDimensions({width, height})
    }, [width, height]);*/

    const SelectedSectionComponent = sections.find(section => section.id !== OffersSection.id && section.id === currentSectionId)?.component

    return <SelectOptionRenderers>
        <div className="-relative cp-dashboard fixed bg-white top-0 z-[1002] w-full"
            style={{
                top,
                left,
                width,
                height,
            }}
        >
            <DashboardHeader />
            <div className="w-full h-full">
                <div className={classNames({
                    'w-full h-full': true,
                    'hidden': currentSectionId !== OffersSection.id
                })}>
                    <OffersSection.component />
                </div>
                {SelectedSectionComponent && <div className="grid grid-cols-1 h-full --pt-15 --px-8 bg-gray-150/50 overflow-scroll">
                    <SelectedSectionComponent />
                </div>}
                {false && <div className="absolute top-25 left-6  grid grid-cols-1 gap-3 rounded-2 bg-gray-400/10 px-2 py-2">
                    {[1, 2].map(() => <div className="grid grid-cols-1 gap-0 max-w-74 ">
                        <div className="flex gap-1 items-center text-gray-500 pl-2 mb-1">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                                className="min-w-4 min-h-4 max-w-4 max-h-4"
                            >
                                <path d="M10.5 1.875a1.125 1.125 0 0 1 2.25 0v8.219c.517.162 1.02.382 1.5.659V3.375a1.125 1.125 0 0 1 2.25 0v10.937a4.505 4.505 0 0 0-3.25 2.373 8.963 8.963 0 0 1 4-.935A.75.75 0 0 0 18 15v-2.266a3.368 3.368 0 0 1 .988-2.37 1.125 1.125 0 0 1 1.591 1.59 1.118 1.118 0 0 0-.329.79v3.006h-.005a6 6 0 0 1-1.752 4.007l-1.736 1.736a6 6 0 0 1-4.242 1.757H10.5a7.5 7.5 0 0 1-7.5-7.5V6.375a1.125 1.125 0 0 1 2.25 0v5.519c.46-.452.965-.832 1.5-1.141V3.375a1.125 1.125 0 0 1 2.25 0v6.526c.495-.1.997-.151 1.5-.151V1.875Z" />
                            </svg>
                            <h1 className="text-gray-550 text-smaller-1 font-medium">Preconditions</h1>
                        </div>
                        <div className="grid grid-cols-1 gap-0">
                            <div>
                                <div
                                    className="---h-10 ----hover:h-40 ---transition-all ---duration-300 flex items-center"
                                    style={{ height: 52 }}
                                >
                                    <div className="w-full">
                                        <div
                                            className="flex flex-col"
                                            style={{ transform: "none", transformOrigin: "50% 50% 0px" }}
                                        >
                                            <div className="">
                                                <div className="relative  p-px transition-all duration-300 scale-100 hover:scale-[1.03] active:scale-[.98] rounded-[24px] border-yetanotherpurple-40">
                                                    <div className="absolute top-1/2 -left-1 --translate-x-[-50%] translate-y-[-50%] --bg-gray-300 w-full h-full ----p-3 ----pr-7 box-content" />
                                                    <div
                                                        className="relative overflow-hidden border-2 transition duration-300 border-yetanotherpurple-30 rounded-[20px]"
                                                        style={{ transform: "none", transformOrigin: "50% 50% 0px" }}
                                                    >
                                                        <button
                                                            type="button"
                                                            className="group flex space-x-2 items-center w-full border-b-px border-yetanotherpurple-30 border-opacity-50 last:border-none transition-all bg-yetanotherpurple-10 bg-opacity-[.28] !backdrop-blur-[12px] hover:bg-yetanotherpurple-20 backdrop-blur-[8px] py-[6px] pl-[6px] pr-3"
                                                        >
                                                            <div className="relative z-10 flex items-center justify-center min-w-5 min-h-5 max-w-5 max-h-5 rounded-4 bg-yetanotherpurple-normal group-hover:rounded-full transition duration-300 hover:scale-[1.08] active:scale-[.98]">
                                                                <svg
                                                                    xmlns="http://www.w3.org/2000/svg"
                                                                    viewBox="0 0 24 24"
                                                                    fill="currentColor"
                                                                    className="size-6 relative z-10 min-w-3 max-w-3 min-h-3 max-h-3 transition duration-500  text-white scale-100 group-hover:scale-0"
                                                                >
                                                                    <path
                                                                        fillRule="evenodd"
                                                                        d="M1.5 6.375c0-1.036.84-1.875 1.875-1.875h17.25c1.035 0 1.875.84 1.875 1.875v3.026a.75.75 0 0 1-.375.65 2.249 2.249 0 0 0 0 3.898.75.75 0 0 1 .375.65v3.026c0 1.035-.84 1.875-1.875 1.875H3.375A1.875 1.875 0 0 1 1.5 17.625v-3.026a.75.75 0 0 1 .374-.65 2.249 2.249 0 0 0 0-3.898.75.75 0 0 1-.374-.65V6.375Zm15-1.125a.75.75 0 0 1 .75.75v.75a.75.75 0 0 1-1.5 0V6a.75.75 0 0 1 .75-.75Zm.75 4.5a.75.75 0 0 0-1.5 0v.75a.75.75 0 0 0 1.5 0v-.75Zm-.75 3a.75.75 0 0 1 .75.75v.75a.75.75 0 0 1-1.5 0v-.75a.75.75 0 0 1 .75-.75Zm.75 4.5a.75.75 0 0 0-1.5 0V18a.75.75 0 0 0 1.5 0v-.75ZM6 12a.75.75 0 0 1 .75-.75H12a.75.75 0 0 1 0 1.5H6.75A.75.75 0 0 1 6 12Zm.75 2.25a.75.75 0 0 0 0 1.5h3a.75.75 0 0 0 0-1.5h-3Z"
                                                                        clipRule="evenodd"
                                                                    />
                                                                </svg>
                                                                <svg
                                                                    xmlns="http://www.w3.org/2000/svg"
                                                                    viewBox="0 0 20 20"
                                                                    fill="currentColor"
                                                                    className="min-w-4 min-h-4 max-w-4 max-h-4 scale-0 group-hover:scale-100 absolute top-1/2 left-1/2 translate-x-[-50%] translate-y-[-50%] transition duration-400 text-gray-100"
                                                                >
                                                                    <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
                                                                </svg>
                                                            </div>{" "}
                                                            <div className="w-full flex items-center space-x-2 justify-between">
                                                                <div className="font-medium text-left space-y-[2px]">
                                                                    <div className="text-smaller-1 leading-3 text-yetanotherpurple-shade-200  whitespace-nowrap">
                                                                        Usage Limits
                                                                    </div>
                                                                    <div className="text-base leading-5 text-gray-650">
                                                                        <div className="flex flex-row items-center gap-2">
                                                                            <div className="flex items-center gap-1">
                                                                                <span>1</span>{" "}
                                                                                <span className="opacity-80">max.</span>{" "}
                                                                                <span className="opacity-80">globally</span>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </button>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        className="absolute inline-flex items-center flex-shrink-0 justify-center space-x-1 group py-2 px-2 transition-all duration-500 top-0 -translate-y-full -right-2 opacity-0"
                                                    >
                                                        <div className="h-4 w-4 flex items-center justify-center rounded-full bg-gray-200 text-gray-500 group-hover:bg-gray-350 group-hover:text-gray-700 flex-1 transition-all duration-500">
                                                            <svg
                                                                xmlns="http://www.w3.org/2000/svg"
                                                                fill="none"
                                                                viewBox="0 0 24 24"
                                                                strokeWidth="1.5"
                                                                stroke="currentColor"
                                                                className="h-3 w-3"
                                                            >
                                                                <path
                                                                    strokeLinecap="round"
                                                                    strokeLinejoin="round"
                                                                    d="M6 18 18 6M6 6l12 12"
                                                                />
                                                            </svg>
                                                        </div>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-[-5px]">
                                    <div className="flex items-center flex-col">
                                        <svg
                                            width={8}
                                            height={16}
                                            viewBox="0 0 8 16"
                                            fill="none"
                                            xmlns="http://www.w3.org/2000/svg"
                                            className="text-yetanotherpurple-20 rotate-90"
                                        >
                                            <path
                                                d="M2.09815e-06 2.95642e-06C2.12173 3.23465e-06 4.15656 0.842858 5.65686 2.34315C7.15715 3.84344 8 5.87827 8 8C8 10.1217 7.15715 12.1566 5.65685 13.6569C4.15656 15.1571 2.12173 16 9.53674e-07 16L1.04907e-06 8L2.09815e-06 2.95642e-06Z"
                                                fill="currentColor"
                                            />
                                        </svg>
                                        <div
                                            className="relative z-10 bg-yetanotherpurple-20 h-5 -mt-1"
                                            style={{ width: 1 }}
                                        />
                                        <button
                                            className="relative  group flex items-center  rounded-3 space-x-1 bg-yetanotherpurple-10 hover:bg-yetanotherpurple-80 transition
                       px-1 py-[2px]"
                                        >
                                            <svg
                                                width={12}
                                                height={12}
                                                viewBox="0 0 12 12"
                                                fill="none"
                                                xmlns="http://www.w3.org/2000/svg"
                                                className="text-yetanotherpurple-80 text-yetanotherpurple-80"
                                            >
                                                <rect
                                                    y="1.90735e-06"
                                                    width={12}
                                                    height={12}
                                                    rx={6}
                                                    fill="currentColor"
                                                />
                                                <path
                                                    d="M6 3V9M9 6H3"
                                                    stroke="#EEEEF9"
                                                    strokeWidth="1.5"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                            <span className=" font-medium transition whitespace-nowrap text-yetanotherpurple-70 group-hover:text-yetanotherpurple-10 uppercase text-smaller-3">
                                                OR
                                            </span>{" "}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>)}
                </div>}

                <TreeSidebarRight />
                {/* --popups start--
                    WE HAVE TO SEPARATE THE SELECT ACTION AND THE CARD POPUP WINDOWS BECAUSE THERE'S AN ISSUE
                    WHEN OPENING A POPUP WHILE INSIDE A SELECT ACTION POPUP
                */}
                <SelectActionPopupWindow />
                <AddNewTreePopupWindow />
                <ProUpgradePopupWindow />
                <TestableGroupModePopupWindow />
                <PopupWindows />
                <BuyXGetYSpecificProductWindow />
                <BuyXGetYNotInCartNotificationPopupWindow />
                <PrivacyPolicyPopupWindow />
                <ExamplesPopupWindow />
                <SelectMenuPopupWindows />
                <TestableCompositeOverlay />
                {/* --popups end--*/}
                <MobileBetaBadge />
                <div className="relative z-[1000000000]">
                    <Toaster
                        toastOptions={{}}
                        containerClassName="cp-hot-toast-container"
                        containerStyle={{
                            top: top + verticalOffset
                        }} />
                </div>

            </div>
        </div>
    </SelectOptionRenderers>
}

export const TreeDashboard: FC<TreeDashboardProps> = ({ }) => {
    /**
     * The jotai atoms weren't updating properly so we'll use this wrapper
     */
    return <Provider store={atomsStore}>
        <TreeDashboardContent />
    </Provider>
}
