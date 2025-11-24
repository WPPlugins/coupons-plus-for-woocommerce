import React, {FC, PropsWithChildren} from "react";
import classNames from "classnames";
import {useViewPortDimensionsStyle} from "./tree/hooks";
import {useFloating, offset, autoUpdate} from "@floating-ui/react";

export type ContentWithSidebarsProps = {
    leftSidebar?: React.ReactNode,
    rightSidebar?: React.ReactNode,
    width: number,
    height?: number,
}

export const ContentWithSidebars: FC<ContentWithSidebarsProps & PropsWithChildren> = ({children, leftSidebar, rightSidebar, width, height}) => {
    const {refs: leftRefs, floatingStyles: leftFloatingStyles} = useFloating({
        placement: 'left-start',
        middleware: [offset(48)],
        whileElementsMounted: autoUpdate,
    });

    /*const {refs: rightRefs, floatingStyles: rightFloatingStyles} = useFloating({
        placement: 'right-start',
        middleware: [offset(48)],
        whileElementsMounted: autoUpdate,
    });*/

    return <>
        <div ref={(node) => {
            leftRefs.setReference(node);
            /*rightRefs.setReference(node);*/
        }} className="relative w-full flex justify-center overflow-y-scroll" style={{width, height}}>
            {children}
        </div>
        {leftSidebar && (
            <div ref={leftRefs.setFloating} style={leftFloatingStyles} className="z-50">
                {leftSidebar}
            </div>
        )}
        {/*rightSidebar && (
            <div ref={rightRefs.setFloating} style={rightFloatingStyles} className="z-50">
                {rightSidebar}
            </div>
        )*/}
    </>
}
