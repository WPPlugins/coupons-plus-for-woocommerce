import React, { createContext, FC, ReactNode } from "react";
import { useOnHeight, UseOnHeightCallback } from "./tree/hooks";
import { __ } from "./globals";
import { PopupWindowProps, ScreenNavigation, ScreenProps, type onScreenContentTabChange, type ScreenContentTab } from "./PopupWindow";
import { render } from "./helpers";
import classNames from "classnames";
import { EmulatedButton } from "./tree/EmulatedButton";
import Tippy from "@tippyjs/react/headless";
import { sticky } from 'tippy.js';
import { ShowMore } from "@re-dev/react-truncate";
import { Color, ColorWithCustomTint, resolveTint } from "./tree/Color";
import { colors } from "./tree/Colors";
import { useIsPresent } from "motion/react";
import { type ComponentType } from "./tree/ComponentsMeta";
import { SmoothHeight } from "./tree/cards/SmoothHeight";
import { useAtomValue } from "jotai";
import { DrawerIsOpeningAtom } from "./tree/atoms";
import { InlineLinkText } from "./tree/fields/InlineLinks";

export const CurrentComponentType = createContext<ComponentType | null>(null)
export type PopupWindowHeaderProps = Omit<ScreenNavigation, 'screenId'> & {
    currentScreenId: number,
    icon?: ReactNode,
    title: ScreenProps['title'],
    bellowTitle?: ReactNode,
    description?: ScreenProps['description'],
    tabs?: ScreenContentTab[],
    selectedTab?: ScreenContentTab['id'],
    onSelectedTab?: onScreenContentTabChange,
    onHeight?: UseOnHeightCallback,
    popupId: string,
    screenIsTransitioning: boolean
    onClose?: () => void,
    onBack?: (fromScreenId: number, toScreenId: number) => void,
    screensLength: number,
    backLabel?: string,
    backId?: number,
    showNavigationButtons?: boolean, // default is true,
    centeredContent?: ReactNode,
    color?: Color | ColorWithCustomTint,
} & Pick<PopupWindowProps, 'canGoBack'>

const stripHtmlTags = (text: string): string => {
    return text.replace(/<[^>]*>/g, ' ')
}

const getTextFromNode = (node: ReactNode): string => {
    if (node === null || node === undefined || typeof node === 'boolean') {
        return ''
    }

    if (typeof node === 'string') {
        return stripHtmlTags(node)
    }

    if (typeof node === 'number') {
        return String(node)
    }

    return React.Children.toArray(node).map((child) => {
        if (typeof child === 'string') {
            return stripHtmlTags(child)
        }

        if (typeof child === 'number') {
            return String(child)
        }

        if (React.isValidElement(child)) {
            return getTextFromNode(child.props.children)
        }

        return ''
    }).join(' ')
}

export const PopupWindowHeader: FC<PopupWindowHeaderProps> = ({
    popupId,
    title,
    bellowTitle,
    icon,
    description,
    tabs,
    selectedTab,
    onSelectedTab,
    onHeight,
    screenIsTransitioning,
    onClose,
    onBack,
    screensLength,
    backLabel,
    backId,
    canGoBack,
    currentScreenId,
    setCurrentScreenId,
    showNavigationButtons = true,
    centeredContent,
    color,
}) => {
    const ref = useOnHeight(onHeight)
    const drawerIsOpening = useAtomValue(DrawerIsOpeningAtom)
    //debugger
    const themeColor = color || colors.purple
    let showBackButton = showNavigationButtons
    const screenIsUp = useIsPresent()

    if ((currentScreenId || 1) > 1 && typeof canGoBack === 'function') {
        const to = currentScreenId! - 1

        if (!canGoBack(to)) {
            showBackButton = false
        }
    }
    const renderedTitle = render(title)
    const resolvedDescription = typeof description === 'function' ? description() : description
    const normalizedDescription = formatText(getTextFromNode(resolvedDescription).replace(/[ \t]+/g, ' ').trim())


    return <header ref={ref} className="w-full flex flex-col gap-4 items-center --mb-3">
        <div className="w-full space-y-1 --bg-purple-tint-10 --bg-opacity-40 --border-px --border-purple-tint-10 --bg-gray-150 --bg-opacity-50 rounded-t-1 --mt-3 -mx-20-- --w-[calc(100%+56px)] --px-6 --px-2 --border-b-px border-gray-150">
            {false && <div className="relative flex justify-between w-full mt-6">
                {/** back button used to go here */}
                <div className="absolute left-1/2 translate-x-[-50%] text-4x font-black text-gray-200 tracking-[-0.3px]">
                    {centeredContent ?? (false && 'Coupons+')}
                </div>
                <div className="relative w-7 h-7 overflow-visible">
                    <EmulatedButton onClick={onClose} className="absolute right-0 top-0 z-10">
                        <div className="group">
                            <div className="flex items-center justify-end gap-1 rounded-full bg-gray-200 bg-opacity-80 group-hover:bg-gray-150 group-hover:bg-opacity-90 active:scale-[.96] transition-all duration-200 ease-out w-7 h-7 group-hover:rounded-2 group-hover:pl-3 group-hover:w-auto overflow-hidden">
                                <span className="text-1x text-gray-400  whitespace-nowrap opacity-0 max-w-0 group-hover:opacity-100 group-hover:max-w-20 transition-all duration-200 ease-out overflow-hidden">
                                    {__('Cancel')}
                                </span>
                                <div className="flex items-center justify-center w-7 h-7 flex-shrink-0">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
                                        className="w-5 h-5 text-gray-400">
                                        <path fillRule="evenodd"
                                            d="M5.47 5.47a.75.75 0 0 1 1.06 0L12 10.94l5.47-5.47a.75.75 0 1 1 1.06 1.06L13.06 12l5.47 5.47a.75.75 0 1 1-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 0 1-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 0 1 0-1.06Z"
                                            clipRule="evenodd" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </EmulatedButton>
                </div>
            </div>}
            {(renderedTitle || resolvedDescription) && <div className={classNames("flex flex-col gap-6 --bg-gray-150 bg-opacity-50 rounded-2 --px-7 --pt-3 -mx-5-- ", {
                'pb-5': !tabs?.length,
                'pb-3': tabs?.length,
            })}>
                {true &&
                    <Tippy
                        zIndex={10_001} // overlay has 10k
                        visible={showBackButton && screenIsUp && !drawerIsOpening}
                        placement="left-start"
                        delay={[0, 0]}
                        appendTo={document.body}
                        plugins={[sticky]}
                        sticky="reference"
                        interactive
                        render={(attrs) => (
                            <>
                                <style>{`
                                    @keyframes drawerFadeIn {
                                    0% { opacity: 0; transform: scale(0.96); }
                                    100% { opacity: 1; transform: scale(1); }
                                    }
                                `}</style>
                                <div
                                    key={currentScreenId}
                                    className="mr-10"
                                    style={{
                                        pointerEvents: 'auto',
                                        // 2. Name matches the keyframe exactly (drawerFadeIn):
                                        animation: 'drawerFadeIn 150ms ease-out 200ms both',
                                    }}

                                    {...attrs}
                                >
                                    <div className={classNames('', {
                                        'invisible pointer-events-none': !showBackButton,
                                    })}>
                                        <button
                                            style={{ pointerEvents: 'auto' }} // for the drawer
                                            onClick={() => {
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
                                            }}
                                            onPointerDownCapture={(e) => {
                                                e.stopPropagation(); // stop the drawer pointer events
                                            }}
                                            onPointerDown={(e) => {
                                                e.stopPropagation();
                                            }}
                                            disabled={!showBackButton}
                                            className={classNames("flex items-center gap-2 text-base text-gray-800/40 px-2 py-1 bg-gray-500/10 rounded-full", {
                                                'invisible': !showBackButton,
                                            })}
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                                            </svg>
                                            <div> {backLabel || __('Back')}</div>
                                        </button>
                                    </div>
                                </div>
                            </>
                        )}
                    >
                        <div className={classNames('flex flex-col items-start text-start', {
                            'gap-4': icon,
                            'gap-2': !icon
                        })}>
                            <div className="space-y-3">
                                {false && <p className="text-base text-gray-800/30">Configure offer</p>}
                                <div className="relative flex flex-row items-center gap-3 w-full">
                                    {icon && <div
                                        className={classNames(
                                            'relative z-10 flex items-center justify-center min-w-[34px] min-h-[34px] max-w-[34px] max-h-[34px] rounded-[13px] group-hover:rounded-full transition duration-300 hover:scale-[1.08] active:scale-[.98]',
                                            resolveTint(themeColor, 'popupwindow.icon.background', 'bg-purple-tint-90', 'background')
                                        )}>
                                        {icon}
                                        {false &&
                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
                                                className="min-w-[22px] min-h-[22px] max-w-[22px] max-h-[22px] text-purple-tint-10">
                                                <path fillRule="evenodd"
                                                    d="M11.99 2.243a4.49 4.49 0 0 0-3.398 1.55 4.49 4.49 0 0 0-3.497 1.306 4.491 4.491 0 0 0-1.307 3.498 4.491 4.491 0 0 0-1.548 3.397c0 1.357.6 2.573 1.548 3.397a4.491 4.491 0 0 0 1.307 3.498 4.49 4.49 0 0 0 3.498 1.307 4.49 4.49 0 0 0 3.397 1.549 4.49 4.49 0 0 0 3.397-1.549 4.49 4.49 0 0 0 3.497-1.307 4.491 4.491 0 0 0 1.306-3.497 4.491 4.491 0 0 0 1.55-3.398c0-1.357-.601-2.573-1.549-3.397a4.491 4.491 0 0 0-1.307-3.498 4.49 4.49 0 0 0-3.498-1.307 4.49 4.49 0 0 0-3.396-1.549Zm3.53 7.28a.75.75 0 0 0-1.06-1.06l-6 6a.75.75 0 1 0 1.06 1.06l6-6Zm-5.78-.905a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25Zm4.5 4.5a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25Z"
                                                    clipRule="evenodd" />
                                            </svg>
                                        }                            </div>
                                    }
                                    <div className="flex flex-col gap-[6px]">
                                        <h2 className={classNames('--max-w-100 text-4x font-normal leading-5 --text-gray-900', resolveTint(themeColor, 'popupwindow.title', 'text-gray-800', 'get', 'text.dark.primary'))} style={{ textWrap: 'auto' }}>
                                            {renderedTitle}
                                        </h2>
                                        {bellowTitle && <span className="text-smaller-1 text-gray-800/30 font-normal leading-2">
                                            {bellowTitle}
                                        </span>}
                                    </div>
                                </div>
                            </div>
                            {description && (
                                normalizedDescription
                                    ? <SmoothHeight><ShowMore
                                        preserveMarkup
                                        lines={2}
                                        more={__('More')}
                                        less={__('Less')}
                                        className="--w-120 block text-base text-gray-800/40 leading-[18px] text-left --leading-[20px] whitespace-pre-line"
                                        anchorClass={classNames("---ml-1 inline cursor-pointer font-regular", resolveTint(themeColor, 'popupwindow.link', 'text-purple-normal', 'get', 'text.dark.primary'))}
                                    >
                                        {normalizedDescription}
                                    </ShowMore></ SmoothHeight>
                                    : resolvedDescription
                                        ? <div className="--w-120 text-1x leading-5 text-gray-400 text-left leading-[20px] empty:hidden">
                                            {resolvedDescription}
                                        </div>
                                        : null
                            )}
                        </div>
                    </Tippy>

                }
                {tabs?.length && <div className="flex items-center justify-start gap-1 --border-b-px --pb-1 border-gray-400/10 --p-[2px] rounded-full --bg-gray-300/10 w-[fit-content]">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            className={classNames('relative rounded-full px-4 h-6  border-transparent flex items-center gap-1 text-smaller-1 font-medium --after:block --after:h-[2px] after:w-full after:absolute after:bottom-[-9px] after:-left-0', {
                                //[`${request(themeColor).background(10)} ${request(themeColor).text(90)} bg-opacity-40`]: selectedTab === tab.id,
                                [`text-gray-800/50 --bg-white bg-gray-300/10 after:bg-gray-200`]: selectedTab === tab.id,
                                'text-gray-800/30': selectedTab !== tab.id,
                            })}
                            onClick={tab.onClick?.bind?.(this) ?? onSelectedTab?.bind(this, tab.id)}
                        >
                            {tab.icon}
                            {tab.label}
                            {tab.suffix}
                        </button>))}
                </div>
                }
            </div>}
            {false && <div className="h-px   border-b-px border-gray-150 w-full"></div>}
        </div>
    </header>;
}

const formatText = (text: string): ReactNode => {
    if (!text) return null;

    const cleanText = typeof text === 'string' ? text.replaceAll('\\n', '\n') : text;

    // Split string by **bold** syntax
    const parts = cleanText.split(/(\*\*.*?\*\*)/g);

    return parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**')) {
            return (
                <strong key={index} className="font-semibold">
                    {maybeAddLinksToText(part.slice(2, -2))}
                </strong>
            );
        }


        return maybeAddLinksToText(part);
    });
};

const maybeAddLinksToText = (part: string): ReactNode => {
    if (typeof part === 'string' && /\[.+\]\(.+\)/i.test(part)) {
        return <InlineLinkText text={part} />
    }

    return part
}
