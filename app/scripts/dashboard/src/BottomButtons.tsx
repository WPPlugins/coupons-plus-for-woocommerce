import { FC, isValidElement, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { useNavigationActions, useOnHeight, UseOnHeightCallback, } from "./tree/hooks";
import {__} from "./globals";
import { type ScreenNavigation } from "./PopupWindow";
import {Button} from "./tree/cards/Button";
import classNames from "classnames";
import { useScreenIsTransitioning } from "./popup";
import { useIntersection } from 'react-use'
import { useAtomValue } from "jotai";
import { DrawerIsOpeningAtom } from "./tree/atoms";
import { IsScrollingDetectedByRenderedHeightContext } from "./ScrollDetection";
import { SmoothHeight } from "./tree/cards/SmoothHeight";
export type ButtonMeta = {
    label: string,
    onClick?: () => void,
}
export type BottomButtonsProps = ScreenNavigation & {
    onHeight?: UseOnHeightCallback,
    popupId: string,
    screensLength: number,
    contentWidth?: number,
    buttons?: (ButtonMeta | ReactNode)[],
}

export const BottomButtons: FC<BottomButtonsProps> = ({
    onHeight,
    popupId,
    screensLength,
    contentWidth,
    buttons,
    currentScreenId,
    setCurrentScreenId,
}) => {
    const [height, setHeight] = useState<number>(null)

    const ref = useOnHeight((height) => {
        onHeight?.(height)
        setHeight(height)
    });
    const { next } = useNavigationActions(currentScreenId, setCurrentScreenId);

    const screenIsTransitioning = useScreenIsTransitioning();
    const drawerIsAnimating = useAtomValue(DrawerIsOpeningAtom);

    const isLast = currentScreenId === screensLength;

    const primaryButton = buttons?.[0];
    const secondaryButton = buttons?.[1];

    const spyRef = useRef<HTMLDivElement | null>(null)
    const [, bumpSpyAttached] = useState(0)

    /* const setSpyRef = useCallback((node: HTMLDivElement | null) => {
        spyRef.current = node
        bumpSpyAttached(v => v + 1) // force a render *after* ref.current is committed
    }, []) */
    const bottomInset = height ? Math.max(0, height - 24) : 0;

    const intersection = useIntersection(spyRef, {
        rootMargin: `0px 0px -${bottomInset}px 0px`,
    });

    const spyInView = intersection ? intersection?.isIntersecting : true
    const containerOverflows = useContext(IsScrollingDetectedByRenderedHeightContext)
    const primaryButtonNowShown = !isValidElement(primaryButton) && !primaryButton

    return <>
        {true/* !screenIsTransitioning */ && <div ref={spyRef/* setSpyRef */}></div>}
        <div
            ref={ref}
            className={classNames(
                "isolate  pt-2 --pb-4 -mx-7 flex flex-col-reverse items-center gap-2 sticky w-full bottom-0 ",
                {
                    'pb-6': typeof containerOverflows === 'boolean' ? containerOverflows : false//!spyInView
                }
            )}
        >
            {<ProgressiveBlur isTransitioning={screenIsTransitioning} drawerIsOpening={drawerIsAnimating} heightClass={primaryButtonNowShown ? "h-16" : "h-25"} show={!spyInView} />}
            {!spyInView && !drawerIsAnimating && <div className="z-[1000] absolute left-1/2 -translate-x-1/2 -top-7">
                <div className="bg-gray-150 text-gray-350 border-gray-200/30 border-px min-w-7 max-w-7 min-h-7 max-h-7 flex items-center justify-center rounded-full">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="min-w-4 max-w-4 min-h-4 max-h-4">
                        <path fillRule="evenodd" d="M12 2.25a.75.75 0 0 1 .75.75v16.19l6.22-6.22a.75.75 0 1 1 1.06 1.06l-7.5 7.5a.75.75 0 0 1-1.06 0l-7.5-7.5a.75.75 0 1 1 1.06-1.06l6.22 6.22V3a.75.75 0 0 1 .75-.75Z" clipRule="evenodd" />
                    </svg>

                </div>
                {false && <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="text-gray-150 min-w-8 max-w-8 min-h-8 max-h-8">
                    <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm-.53 14.03a.75.75 0 0 0 1.06 0l3-3a.75.75 0 1 0-1.06-1.06l-1.72 1.72V8.25a.75.75 0 0 0-1.5 0v5.69l-1.72-1.72a.75.75 0 0 0-1.06 1.06l3 3Z" clipRule="evenodd" />
                </svg>}
            </div>
            }
            <SmoothHeight>
                <div className="relative z-10 flex flex-col-reverse items-center gap-2 w-full">
                    {/* secondary */}
                    {secondaryButton && (
                        <div className="flex flex-col gap-1 items-center w-full">
                            {isValidElement(secondaryButton) ? (
                                secondaryButton
                            ) : (
                                <Button
                                    preset={"gray"}
                                    size={"large"}
                                    onClick={() => secondaryButton.onClick?.()}
                                >
                                    {secondaryButton.label}
                                </Button>
                            )}
                            <p className="text-smaller-1 text-gray-350">
                                {__(
                                    "Select more specific products by combining this with another filter"
                                )}
                            </p>
                        </div>
                    )}
                    {/* primary */}
                    {isValidElement(primaryButton) ? (
                        primaryButton
                    ) : (primaryButton &&
                        <Button
                            preset="blue"
                            size="medium"
                            className={classNames('w-full', {
                                'h-0 overflow-hidden !p-0': !primaryButton
                            })}
                            onClick={() => {
                                if (buttons && primaryButton?.onClick) {
                                    primaryButton.onClick();
                                } else if (!isLast) {
                                    next();
                                }
                            }}
                        >
                            {buttons ? primaryButton?.label : isLast ? __("Apply") : __("Next")}
                        </Button>
                    )}
                </div>
            </SmoothHeight>
        </div>
    </>;
};

interface ProgressiveBlurProps {
    heightClass?: string;
    isTransitioning?: boolean;
    drawerIsOpening?: boolean
    show?: boolean
}

function ProgressiveBlur({
    heightClass = "h-30",
    isTransitioning = false,
    drawerIsOpening,
    show // basically when the content ain't scrollable
}: ProgressiveBlurProps) {

    // Keep your exact state logic, but ensure classes are mutually exclusive
    const showSolidFallback = isTransitioning || drawerIsOpening;

    return (
        <div
            className={`absolute bottom-0 -inset-x-7 ${heightClass} pointer-events-none z-0 overflow-hidden`}
        >
            {/* Blur & Background Layer */}
            <div
                className={classNames(
                    "absolute inset-0 transform-gpu transition-[opacity,background-color] ease duration-700",
                    {
                        'opacity-100': show,
                        'opacity-0': !show,
                    }
                )}
                style={
                    !isTransitioning
                        ? {
                            backdropFilter: "blur(20px)",
                            WebkitBackdropFilter: "blur(20px)",
                            maskImage:
                                "linear-gradient(to top, gray 20%, gray 70%, transparent 99%)",
                            WebkitMaskImage:
                                "linear-gradient(to top, gray 20%, gray 70%, transparent 99%)",
                        }
                        : {}
                }
            />

            {/* Gradient Fallback Layer */}
            <div
                className={classNames(
                    "absolute inset-0 bg-gradient-to-t from-gray-100 to-transparent transition-opacity duration-500",
                    {
                        'opacity-100': show && showSolidFallback,
                        'opacity-0': !show || !showSolidFallback,
                    }
                )}
            />

            {/* Gradient Overlay Layer */}
            <div
                className={classNames(
                    "absolute inset-0 bg-gradient-to-t from-gray/30 via-gray/10 to-transparent transition-opacity duration-700",
                    {
                        'opacity-100': show,
                        'opacity-0': !show,
                    }
                )}
            />
        </div>
    );
}
