import React, {FC} from "react";
import {__} from "../globals";
import {EmulatedButton} from "./EmulatedButton";
import {CurrentDashboardSectionIdAtom, PopupWindowsState, PopupWindowStateContext, TreeContextData} from "./atoms";
import {TestablesSaver} from "./TestablesSaver";
import {Button} from "./cards/Button";
import {TreeDashboardSection} from "./TreeDashboardSections";
import {useOpenTestablesPopupWindow} from "./useOpenTestablesPopupWindow";
import {useAtom} from "jotai/index";
import {useOpenPopupsCount} from "./hooks";
import {getPopupStackDimensionCalculators} from "./ulitilies";

export type NewTreeActionsProps = {
    onClose?: PopupWindowsState['onClose']
    onselectelegible?: () => void,
    onTemplateActionSelected?: () => void,
}

export const NewTreeActions: FC<NewTreeActionsProps> = ({onClose, onselectelegible, onTemplateActionSelected}) => {
    const openTestablePopupWindow = useOpenTestablesPopupWindow();
    const [currentSectionId, setCurrentSectionId] = useAtom(CurrentDashboardSectionIdAtom)
    const popupsCount = useOpenPopupsCount()
    const stackDimensions = getPopupStackDimensionCalculators( popupsCount)

    return <div className="flex flex-col gap-2">
        <div className="space-y-1 flex flex-col items-center">
            {false && <span className="text-base text-gray-500">{__('Select target products' /*'Select eligible cart items'*/)}</span>}
            <EmulatedButton
                className="px-4 py-2 text-base font-medium rounded-full ---rounded-2 bg-blue-normal --bg-purple-tint-90 text-blue-10 flex items-center gap-1 hover:cursor-pointer relative z-[10] hover:scale-[1.03] active:scale-100 transition-all"
                onClick={() => {
                    // @ts-ignore
                    const context = {
                        id: 'welcome',
                        scope: 'tree-node',
                        data: {
                            componentType: 'filter',
                            targetType: 'root', // root | testableComposite
                            targetId: null, // string id if testableComposite, index if root (eg: 0 for the first root, 1 for the second root, etc)
                            suggestedScopeExperienceSelector: true, // this one for showing the promo selector for the testables
                            onClose: (data) => {
                                // this is new because we changed the popups arch.
                                // basically we now want to only close it on success. there mya be zombie comments that may suggest otherwise but this is the newest comment i promise
                                if (data.status === 'success') {
                                    onClose?.(data);
                                }
                            },
                            showTabs: false,
                            ...getPopupStackDimensionCalculators(popupsCount)
                        }
                    } as PopupWindowStateContext<TreeContextData>

                    openTestablePopupWindow<{suggestedScope: string | undefined}>({
                        // @ts-ignore
                        context,
                        onClose: (data) => {
                            if (data.status !== 'success' || !data.components) {
                                return
                            }

                            // @ts-ignore
                            const saver = new TestablesSaver(context)
                            // @ts-ignore
                            saver.add(data.components, data.extraData)
                        }
                    })
                }}>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="min-w-5 max-w-5 min-h-5 max-h-5">
                    <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12.75 9a.75.75 0 0 0-1.5 0v2.25H9a.75.75 0 0 0 0 1.5h2.25V15a.75.75 0 0 0 1.5 0v-2.25H15a.75.75 0 0 0 0-1.5h-2.25V9Z" clipRule="evenodd" />
                </svg>
                <span>{__('Configure offer')}</span>
            </EmulatedButton>
        </div>
        <div className={'flex flex-col items-center gap-1   '}>
            <p className="text-smaller-1 text-gray-500">{__('Or')}</p>
            <Button preset={'white'} size={'medium'} onClick={() => {
                setCurrentSectionId(TreeDashboardSection.Presets)
                // close it, again as commented we now have to close the new tree popup manually
                onClose?.({})
            }}>
                <div className="flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="min-w-4 min-h-4 max-w-4 max-h-4">
                        <path d="M12.378 1.602a.75.75 0 0 0-.756 0L3 6.632l9 5.25 9-5.25-8.622-5.03ZM21.75 7.93l-9 5.25v9l8.628-5.032a.75.75 0 0 0 .372-.648V7.93ZM11.25 22.18v-9l-9-5.25v8.57a.75.75 0 0 0 .372.648l8.628 5.033Z" />
                    </svg>
                    {__('Start from a template')}
                </div>
            </Button>
        </div>
    </div>
}
