import React, { FC, ReactNode, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useDashboardDimensions, useViewPortDimensionsStyle } from "./tree/hooks";
import { PopupWindowHeader } from "./PopupWindowHeader";
import { BottomButtons, ButtonMeta } from "./BottomButtons";
import { PopupWindowContent, PopupWindowContentProps } from "./PopupWindowContent";
import { usePrevious, usePreviousDistinct } from "react-use";

export type NavigationDirection = "forwards" | "backwards";

export interface ScreenProps {
    id: number;
    title: string | (() => ReactNode);
    icon?: () => ReactNode;
    description?: string | ReactNode | (() => ReactNode);
    content: PopupWindowContentProps['content'];
    contentWidth?: () => number;
    showBottomNavigation?: boolean | (() => boolean);
    //When going back to THIS screen
    primaryBottom?: () => ButtonMeta;
    secondaryBottom?: () => ButtonMeta | undefined;
    onBackToThisScreen?: () => void;
    backTo?: () => null | {
        id: number,
        label?: string,
    },
    canNavigateToThisScreen?: (direction: NavigationDirection) => boolean | (() => any),
}

export type ScreenNavigation = {
    screenId: number,
    setCurrentScreenId: (id: number) => void,
}

export type PopupWindowProps = ScreenNavigation & {
    id: string,
    isOpen: boolean,
    onClose: (context: 'success' | 'fail') => void,
    defaultScreenId: number,
    screens: ScreenProps[]/* | (([currentScreenId, setCurrentScreenId]: [number, (id: number) => void]) => ScreenProps[]),*/
    canGoBack?: (to: number) => boolean,
    showBackNavigation?: boolean,
    zIndex?: number,
    customTop?: (existingTop: number) => number,
    customWidth?: (existingWidth: number) => number,
    headerCenteredContent?: ReactNode,
}

export const PopupWindow: FC<PopupWindowProps> = ({
    id,
    defaultScreenId,
    screens,
    isOpen,
    onClose,
    canGoBack,
    screenId: currentScreenId,
    setCurrentScreenId,
    showBackNavigation,
    zIndex = 1000000,
    customTop,
    customWidth,
    headerCenteredContent,
}) => {
    const { width, height, y, x } = useDashboardDimensions()
    const { left: wpAdminLeftOffset } = useViewPortDimensionsStyle()
    const [headerHeight, setHeaderHeight] = useState(0)
    const [footerHeight, setFooterHeight] = useState(0)
    //const [currentScreenId, setCurrentScreenId] = useState<number | null>(defaultScreenId || 1)
    /*const currentScreenId = UseCurrentScreenId(id, defaultScreenId)
    const setCurrentScreenId = useSetCurrentScreenId(id)*/

    const previousScreenId = usePreviousDistinct<number>(currentScreenId) || 1

    useLayoutEffect(() => {
        navigateToScreen(currentScreenId, previousScreenId)
    }, [currentScreenId, previousScreenId])

    const navigateToScreen = (targetID: number, fromScreenId?: number) => {
        // Determine navigation direction
        let idToNavigateTo: number = targetID;
        // fromscreenId can be undefined from calls outisde this component, like from calls from header or footer buttons in which case we use the current screen id
        const direction: NavigationDirection = idToNavigateTo < (fromScreenId ?? currentScreenId) ? "backwards" : "forwards";
        // Find the target screen
        const targetScreen = screensArray.find(screen => screen.id === targetID);

        // Check if the target screen can be navigated to
        if (targetScreen?.canNavigateToThisScreen) {
            let canNavigateToThisScreenResult = targetScreen.canNavigateToThisScreen(direction);
            if (canNavigateToThisScreenResult === false) {
                // target screen cannot be navigated to, find the next valid screen in the same direction
                idToNavigateTo = direction === "forwards" ? targetID + 1 : targetID - 1
            } else if (typeof canNavigateToThisScreenResult === 'function') {
                // cannot either, lets call the action and return
                canNavigateToThisScreenResult()
                return
            }
        }

        if (currentScreenId !== idToNavigateTo) {
            setCurrentScreenId(idToNavigateTo);
        }
    }

    useLayoutEffect(() => {
        // here we need to call the onbacktothissrceen if it exists on the screen
        let wereBack = currentScreenId <= previousScreenId;

        if (wereBack) {
            const targetScreen = screensArray.find(screen => screen.id === currentScreenId) || {}
            const { onBackToThisScreen } = targetScreen as ScreenProps
            //const {onBackToThisScreen} = screens[toScreenId - 2] || {}

            if (onBackToThisScreen) {
                onBackToThisScreen()
            }
        }

    }, [previousScreenId, currentScreenId]);

    // Process screens first to get the array
    const screensArray = (screens).filter(Boolean)

    const {
        title,
        description,
        icon,
        content,
        showBottomNavigation = true,
        contentWidth,
        backTo,
        primaryBottom,
        secondaryBottom,
    } = screensArray.find(screen => screen.id === currentScreenId)!

    const { label: customBackLabel, id: idToBackTo } = backTo?.() || {}

    if (!screensArray.find(screen => screen.id === currentScreenId)) {
        return null;
    }

    const canShowBottomNavigation = !!(typeof showBottomNavigation === 'function' ? showBottomNavigation() : showBottomNavigation);

    let top = 16 * 3
    let defaultWidth = 132 * 4
    const renderedTop = customTop?.(top) ?? top
    const renderedWidth = customWidth?.(defaultWidth) ?? defaultWidth;
    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Blurred backdrop overlay */}
                    <motion.div
                        key="popup-overlay"
                        className="fixed inset-0"
                        style={{
                            left: wpAdminLeftOffset,
                            zIndex: zIndex - 1,
                      //      backgroundColor: 'rgba(0, 0, 0, 0.3)',
                            //backdropFilter: 'blur(52px)',
                        }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        onClick={() => onClose('fail')}
                    />
                    <motion.div
                        key="popup-backdrop"
                        className="fixed flex justify-center rounded-[38px] border-px border-gray-150"
                        style={{
                            top: renderedTop,
                            left: wpAdminLeftOffset + ((window.innerWidth - wpAdminLeftOffset) / 2),
                            transform: 'translateX(-50%)',
                            width: renderedWidth,
                            height: height - (renderedTop / 2),
                            zIndex,
                            background: 'linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(255,255,255,.85) 0%, rgba(255,255,255,.75) 55%, rgba(255,255,255,.45) 100%)',
                            backdropFilter: 'blur(25px)',
                            boxShadow: '0 16px 290px rgba(0, 0, 0, 0.08)'
                        }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                    >
                    <motion.div
                        className="relative w-[calc(100%-80px)] h-full flex flex-col items-center mx-10"
                        initial={{ opacity: 0, scale: 0.96, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: -10 }}
                        transition={{
                            duration: 0.4,
                            ease: [0.22, 1, 0.36, 1],
                            opacity: { duration: 0.25 }
                        }}
                    >
                        <PopupWindowHeader
                            popupId={id}
                            currentScreenId={currentScreenId}
                            setCurrentScreenId={navigateToScreen}
                            title={title}
                            description={description}
                            icon={icon?.()}
                            screensLength={screensArray.length}
                            onClose={onClose.bind(null, 'fail')}
                            canGoBack={canGoBack}
                            backLabel={customBackLabel}
                            onBack={(fromScreenId, toScreenId) => {
                                /*
                                                    const targetScreen = screensArray.find(screen => screen.id === toScreenId) || {}
                                                    const {onBackToThisScreen} = targetScreen as ScreenProps
                                                    //const {onBackToThisScreen} = screens[toScreenId - 2] || {}

                                                    if (onBackToThisScreen) {
                                                        onBackToThisScreen()
                                                    }
                                */
                            }}
                            backId={idToBackTo}
                            onHeight={(height) => {
                                if (headerHeight === height) return

                                setHeaderHeight(height)
                            }}
                            showNavigationButtons={showBackNavigation}
                            centeredContent={headerCenteredContent}
                        />
                        <PopupWindowContent height={height - (headerHeight + footerHeight + 40)}
                            content={content}
                            width={contentWidth && contentWidth()}
                            screenId={currentScreenId}
                            setCurrentScreenId={navigateToScreen}
                            onClose={onClose}
                        />
                        {canShowBottomNavigation &&
                            <BottomButtons currentScreenId={currentScreenId}
                                setCurrentScreenId={navigateToScreen}
                                buttons={!primaryBottom ? undefined : [primaryBottom?.(), secondaryBottom?.()].filter(Boolean) as ButtonMeta[]}
                                popupId={id}
                                screensLength={screensArray.length} onHeight={(height) => {
                                    if (footerHeight === height) return

                                    setFooterHeight(height)
                                }} contentWidth={contentWidth && contentWidth()} />}
                    </motion.div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>,
        document.body
    )
}
