import React, {FC} from "react";
import { __, urls } from "../globals";
import {EmulatedButton} from "./EmulatedButton";
import {CurrentDashboardSectionIdAtom, PopupWindowsState, PopupWindowStateContext, TreeContextData} from "./atoms";
import {TestablesSaver} from "./TestablesSaver";
import {Button} from "./cards/Button";
import {TreeDashboardSection} from "./TreeDashboardSections";
import {useOpenTestablesPopupWindow} from "./useOpenTestablesPopupWindow";
import {useAtom} from "jotai/index";
import {useOpenPopupsCount} from "./hooks";
import {getPopupStackDimensionCalculators} from "./ulitilies";
import classNames from "classnames";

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

    return <div className="flex flex-col gap-3">
        <div className="flex flex-row items-center gap-4">
            <div className="space-y-1 flex flex-col items-center">
                <EmulatedButton
                    className="px-3 py-[6px] text-base font-medium rounded-full ---rounded-2 bg-blue-normal --bg-purple-tint-90 text-blue-10 flex items-center gap-1 hover:cursor-pointer relative z-[10] hover:scale-[1.03] active:scale-100 transition-all"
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
                        openTestablePopupWindow<{ suggestedScope: string | undefined }>({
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
            <p className="text-smaller-1 text-gray-500">{__('Or')}</p>
            <div className={'flex flex-col items-center gap-1   '}>
                <EmulatedButton className="px-3 py-[6px] text-base font-medium rounded-full ---rounded-2 !bg-gray-100/80 hover:!bg-gray-100/50 border-gray-150 text-gray-500 flex items-center gap-1 hover:cursor-pointer relative z-[10] hover:scale-[1.03] active:scale-100 transition-all" onClick={() => {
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
                </EmulatedButton>
            </div>
        </div>
        <div className={'flex items-center'}>
            <a href={urls.docs} target="_blank" className={classNames('relative  transition-all duration-200 flex gap-1 text-gray-800/60 text-smaller-1 w-full items-center justify-center', {
            })}>
                <span className="inline-flex items-center gap-1">
                    <span className="opacity-60">{__('Docs:')}</span>
                    <span className="font-medium">{__('Getting Started with Coupons+')}</span>
                </span>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="min-w-3 max-w-3 min-h-3 max-h-3">
                    <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm4.28 10.28a.75.75 0 0 0 0-1.06l-3-3a.75.75 0 1 0-1.06 1.06l1.72 1.72H8.25a.75.75 0 0 0 0 1.5h5.69l-1.72 1.72a.75.75 0 1 0 1.06 1.06l3-3Z" clipRule="evenodd" />
                </svg>
            </a>
        </div>
    </div>
}
