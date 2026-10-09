import React, {FC, PropsWithChildren} from "react";
import {useFloating, offset, autoUpdate, FloatingPortal} from "@floating-ui/react";
import {useIsPresent} from "framer-motion";
import { useAtomValue } from "jotai";
import { DrawerIsOpeningAtom } from "./tree/atoms";
import Tippy from "@tippyjs/react";
import { sticky } from 'tippy.js';
import classNames from "classnames";
export type ContentWithSidebarsProps = {
    leftSidebar?: React.ReactNode,
    rightSidebar?: React.ReactNode,
    width: number,
    height?: number,
    fitHeightToContent?: boolean,
    floatingZIndex?: number,
    leftSidebarPortal?: boolean,
}

export const ContentWithSidebars: FC<ContentWithSidebarsProps & PropsWithChildren> = ({
    children,
    leftSidebar,
    rightSidebar,
    width,
    height,
    fitHeightToContent = false,
    floatingZIndex = 10000,
    leftSidebarPortal = true,
}) => {
    const isPresent = useIsPresent();
    //const drawerIsOpening = useAtomValue(DrawerIsOpeningAtom)
    const shouldFitHeightToContent = fitHeightToContent && typeof height === 'number'

    /*const {refs: rightRefs, floatingStyles: rightFloatingStyles} = useFloating({
        placement: 'right-start',
        middleware: [offset(48)],
        whileElementsMounted: autoUpdate,
        });*/
    const canVisuallySeeSidebar = isPresent && true//!drawerIsOpening;

    const renderedLeftSidebar = leftSidebar && (
        <div style={{
            zIndex: floatingZIndex,
            scale: canVisuallySeeSidebar ? 1 : 0.7,
            opacity: canVisuallySeeSidebar ? 1 : 0,
            pointerEvents: isPresent ? 'auto' : 'none',
            transition: 'opacity 0.12s ease, scale 0.2s ease',
        }}>
            {leftSidebar}
        </div>
    )


    return (
        <Tippy
            zIndex={10_001} // overlay has 10k
            visible={isPresent && leftSidebarPortal && !!renderedLeftSidebar}
            placement="left-start"
            delay={[0, 0]}
            appendTo={document.body}
            plugins={[sticky]}
            sticky
            interactive
            popperOptions={{
                // [NOTE]: this is so that the left cards on the popup window don't flip to the right since then they will be hidden behind the right sidebar
                // so this fixes a bug, don't remove
                modifiers: [
                    {
                        name: 'flip',
                        enabled: false,
                    },
                ],
            }}
            render={(attrs) => (
                <>
                    <style>{`
                                    @keyframes drawerFadeIn {
                                    0% { opacity: 0; transform: scale(0.96); }
                                    100% { opacity: 1; transform: scale(1); }
                                    }
                                `}</style>
                    <div
                        className="mr-10"
                        style={{
                            pointerEvents: 'auto',
                            animation: 'drawerFadeIn 150ms ease-out 200ms both',
                        }}

                        {...attrs}
                    >
                        {renderedLeftSidebar}
                    </div>
                </>
            )}
        >
            <div className="relative" style={shouldFitHeightToContent ? { width, maxHeight: height } : { width, height }}>
                <div className={`relative w-full flex justify-center ${shouldFitHeightToContent ? 'overflow-y-auto max-h-full' : '---overflow-y-scroll h-full'}`}>
                    {children}
                </div>
            </div>
        </Tippy>
    )
}
