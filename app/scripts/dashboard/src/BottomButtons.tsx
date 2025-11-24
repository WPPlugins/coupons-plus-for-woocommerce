import React, {FC} from "react";
import {useNavigationActions, useOnHeight, UseOnHeightCallback, UseScreenNavigationActions} from "./tree/hooks";
import {LargeButton} from "./tree/LargeButton";
import {__} from "./globals";
import {ScreenNavigation} from "./PopupWindow";
import {ScreenNavigation} from "./PopupWindow";
import {Button} from "./tree/cards/Button";

export type ButtonMeta = {
    label: string,
    onClick?: () => void,
}
export type BottomButtonsProps = ScreenNavigation & {
    onHeight?: UseOnHeightCallback,
    popupId: string,
    screensLength: number,
    contentWidth?: number,
    buttons?: ButtonMeta[],
}

export const BottomButtons: FC<BottomButtonsProps> = ({
                                                          onHeight,
                                                          popupId,
                                                          screensLength,
                                                          contentWidth,
                                                          buttons,
                                                          currentScreenId,
                                                          setCurrentScreenId
                                                      }) => {
    const ref = useOnHeight(onHeight)
    const {next} = useNavigationActions(currentScreenId, setCurrentScreenId)

    const isLast = currentScreenId === screensLength;

    return <div ref={ref} className="--absolute mt-2 bottom-0 py-4 flex items-center space-x-2"
                style={{width: contentWidth}}>
        {/*secondary, is always custom and is optional*/}
        {buttons?.[1] && <Button preset={'gray'} size={'large'} onClick={() => buttons[1].onClick?.()}>
            {buttons[1].label}
        </Button>}
        {/*primary, can be custom or fallback to default ("next", etc.)*/}
        <Button preset="blue" size="large" className="w-full" onClick={() => {
            if (buttons && buttons[0].onClick) {
                buttons[0].onClick()
            } else if (!isLast) {
                next()
            }
        }}>{buttons ? buttons[0].label : isLast ? __('Finish') : __('Next')}</Button>
    </div>

}
