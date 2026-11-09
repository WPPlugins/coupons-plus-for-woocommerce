import React, { FC, lazy, Suspense, useEffect, useRef, useState } from "react";
import {__} from "../../globals";
import type { ComponentRuntimeData, ComponentRuntimeDataWithParentType } from "../components";
import type { BuyXGetXOptions } from "./BuyXGetX.card";
import { FieldType } from "../fields";
import { EmulatedButton } from "../EmulatedButton";
import classNames from "classnames";
import { SmoothHeight } from "./SmoothHeight";


export type DuplicateFieldsProps = {
    componentRuntimeData: ComponentRuntimeDataWithParentType<BuyXGetXOptions>
    onUpdate?: (data) => void,
}

const SingleFieldRenderer = lazy(() =>
    import('../../Fields').then(module => ({default: module.SingleFieldRenderer}))
);

// this component seems to unmount on update so we have to set the opened state here. yes, this will make subsequent getx opens show this but its better than the buggy impl. when switching from 'duplicate' to 'fix' and have the uh section close on us
const enabledIt = { current: false }
export const DuplicateFields: FC<DuplicateFieldsProps> = ({componentRuntimeData, onUpdate}) => {
    const [isEnabled, setIsEnabled] = useState(false)
    const canShow = isEnabled || componentRuntimeData.options.quantityType === 'duplicate' || enabledIt.current

    useEffect(() => {
        // always open it
        if (canShow) {
            enabledIt.current = true
        }
    }, [canShow])

    return <div className="mt-4">
        <div>
            <div className="pt-4 w-full rounded-1 flex flex-col gap-5 bg-gray-100/80 p-4">
                <EmulatedButton onClick={setIsEnabled.bind(this, true)} className={classNames("w-full", { 'cursor-default': canShow })}>
                    <h2 className="text-base text-gray-600/60 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="min-w-4 max-w-4 min-h-4 max-h-4">
                                <path fillRule="evenodd" d="M10.5 3.798v5.02a3 3 0 0 1-.879 2.121l-2.377 2.377a9.845 9.845 0 0 1 5.091 1.013 8.315 8.315 0 0 0 5.713.636l.285-.071-3.954-3.955a3 3 0 0 1-.879-2.121v-5.02a23.614 23.614 0 0 0-3 0Zm4.5.138a.75.75 0 0 0 .093-1.495A24.837 24.837 0 0 0 12 2.25a25.048 25.048 0 0 0-3.093.191A.75.75 0 0 0 9 3.936v4.882a1.5 1.5 0 0 1-.44 1.06l-6.293 6.294c-1.62 1.621-.903 4.475 1.471 4.88 2.686.46 5.447.698 8.262.698 2.816 0 5.576-.239 8.262-.697 2.373-.406 3.092-3.26 1.47-4.881L15.44 9.879A1.5 1.5 0 0 1 15 8.818V3.936Z" clipRule="evenodd" />
                            </svg>
                            <div>{__('Advanced')}</div>
                        </div>
                        {!canShow && <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="min-w-5 max-w-5 min-h-5 max-h-5">
                            <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
                        </svg>}
                    </h2>
                </EmulatedButton>
                {canShow && <SmoothHeight>
                    <Suspense fallback={null}>
                        <SingleFieldRenderer componentRuntimeData={componentRuntimeData} onUpdate={onUpdate} field={{
                            id: 'quantityType',
                            title: __('Experimental mode'),
                            renderType: FieldType.Tab,
                            fieldOptions: {
                                direction: 'vertical',
                            },
                            fieldProps: {
                                scrollWhenSelected: true
                            }
                        }} />
                    </Suspense>
                </SmoothHeight>}
            </div>
        </div>
    </div>
}
