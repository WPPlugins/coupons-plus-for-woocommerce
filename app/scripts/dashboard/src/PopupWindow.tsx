import React, { FC, ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Drawer } from "vaul";
import { useDashboardDimensions, useViewPortDimensionsStyle } from "./tree/hooks";
import { PopupWindowHeader } from "./PopupWindowHeader";
import { BottomButtons, ButtonMeta } from "./BottomButtons";
import { PopupWindowContent, PopupWindowContentProps } from "./PopupWindowContent";
import { usePreviousDistinct } from "react-use";
import { useAtomValue, useSetAtom } from "jotai";
import { ActivePopupWindowIdsAtom } from "./tree/atoms";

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

type PopupCloseContext = 'success' | 'fail'
type ScreenTransitionDirection = -1 | 0 | 1
const DRAWER_OPEN_ANIMATION_MS = 480
export const POPUP_CLOSE_ANIMATION_MS = 520
const DRAWER_CLOSE_ANIMATION_MS = POPUP_CLOSE_ANIMATION_MS
const DRAWER_OPEN_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)'
const DRAWER_CLOSE_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)'
const STACKED_POPUP_DROP_PX = 80
const STACKED_POPUP_SHIFT_ANIMATION_MS = 590
const STACKED_POPUP_SHIFT_EASING = 'cubic-bezier(0.16, 1, 0.3, 1)'
const SCREEN_TRANSITION_VARIANTS = {
    initial: (direction: ScreenTransitionDirection) => ({
        opacity: 0,
        x: direction === 0 ? 0 : direction > 0 ? 18 : -18,
        scale: 0.997,
    }),
    animate: {
        opacity: 1,
        x: 0,
        scale: 1,
        transition: {
            duration: 0.2,
            ease: [0.23, 1, 0.32, 1],
        },
    },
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
    const activePopupWindowIds = useAtomValue(ActivePopupWindowIdsAtom)
    const setActivePopupWindowIds = useSetAtom(ActivePopupWindowIdsAtom)
    const activePopupsCount = activePopupWindowIds.length
    const { left: wpAdminLeftOffset } = useViewPortDimensionsStyle()
    const [headerHeight, setHeaderHeight] = useState(0)
    const [footerHeight, setFooterHeight] = useState(0)
    const [isDrawerOpen, setIsDrawerOpen] = useState(isOpen)
    const [isClosing, setIsClosing] = useState(false)
    const [renderedScreenId, setRenderedScreenId] = useState(currentScreenId)
    const closeTimeoutRef = useRef<number | null>(null)
    const openedAtPopupCountRef = useRef<number | null>(null)
    //const [currentScreenId, setCurrentScreenId] = useState<number | null>(defaultScreenId || 1)
    /*const currentScreenId = UseCurrentScreenId(id, defaultScreenId)
    const setCurrentScreenId = useSetCurrentScreenId(id)*/

    const previousScreenId = usePreviousDistinct<number>(currentScreenId) || 1

    useLayoutEffect(() => {
        navigateToScreen(currentScreenId, previousScreenId)
    }, [currentScreenId, previousScreenId])

    const shouldBeActiveInStack = isOpen && !isClosing

    useEffect(() => {
        setActivePopupWindowIds((previousIds) => {
            const hasCurrentPopup = previousIds.includes(id)

            if (shouldBeActiveInStack && !hasCurrentPopup) {
                return [...previousIds, id]
            }

            if (!shouldBeActiveInStack && hasCurrentPopup) {
                return previousIds.filter((popupId) => popupId !== id)
            }

            return previousIds
        })

        return () => {
            setActivePopupWindowIds((previousIds) => {
                if (!previousIds.includes(id)) {
                    return previousIds
                }

                return previousIds.filter((popupId) => popupId !== id)
            })
        }
    }, [id, setActivePopupWindowIds, shouldBeActiveInStack])

    useEffect(() => {
        if (isOpen) {
            if (closeTimeoutRef.current !== null) {
                window.clearTimeout(closeTimeoutRef.current)
                closeTimeoutRef.current = null
            }

            if (openedAtPopupCountRef.current === null) {
                openedAtPopupCountRef.current = activePopupsCount + 1
            }

            setIsClosing(false)
            setIsDrawerOpen(true)
            return
        }

        setIsClosing(false)
        openedAtPopupCountRef.current = null
        setIsDrawerOpen(false)
    }, [isOpen])

    const closeWithAnimation = (context: PopupCloseContext) => {
        if (!isDrawerOpen || closeTimeoutRef.current !== null) return

        setIsClosing(true)
        setIsDrawerOpen(false)
        closeTimeoutRef.current = window.setTimeout(() => {
            closeTimeoutRef.current = null
            onClose(context)
        }, DRAWER_CLOSE_ANIMATION_MS)
    }

    useEffect(() => {
        return () => {
            if (closeTimeoutRef.current !== null) {
                window.clearTimeout(closeTimeoutRef.current)
            }
        }
    }, [])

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
    const currentScreen = screensArray.find(screen => screen.id === currentScreenId)

    useEffect(() => {
        if (currentScreen && renderedScreenId !== currentScreenId) {
            setRenderedScreenId(currentScreenId)
        }
    }, [currentScreen, currentScreenId, renderedScreenId])

    const renderedScreen = screensArray.find(screen => screen.id === renderedScreenId) || currentScreen

    if (!renderedScreen) {
        return null;
    }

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
    } = renderedScreen

    const { label: customBackLabel, id: idToBackTo } = backTo?.() || {}

    const canShowBottomNavigation = !!(typeof showBottomNavigation === 'function' ? showBottomNavigation() : showBottomNavigation);

    let top = 16 * 3
    let defaultWidth = 132 * 4
    const stackedDrop = openedAtPopupCountRef.current === null
        ? 0
        : Math.max(0, activePopupsCount - openedAtPopupCountRef.current) * STACKED_POPUP_DROP_PX
    const renderedTop = (customTop?.(top) ?? top) + stackedDrop
    const renderedWidth = customWidth?.(defaultWidth) ?? defaultWidth;
    const renderedLeft = wpAdminLeftOffset + ((window.innerWidth - wpAdminLeftOffset - renderedWidth) / 2)
    const drawerAnimationMs = isDrawerOpen ? DRAWER_OPEN_ANIMATION_MS : DRAWER_CLOSE_ANIMATION_MS
    const drawerAnimationEasing = isDrawerOpen ? DRAWER_OPEN_EASING : DRAWER_CLOSE_EASING
    const drawerBackdropFilter = isDrawerOpen ? 'blur(16px)' : 'blur(12px)'
    const drawerBoxShadow = isDrawerOpen ? '0 14px 220px rgba(0, 0, 0, 0.08)' : '0 10px 140px rgba(0, 0, 0, 0.07)'
    const animationStyle = {
        animationDuration: `${drawerAnimationMs}ms`,
        transitionDuration: `${drawerAnimationMs}ms, ${drawerAnimationMs}ms, ${STACKED_POPUP_SHIFT_ANIMATION_MS}ms`,
        animationTimingFunction: drawerAnimationEasing,
        transitionTimingFunction: `${drawerAnimationEasing}, ${drawerAnimationEasing}, ${STACKED_POPUP_SHIFT_EASING}`,
        transitionProperty: 'transform, opacity, top',
        willChange: 'transform, opacity',
    }
    const screenTransitionDirection: ScreenTransitionDirection = renderedScreen.id === previousScreenId
        ? 0
        : renderedScreen.id > previousScreenId
            ? 1
            : -1
    return (
        <Drawer.Root
            open={isDrawerOpen}
            dismissible={false}
            direction="bottom"
            fixed
        >
            <Drawer.Portal>
                <Drawer.Overlay
                    className="fixed inset-0"
                    style={{
                        ...animationStyle,
                        left: wpAdminLeftOffset,
                        zIndex: zIndex - 1,
                        willChange: 'opacity',
                    }}
                    onClick={() => closeWithAnimation('fail')}
                />
                <Drawer.Content
                    className="fixed flex justify-center rounded-[38px] border-px border-gray-150 outline-none"
                    style={{
                        ...animationStyle,
                        top: renderedTop,
                        left: renderedLeft,
                        width: renderedWidth,
                        height: height - (renderedTop / 2),
                        zIndex,
                        background: 'linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(255,255,255,.85) 0%, rgba(255,255,255,.75) 55%, rgba(255,255,255,.45) 100%)',
                        backdropFilter: drawerBackdropFilter,
                        boxShadow: drawerBoxShadow,
                        transform: 'translateZ(0)',
                        contain: 'paint',
                    }}
                >
                    <div className="relative w-[calc(100%-80px)] h-full mx-10">
                        <motion.div
                            key={`${id}-screen-${renderedScreen.id}`}
                            className="h-full flex flex-col items-center"
                            custom={screenTransitionDirection}
                            variants={SCREEN_TRANSITION_VARIANTS}
                            initial="initial"
                            animate="animate"
                        >
                            <PopupWindowHeader
                                popupId={id}
                                currentScreenId={renderedScreen.id}
                                setCurrentScreenId={navigateToScreen}
                                title={title}
                                description={description}
                                icon={icon?.()}
                                screensLength={screensArray.length}
                                onClose={() => closeWithAnimation('fail')}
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
                                screenId={renderedScreen.id}
                                setCurrentScreenId={navigateToScreen}
                                onClose={closeWithAnimation}
                            />
                            {canShowBottomNavigation &&
                                <BottomButtons currentScreenId={renderedScreen.id}
                                    setCurrentScreenId={navigateToScreen}
                                    buttons={!primaryBottom ? undefined : [primaryBottom?.(), secondaryBottom?.()].filter(Boolean) as ButtonMeta[]}
                                    popupId={id}
                                    screensLength={screensArray.length} onHeight={(height) => {
                                        if (footerHeight === height) return

                                        setFooterHeight(height)
                                    }} contentWidth={contentWidth && contentWidth()} />}
                        </motion.div>
                    </div>
                </Drawer.Content>
            </Drawer.Portal>
        </Drawer.Root>
    )
}
