import React, {FC, useLayoutEffect, useRef, useState} from "react";
import {__} from "../globals";
import {RightContextButton, RightContextButtonProps} from "./RightContextButton";
import {TestableCompositeData} from "./store";
import {useChildrenIds, useNodeData, useParentId} from "./testables";
import classNames from "classnames";
import {useMeasure} from "react-use";
import {ColorOption} from "./Color";
import {PopupWindowStateContext, TestablesPopupWindowStateAtom, TreeContextData} from "./atoms";
import {useSetAtom} from "jotai";
import {TestablesSaver} from "./TestablesSaver";
import {useOpenTestablesPopupWindow} from "./useOpenTestablesPopupWindow";

export type RightContextButtonsProps =
    ColorOption
    & Pick<RightContextButtonProps, 'onRightButtonHoverStart' | 'onRightButtonHoverEnd'>
    & {
    contextID: TestableCompositeData['id'],
    displayType?: 'always' | 'hover',
    isOpened?: boolean,
    parentData: TestableCompositeData
}

export const RightContextButtons: FC<RightContextButtonsProps> = ({
                                                                      contextID,
                                                                      displayType,
                                                                      isOpened,
                                                                      parentData,
                                                                      color,
                                                                      onRightButtonHoverStart,
                                                                      onRightButtonHoverEnd
                                                                  }) => {
    const conditionOrFilterIds = useChildrenIds(contextID)
    const isInsideAND = parentData?.type === 'AND'
    const isClosed = displayType === 'hover' && !isOpened;
    const ref = useRef<HTMLDivElement>(null);
    const [calculatedWidth, setCalculatedWidth] = useState<number | undefined>(undefined);
    const openTestablePopupWindow = useOpenTestablesPopupWindow();

    useLayoutEffect(() => {
        setCalculatedWidth(ref.current?.offsetWidth);
    }, [ref]);

    const openPopup = (type: TestableCompositeData['type']) => () => {
        const context = {
            id: 'context-right-button',
            scope: 'tree-node',
            data: {
                componentType: 'filter',
                targetType: 'testableComposite',
                targetId: contextID,
                // @ts-ignore
                groupType: type,
            }
        } as PopupWindowStateContext<TreeContextData>

        openTestablePopupWindow({
            // @ts-ignore
            context,
            onClose: (data) => {
                if (data.status !== 'success' || !data.components) {
                    return
                }
                // @ts-ignore
                const saver = new TestablesSaver(context)
                // @ts-ignore
                saver.add(data.components)
            }
        })
    }
    return <div className={classNames('cp-right-context-buttons', {
        'absolute invisible': !calculatedWidth
    })}>
        <div ref={ref} className={classNames({
            'z-1000 transition-all duration-500': true,
            'absolute z-1000 right-0 translate-x-full top-1/2 -translate-y-1/2': isInsideAND,
            '--absolute relative --right-0 --translate-x-full --top-1/2 ----translate-y-1/2': !isInsideAND,
            'space-y-1': conditionOrFilterIds.length === 1,
            'space-y-2': conditionOrFilterIds.length > 1,
            'opacity-0 group-hover:opacity-100 overflow-hidden': isClosed,
        })} style={{
            // width must be set to auto if calculatedWidth is not yet calculated so that it can be calculated
            // then if it is calculated, we can set it to 0 so that we can animate it with css
            width: !calculatedWidth ? 'auto' : (isClosed ? 0 : calculatedWidth)
        }}>
            <RightContextButton type={'AND'}
                                color={color}
                                label={__('AND')}
                                onClick={openPopup('AND')}
                                onRightButtonHoverStart={onRightButtonHoverStart}
                                onRightButtonHoverEnd={onRightButtonHoverEnd}
            />
            <RightContextButton type={'OR'}
                                color={color}
                                label={__('OR')}
                                onClick={openPopup('OR')}
                                onRightButtonHoverStart={onRightButtonHoverStart}
                                onRightButtonHoverEnd={onRightButtonHoverEnd}
            />
        </div>
    </div>;
}
