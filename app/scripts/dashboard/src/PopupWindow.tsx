import { FC, ReactNode, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Drawer } from "vaul";
import { useActiveScreenHeight, useDashboardDimensions, useViewPortDimensionsStyle } from "./tree/hooks";
import { PopupWindowHeader } from "./PopupWindowHeader";
import { BottomButtons, ButtonMeta, type BottomButtonsProps } from "./BottomButtons";
import { PopupWindowContent, PopupWindowContentProps } from "./PopupWindowContent";
import { usePreviousDistinct, useScrollbarWidth } from "react-use";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { ActivePopupWindowIdsAtom, DrawerIsOpeningAtom, DrawerXPositionIsAnimatingAtom, ScreenIsAnimatingAtom } from "./tree/atoms";
import { Color, ColorWithCustomTint } from "./tree/Color";
import { Transition, TransitionGroup } from 'react-transition-group';
import { SmoothHeight } from "./tree/cards/SmoothHeight";
import { ScreenIsTransitioning } from "./popup";
import { IsScrollingDetectedByRenderedHeightContext } from "./ScrollDetection";

export type NavigationDirection = "forwards" | "backwards";

export interface ScreenProps {
    id: number;
    title: string | (() => ReactNode);
    bellowTitle?: () => ReactNode
    icon?: () => ReactNode;
    description?: string | ReactNode | (() => ReactNode);
    tabs?: () => ScreenContentTab[];
    content: PopupWindowContentProps['content'];
    contentWidth?: () => number;
    fullHeight?: boolean;
    sidebar?: () => { width: number, content: ReactNode };
    showBottomNavigation?: boolean | (() => boolean);
    //When going back to THIS screen
    primaryBottom?: (state: { selectedTab?: string }) => NonNullable<BottomButtonsProps['buttons']>[number];
    secondaryBottom?: () => NonNullable<BottomButtonsProps['buttons']>[number] | undefined;
    onBackToThisScreen?: () => void;
    backTo?: () => null | {
        id: number,
        label?: string,
    },
    canNavigateToThisScreen?: (direction: NavigationDirection) => boolean | (() => any),
    /** @deprecated disableScreenTransition was for old and buggy implementation that no longer applied **/
    disableScreenTransition?: boolean,
}

export type ScreenContentTab = {
    id: string,
    label: string,
    icon?: ReactNode
}

export type onScreenContentTabChange = (newTab: ScreenContentTab['id']) => void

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
    color?: Color | ColorWithCustomTint,
}

type PopupCloseContext = 'success' | 'fail'
type ScreenTransitionDirection = -1 | 0 | 1
const DRAWER_OPEN_ANIMATION_MS = 480
export const POPUP_CLOSE_ANIMATION_MS = 520
const DRAWER_CLOSE_ANIMATION_MS = POPUP_CLOSE_ANIMATION_MS
const DRAWER_OPEN_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)'
const DRAWER_CLOSE_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)'
const STACKED_POPUP_DROP_PX = -12      // How much the front card drops down
const BACK_POPUP_PUSH_UP_PX = 24       // Subtle nudge UP for cards in the background (8–12px is ideal)
const STACKED_POPUP_WIDTH_STEP_PX = 20 // How much wider each stacked card gets (16–24px is ideal)
const STACKED_POPUP_SHIFT_ANIMATION_MS = 590
const STACKED_POPUP_SHIFT_EASING = 'cubic-bezier(0.16, 1, 0.3, 1)'

const SCREEN_TRANSITION_PUSH_OFFSET = '110%'
const SCREEN_TRANSITION_PUSH_OFFSET_NEGATIVE = '-110%'
const SCREEN_TRANSITION_EASING = [.5, .3, 0.2, 1]
const SCREEN_TRANSITION_DURATION = .35
const SCREEN_TRANSITION_ENTER_OPACITY = .2
const SCREEN_TRANSITION_EXIT_OPACITY = .3
const CSS_SCREEN_EASING = `cubic-bezier(${SCREEN_TRANSITION_EASING.join(', ')})`;
const CSS_SCREEN_TRANSITION_DURATION = `${SCREEN_TRANSITION_DURATION}s`

const SCREEN_TRANSITION_VARIANTS = {
    initial: (direction: ScreenTransitionDirection) => ({
        zIndex: direction > 0 ? 2 : 1,
        opacity: direction === 0 ? 1 : SCREEN_TRANSITION_ENTER_OPACITY,
        x: direction === 0
            ? 0
            : direction > 0
                ? SCREEN_TRANSITION_PUSH_OFFSET
                : SCREEN_TRANSITION_PUSH_OFFSET_NEGATIVE,
    }),
    animate: (direction: ScreenTransitionDirection) => ({
        zIndex: direction > 0 ? 2 : 1,
        opacity: 1,
        x: 0,
        transition: {
            duration: SCREEN_TRANSITION_DURATION,
            ease: SCREEN_TRANSITION_EASING,
        },
    }),
    exit: (direction: ScreenTransitionDirection) => ({
        zIndex: direction > 0 ? 1 : 2,
        opacity: direction === 0 ? 1 : SCREEN_TRANSITION_EXIT_OPACITY,
        x: direction === 0
            ? 0
            : direction > 0
                ? SCREEN_TRANSITION_PUSH_OFFSET_NEGATIVE
                : SCREEN_TRANSITION_PUSH_OFFSET,
        transition: {
            duration: SCREEN_TRANSITION_DURATION,
            ease: SCREEN_TRANSITION_EASING,
        },
    }),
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
    color,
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
    const [areScreenTransitionsEnabled, setAreScreenTransitionsEnabled] = useState(false)
    const canAnimateScreenTransitions = areScreenTransitionsEnabled && isDrawerOpen && isOpen && !isClosing
    const closeTimeoutRef = useRef<number | null>(null)
    const enableScreenTransitionsTimeoutRef = useRef<number | null>(null)
    const openedAtPopupCountRef = useRef<number | null>(null)
    //const [currentScreenId, setCurrentScreenId] = useState<number | null>(defaultScreenId || 1)
    /*const currentScreenId = UseCurrentScreenId(id, defaultScreenId)
    const setCurrentScreenId = useSetCurrentScreenId(id)*/
    const drawerContentChildContainerRef = useRef<HTMLDivElement>(null)
    const setScreenIsAnimating = useSetAtom(ScreenIsAnimatingAtom)
    const setDrawerPositionIsAnimating = useSetAtom(DrawerXPositionIsAnimatingAtom)
    const [drawerIsOpening, setDrawerIsOpening] = useAtom(DrawerIsOpeningAtom)
    const screensArray = useMemo(() => (screens).filter(Boolean), [screens])
    const previousScreenId = usePreviousDistinct<number>(currentScreenId) ?? currentScreenId
    const shouldAnimateBetweenScreens = (fromScreenId: number, toScreenId: number) => {
        if (!canAnimateScreenTransitions || fromScreenId === toScreenId) {
            return false
        }

        const fromScreen = screensArray.find(screen => screen.id === fromScreenId)
        const toScreen = screensArray.find(screen => screen.id === toScreenId)
        const ret = !fromScreen?.disableScreenTransition && !toScreen?.disableScreenTransition
        return ret

    }

    const resolveNavigableScreenId = (targetID: number, fromScreenId?: number) => {
        let idToNavigateTo: number = targetID
        let checkedScreens = 0

        while (checkedScreens < screensArray.length) {
            const direction: NavigationDirection = idToNavigateTo < (fromScreenId ?? currentScreenId) ? "backwards" : "forwards"
            const targetScreen = screensArray.find(screen => screen.id === idToNavigateTo)

            if (!targetScreen?.canNavigateToThisScreen) {
                break
            }

            const canNavigateToThisScreenResult = targetScreen.canNavigateToThisScreen(direction)

            if (canNavigateToThisScreenResult === false) {
                idToNavigateTo = direction === "forwards" ? idToNavigateTo + 1 : idToNavigateTo - 1
                checkedScreens += 1
                continue
            }

            if (typeof canNavigateToThisScreenResult === 'function') {
                return fromScreenId ?? targetID
            }

            break
        }

        return idToNavigateTo
    }
    const resolvedCurrentScreenId = resolveNavigableScreenId(currentScreenId, previousScreenId)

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

    useEffect(() => {
        if (enableScreenTransitionsTimeoutRef.current !== null) {
            window.clearTimeout(enableScreenTransitionsTimeoutRef.current)
            enableScreenTransitionsTimeoutRef.current = null
        }

        if (!isDrawerOpen) {
            setAreScreenTransitionsEnabled(false)
            return
        }

        enableScreenTransitionsTimeoutRef.current = window.setTimeout(() => {
            setAreScreenTransitionsEnabled(true)
            enableScreenTransitionsTimeoutRef.current = null
        }, DRAWER_OPEN_ANIMATION_MS)

        return () => {
            if (enableScreenTransitionsTimeoutRef.current !== null) {
                window.clearTimeout(enableScreenTransitionsTimeoutRef.current)
                enableScreenTransitionsTimeoutRef.current = null
            }
        }
    }, [isDrawerOpen])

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
            if (enableScreenTransitionsTimeoutRef.current !== null) {
                window.clearTimeout(enableScreenTransitionsTimeoutRef.current)
            }
        }
    }, [])


    const navigateToScreen = (targetID: number, fromScreenId?: number) => {
        let idToNavigateTo: number = targetID
        let checkedScreens = 0

        while (checkedScreens < screensArray.length) {
            const direction: NavigationDirection = idToNavigateTo < (fromScreenId ?? currentScreenId) ? "backwards" : "forwards"
            const targetScreen = screensArray.find(screen => screen.id === idToNavigateTo)

            if (!targetScreen?.canNavigateToThisScreen) {
                break
            }

            const canNavigateToThisScreenResult = targetScreen.canNavigateToThisScreen(direction)
            if (canNavigateToThisScreenResult === false) {
                idToNavigateTo = direction === "forwards" ? idToNavigateTo + 1 : idToNavigateTo - 1
                checkedScreens += 1
                continue
            }

            if (typeof canNavigateToThisScreenResult === 'function') {
                canNavigateToThisScreenResult()
                return
            }

            break
        }

        if (currentScreenId !== idToNavigateTo) {
            setCurrentScreenId(idToNavigateTo)
        }
    }

    useLayoutEffect(() => {
        // here we need to call the onbacktothissrceen if it exists on the screen
        let wereBack = resolvedCurrentScreenId <= previousScreenId;

        if (wereBack) {
            const targetScreen = screensArray.find(screen => screen.id === resolvedCurrentScreenId) || {}
            const { onBackToThisScreen } = targetScreen as ScreenProps
            //const {onBackToThisScreen} = screens[toScreenId - 2] || {}

            if (onBackToThisScreen) {
                onBackToThisScreen()
            }
        }

    }, [previousScreenId, resolvedCurrentScreenId]);

    const currentScreen = screensArray.find(screen => screen.id === resolvedCurrentScreenId)

    const renderedScreen = currentScreen || screensArray.find(screen => screen.id === currentScreenId)
    const drawerContainerNodeRef = useRef<HTMLDivElement | null>(null)

    const drawerContainerRefCallback = useCallback((node: HTMLDivElement | null) => {
        if (!node) return;

        drawerContainerNodeRef.current = node

        const handleStart = (e: TransitionEvent) => {
            if (e.target !== node) return;

            if (e.propertyName === 'translate') {
                // position change start
                setDrawerPositionIsAnimating(true)
            }
        };

        const handleEnd = (e: TransitionEvent) => {
            if (e.target !== node) return;
            if (e.propertyName === 'translate') {
                // position change end
                setDrawerPositionIsAnimating(false)
            }
        };

        node.addEventListener('transitionstart', handleStart);
        node.addEventListener('transitionend', handleEnd);
    }, []);

    const sidebarContentNodeRef = useRef<HTMLElement | null>(null);

    const {
        title,
        description,
        icon,
        tabs,
        content,
        sidebar,
        showBottomNavigation = true,
        contentWidth,
        fullHeight = false,
        backTo,
        primaryBottom,
        secondaryBottom,
    }: ScreenProps = renderedScreen || { id: -1, title: '', content: () => null }

    const { label: customBackLabel, id: idToBackTo } = backTo?.() || {}

    const canShowBottomNavigation = !!(typeof showBottomNavigation === 'function' ? showBottomNavigation() : showBottomNavigation);
    const reservedFooterHeight = canShowBottomNavigation ? footerHeight : 0

    const sbw = useScrollbarWidth();
    const isClassicScrollbar = (sbw ?? 0) > 0;

    useEffect(() => {
        if (canShowBottomNavigation || footerHeight === 0) {
            return
        }

        setFooterHeight(0)
    }, [canShowBottomNavigation, footerHeight])

    let top = 18 * 5
    let defaultWidth = 150 * 4
/*     const stackedDrop = openedAtPopupCountRef.current === null
        ? 0
        : Math.max(0, activePopupsCount - openedAtPopupCountRef.current) * STACKED_POPUP_DROP_PX
    const renderedTop = (customTop?.(top) ?? top) + stackedDrop
 */
    const stackIndex = activePopupWindowIds.indexOf(id)
    const currentStackDepth = stackIndex !== -1
        ? stackIndex
        : (openedAtPopupCountRef.current !== null ? openedAtPopupCountRef.current - 1 : activePopupsCount)

    // How many cards are stacked ON TOP of this current card
    const cardsInFront = Math.max(0, activePopupsCount - 1 - currentStackDepth)

    // 1. Drop down for new cards in the foreground
    const stackedDrop = Math.max(0, currentStackDepth) * STACKED_POPUP_DROP_PX

    // 2. Subtle nudge upwards when pushed into the background
    const subtlePushUp = cardsInFront * BACK_POPUP_PUSH_UP_PX


    // 3. Front cards get slightly wider (e.g. Card 1 = 600px, Card 2 = 620px)
    const stackedWidthBonus = Math.max(0, currentStackDepth) * STACKED_POPUP_WIDTH_STEP_PX
    const baseWidth = customWidth?.(defaultWidth) ?? defaultWidth
    const renderedMainContentWidth = baseWidth + stackedWidthBonus

    // Combined top position (drops if in front, nudges up if in back)
    const renderedTop = (customTop?.(top) ?? top) + stackedDrop - subtlePushUp
    const sidebarOverflow = 8 * 4
    const sidebarWidth = 77 * 4// sidebar?.()?.width || 0 //(62 * 4)
    const sidebarContent = sidebar?.()?.content;
    //const renderedWidth = renderedMainContentWidth + sidebarWidth
    const renderedLeft = wpAdminLeftOffset + ((window.innerWidth - wpAdminLeftOffset - (renderedMainContentWidth + (sidebarContent ? sidebarWidth : 0))) / 2)
    const drawerAnimationMs = isDrawerOpen ? DRAWER_OPEN_ANIMATION_MS : DRAWER_CLOSE_ANIMATION_MS
    const drawerAnimationEasing = isDrawerOpen ? DRAWER_OPEN_EASING : DRAWER_CLOSE_EASING
    const drawerBackdropFilter = isDrawerOpen ? 'blur(16px)' : 'blur(12px)'
    const drawerBoxShadow = isDrawerOpen ? '0 14px 220px rgba(0, 0, 0, 0.08)' : '0 10px 140px rgba(0, 0, 0, 0.07)'
    const { screenRef, measuredHeight } = useActiveScreenHeight(renderedScreen?.id);
    const [settledScreenId, setSettledScreenId] = useState(renderedScreen?.id);
    const [
        selectedTab, // [NOTE]: do not use directly! use currentTab instead
        onSelectedTab
    ] = useState<ScreenContentTab['id'] | undefined>()

    const currentTab = selectedTab ?? tabs?.()?.[0]?.id

    const isScreenTransitioning_ = renderedScreen?.id !== settledScreenId;

    // scroll to top when changing screens, fixes some bugs do not remove unless you have a diff solution
    useEffect(() => {
        if (drawerContentChildContainerRef.current) {
            drawerContentChildContainerRef.current.scrollTop = 0
        }
    }, [currentScreenId])

    // safety fallback timer: in case framer motion ever fails to fire onAnimationComplete
    useEffect(() => {
        if (renderedScreen?.id !== settledScreenId) {
            // Fallback after max transition time 
            const timer = setTimeout(() => {
                setSettledScreenId(renderedScreen?.id);
            }, 800);

            return () => clearTimeout(timer);
        }
    }, [renderedScreen?.id, settledScreenId]);

    const bottomGap = 8 * 4
    //const maxDrawerHeight = Math.max(0, height - renderedTop - bottomGap);
    const maxDrawerHeight = height - bottomGap - (renderedTop / 2);
    const drawerContentPaddingBottom = 20
    const targetHeight = fullHeight
        ? maxDrawerHeight
        : measuredHeight
            ? Math.min(measuredHeight + 32 + drawerContentPaddingBottom, maxDrawerHeight)
            : undefined;
    /* const targetHeight = measuredHeight
        ? Math.min(measuredHeight + 32 + drawerContentPaddingBottom, maxDrawerHeight)
        : undefined; */

    const animationStyle = {
        animationDuration: `${drawerAnimationMs}ms`,
        transitionDuration: `${drawerAnimationMs}ms, ${drawerAnimationMs}ms, ${STACKED_POPUP_SHIFT_ANIMATION_MS}ms`,
        animationTimingFunction: drawerAnimationEasing,
        transitionTimingFunction: `${drawerAnimationEasing}, ${drawerAnimationEasing}, ${STACKED_POPUP_SHIFT_EASING}`,
        transitionProperty: 'transform, opacity, top',
        willChange: 'transform, opacity',
    }
    const screenTransitionDirection: ScreenTransitionDirection = renderedScreen?.id === previousScreenId
            ? 0
        : renderedScreen?.id > previousScreenId
                ? 1
                : -1
    const shouldAnimateRenderedScreenTransition = shouldAnimateBetweenScreens(previousScreenId, renderedScreen?.id)
    const canExitAnimateScreen = canAnimateScreenTransitions && !renderedScreen?.disableScreenTransition
    const SCROLLBAR_WIDTH = isClassicScrollbar ? 12 : 0
    const containerHorizontalPadding = 56
    const containerPaddingLeft = containerHorizontalPadding / 2 //+ SCROLLBAR_WIDTH
    const containerPaddingRight = (containerHorizontalPadding / 2) - SCROLLBAR_WIDTH
    const isContentScrollable = typeof measuredHeight === 'number' ? measuredHeight + 32 > maxDrawerHeight : undefined

    return (
        <>
            {isClassicScrollbar && <style>{`
  [data-vaul-custom-container] ::-webkit-scrollbar {
    width: ${SCROLLBAR_WIDTH}px; /* Total track width */
  }
  [data-vaul-custom-container] ::-webkit-scrollbar-track {
    background: transparent;
    margin: 18px 0; /* Keeps it clear of top/bottom rounded corners */
  }
  [data-vaul-custom-container] ::-webkit-scrollbar-thumb {
    background-color: rgba(0, 0, 0, 0.065);
    background-clip: padding-box;

    /* MUST be uniform on all 4 sides so border-radius stays perfectly curved */
    border: 4px solid transparent;
    border-radius: 9999px;
  }
  [data-vaul-custom-container] ::-webkit-scrollbar-thumb:hover {
    background-color: rgba(0, 0, 0, 0.25);
  }
`}</style>}
            <Drawer.Root
                open={isDrawerOpen}
                dismissible={false}
                direction="bottom"
                fixed
            >
                <Drawer.Portal>
                    <Drawer.Overlay
                        className="fixed inset-0 --bg-gray-100 z-[10000]"
                        style={{
                            ...animationStyle,
                            left: wpAdminLeftOffset,
                            //zIndex: zIndex - 1,
                            willChange: 'opacity',
                            //background: 'linear-gradient(to top, #f8f9fa 4%, #f8f9fa 76%, transparent 79%)'
                        }}
                        onClick={() => closeWithAnimation('fail')}
                    />
                    <Drawer.Content
                        ref={drawerContainerRefCallback}
                        data-vaul-custom-container="true"
                        onAnimationStart={(e) => {
                            if (e.target !== e.currentTarget) return
                            setDrawerIsOpening(true)
                        }}
                        onAnimationEnd={(e) => {
                            if (e.target !== e.currentTarget) return
                            setDrawerIsOpening(false)
                        }}
                        className="fixed flex items-center  --bg-white/50 transition-height z-[100000] outline-none"
                        style={{
                            ...animationStyle,
                            ['--initial-transform' as any]: `calc(100vh - ${renderedTop}px + 0px)`,
                            //top: renderedTop,
                            top: 0,
                            left: 0,//renderedLeft,
                            transform: `translateZ(0)`,
                            translate: `${renderedLeft}px ${renderedTop}px`,
                            width: renderedMainContentWidth,//renderedWidth,
                            //transition: 'height 230ms ease, translate 200ms ease',
                            //transition: 'height 230ms ease, translate 200ms ease',
                            transition: !drawerIsOpening && isScreenTransitioning_ //|| !disableScreenHeightTransition//true || !disableScreenTransition//isScreenTransitioning
                                ? `height ${CSS_SCREEN_TRANSITION_DURATION} ${CSS_SCREEN_EASING}, translate ${CSS_SCREEN_TRANSITION_DURATION} ease`
                                : `translate ${CSS_SCREEN_TRANSITION_DURATION} ease`, // when the screen is not transitioning, height animations are handled at the content level using SmoothHeight
                            willChange: 'height',
                            isolation: 'isolate',
                            //height: height - (renderedTop / 2),
                            //zIndex,
                            //background: 'linear-gradient(90deg, rgba(0,0,0,.96) 0%, rgba(255,255,255,.96) 0%, rgba(255,255,255,.90) 89%, rgba(255,255,255,.88) 100%)',
                            //backdropFilter: drawerBackdropFilter,
                            //boxShadow: drawerBoxShadow,
                            height: targetHeight,
                            maxHeight: maxDrawerHeight,
                            //overflow: 'hidden'
                        }}
                    >
                        <IsScrollingDetectedByRenderedHeightContext.Provider value={isContentScrollable}>
                            <ScreenIsTransitioning.Provider value={isScreenTransitioning_}>
                                <div
                                    ref={drawerContentChildContainerRef}
                                    className="relative w-full h-full flex justify-center --rounded-1 bg-[#fcfcfc] --bg-white/50 rounded-[30px] --rounded-[38px] border-px transition-height border-gray-200/90 z-[100000] outline-none"
                                    style={{
                                        overflowY: 'auto',
                                        overflowX: 'hidden',
                                        contain: 'paint',
                                        minWidth: renderedMainContentWidth,
                                        scrollbarGutter: 'stable',
                                        //scrollbarWidth: 'thin',
                                        //scrollbarColor: 'rgba(0, 0, 0, 0.15) transparent',
                                    }}
                                >
                                    <div className={`relative w-full --mx-4`} style={{
                                        //width: `calc(100% - ${containerHorizontalPadding}px)`,
                                        boxSizing: 'border-box',
                                        width: '100%',
                                        paddingLeft: containerPaddingLeft,
                                        paddingRight: containerPaddingRight,
                                    }}>
                                        <AnimatePresence initial={false} mode="sync" custom={screenTransitionDirection}
                                            onExitComplete={undefined}>
                                            <motion.div
                                                ref={screenRef}
                                                key={`${id}-screen-${renderedScreen?.id}`}
                                                className="absolute top-6 --w-full flex flex-col items-center"
                                                style={{ width: `calc(100% - ${containerHorizontalPadding - (isClassicScrollbar ? containerPaddingRight + 4 : 0)}px)` }}
                                            custom={screenTransitionDirection}
                                            variants={SCREEN_TRANSITION_VARIANTS}
                                            initial={shouldAnimateRenderedScreenTransition ? "initial" : false}
                                            exit={canExitAnimateScreen ? "exit" : undefined}
                                            animate="animate"
                                            onAnimationStart={() => {
                                                setScreenIsAnimating(true)
                                            }}
                                            onAnimationComplete={(one) => {
                                                // Screen finished animating -> mark it as settled!
                                                setSettledScreenId(renderedScreen?.id);
                                                setScreenIsAnimating(false)
                                            }}
                                            >
                                            <PopupWindowHeader
                                                popupId={id}
                                                currentScreenId={renderedScreen?.id}
                                                setCurrentScreenId={navigateToScreen}
                                                color={color}
                                                title={title}
                                                bellowTitle={renderedScreen?.bellowTitle?.()}
                                                description={description}
                                                    selectedTab={currentTab}
                                                    onSelectedTab={onSelectedTab}
                                                icon={icon?.()}
                                                screensLength={screensArray.length}
                                                onClose={() => closeWithAnimation('fail')}
                                                canGoBack={canGoBack}
                                                backLabel={customBackLabel}
                                                    tabs={tabs?.()}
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
                                            <SmoothHeight>
                                                <PopupWindowContent
                                                    maxHeight={maxDrawerHeight - (headerHeight + reservedFooterHeight + 60)}
                                                    /* height = { height - (headerHeight + reservedFooterHeight + 60)} */
                                                    content={content}
                                                    width={renderedMainContentWidth - containerHorizontalPadding/* contentWidth && contentWidth() */}
                                                    screenId={renderedScreen?.id}
                                                        selectedTab={currentTab}
                                                    setCurrentScreenId={navigateToScreen}
                                                    onClose={closeWithAnimation}
                                                />
                                            </SmoothHeight>
                                            {canShowBottomNavigation &&
                                                <BottomButtons currentScreenId={renderedScreen?.id}
                                                    setCurrentScreenId={navigateToScreen}
                                                    buttons={!primaryBottom ? undefined : [primaryBottom?.({ selectedTab }), secondaryBottom?.()].filter(Boolean) as ButtonMeta[]}
                                                    popupId={id}
                                                    screensLength={screensArray.length} onHeight={(height) => {
                                                        if (footerHeight === height) return
                                                        setFooterHeight(height)
                                                    }} contentWidth={contentWidth && contentWidth()} />}
                                        </motion.div>
                                    </AnimatePresence>
                                </div>
                            </div>
                                {<aside
                                className="relative rounded-r-1 border-px border-gray-200/50 bg-gray-100/40 h-full py-4 text-gray-700 overflow-y-scroll"
                                style={{
                                    minWidth: sidebarWidth,//sidebarWidth + sidebarOverflow,
                                    translate: sidebarContent ? 0 : '-150%',
                                    //opacity: sidebarContent ? 1 : 0,
                                    transition: `translate ${CSS_SCREEN_TRANSITION_DURATION} ease`,
                                    marginLeft: sidebarOverflow * -1,
                                    paddingLeft: sidebarOverflow + 12,
                                    paddingRight: 12,
                                    backdropFilter: 'blur(20px)'
                                }}>
                                <TransitionGroup component={null}>
                                    {sidebarContent ? (
                                        <Transition
                                            key="sidebar-active"
                                            timeout={300}
                                            nodeRef={sidebarContentNodeRef}
                                        >
                                            {() => (
                                                    <div ref={sidebarContentNodeRef} className="h-full">
                                                    {sidebarContent}
                                                </div>
                                            )}
                                        </Transition>
                                    ) : null}
                                </TransitionGroup>
                                </aside>}
                        </ScreenIsTransitioning.Provider>
                    </IsScrollingDetectedByRenderedHeightContext.Provider >
                </Drawer.Content>
            </Drawer.Portal>
            </Drawer.Root >
        </>
    )
}
