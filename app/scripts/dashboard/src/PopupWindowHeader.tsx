import React, { FC, useRef } from "react";
import { useNavigationActions, useOnHeight, UseOnHeightCallback } from "./tree/hooks";
import { __ } from "./globals";
import { PopupWindowProps, ScreenNavigation, ScreenProps } from "./PopupWindow";
import { render } from "./helpers";
import classNames from "classnames";
import { EmulatedButton } from "./tree/EmulatedButton";

export type PopupWindowHeaderProps = Omit<ScreenNavigation, 'screenId'> & {
    currentScreenId: number,
    title: ScreenProps['title'],
    description?: ScreenProps['description'],
    onHeight?: UseOnHeightCallback,
    popupId: string,
    onClose?: () => void,
    onBack?: (fromScreenId: number, toScreenId: number) => void,
    screensLength: number,
    backLabel?: string,
    backId?: number,
    showNavigationButtons?: boolean, // default is true
} & Pick<PopupWindowProps, 'canGoBack'>

export const PopupWindowHeader: FC<PopupWindowHeaderProps> = ({
    popupId,
    title,
    description,
    onHeight,
    onClose,
    onBack,
    screensLength,
    backLabel,
    backId,
    canGoBack,
    currentScreenId,
    setCurrentScreenId,
    showNavigationButtons = true,
}) => {
    const ref = useOnHeight(onHeight)
    const { next } = useNavigationActions(currentScreenId, setCurrentScreenId)
    let showBackButton = showNavigationButtons

    if ((currentScreenId || 1) > 1 && typeof canGoBack === 'function') {
        const to = currentScreenId! - 1

        if (!canGoBack(to)) {
            showBackButton = false
        }
    }
    return <div ref={ref} className="w-full flex flex-col items-center mb-10">
        <div className="w-full space-y-12">
            <div className="relative flex justify-between w-full mt-6">
                {true &&
                    <button className={classNames('flex items-center space-x-1 text-1x text-gray-350', {
                        'invisible': !showBackButton,
                    })} disabled={!showBackButton} onClick={() => {
                        if (!showBackButton) return

                        if (currentScreenId === 1) {
                            onClose && onClose()
                        } else {
                            let targetScreenId: number

                            if (typeof backId === 'number') {
                                setCurrentScreenId(backId)
                                targetScreenId = backId
                            } else {
                                targetScreenId = currentScreenId! - 1
                                setCurrentScreenId(targetScreenId)
                                //targetScreenId = prev()
                            }

                            onBack && onBack(currentScreenId!, targetScreenId)
                        }
                    }}>
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5}
                            stroke="currentColor" className="w-4 h-4">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                        </svg>
                        <span className="text-1x">{backLabel || __('Back')}</span>
                    </button>}
                <div className="absolute left-1/2 translate-x-[-50%] text-4x font-black text-gray-200 tracking-[-0.3px]">
                    Coupons+
                </div>
                <EmulatedButton onClick={onClose}>
                    <div className="w-7 h-7 flex items-center justify-center rounded-full bg-gray-650 bg-opacity-80 hover:scale-[1.15] active:scale-[.96] transition-all ease">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
                            className="w-5 h-5 text-gray-250">
                            <path fillRule="evenodd"
                                d="M5.47 5.47a.75.75 0 0 1 1.06 0L12 10.94l5.47-5.47a.75.75 0 1 1 1.06 1.06L13.06 12l5.47 5.47a.75.75 0 1 1-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 0 1-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 0 1 0-1.06Z"
                                clipRule="evenodd" />
                        </svg>
                    </div>
                </EmulatedButton>
            </div>
            <div className="flex flex-col items-center space-y-2 text-center">
                <div className="relative flex items-center justify-center w-full">
                    <h2 className="max-w-100 text-7x leading-8 text-gray-900">{render(title)}</h2>
                </div>
                {description && render(description) &&
                    <p className="w-120 text-2x text-gray-400 text-center leading-[20px]">
                        {render(description)}
                    </p>}
            </div>
        </div>
    </div>
}
