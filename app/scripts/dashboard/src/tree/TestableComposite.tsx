import React, {FC, useEffect, useLayoutEffect, useRef, useState} from "react";
import {TestableCompositeData, findDataForNode, useNodesStore} from './store';
import {useShallow} from 'zustand/react/shallow';
import {Context, ContextProps} from "./Context";
import {testableTypeLabel, useIsRoot, useParentId} from "./testables";
import classNames from "classnames";
import {RemoveButton} from "./RemoveButton";
import {useHover, useLazyTestables} from "./hooks";
import {ColorOption, request} from "./Color";
import {useAtom} from "jotai";
import {HoveredTestableCompositeIDAtom} from "./atoms";
import {TestableCompositeRemoveButton} from "./TestableCompositeRemoveButton";
import {PlaceholderContext} from "./PlaceholderContext";
import {motion, AnimatePresence} from 'motion/react';
import {TestableGroupSeparator} from "./TestableGroupSeparator";
import {useSuggestedScopeForTestableId} from "./getSuggestedScopeForTestable";
import {__} from "../globals";
import {LeftFloatingMarker} from "./LeftFloatingMarker";

export type TestableCompositeProps =
    Pick<TestableCompositeData, 'id'>
    & Partial<Pick<ContextProps, 'buttonsDisplay' | 'buttonsAreEnabled'>>
    & Partial<ColorOption>
    & {
    isRoot?: boolean,
    hardHighlight?: boolean,
    removable?: boolean,
}

interface NodeData {
    data: TestableCompositeData;
    children: TestableCompositeData['id'][];
}

export const TestableComposite: FC<TestableCompositeProps> = ({
                                                                  id,
                                                                  color,
                                                                  buttonsDisplay,
                                                                  buttonsAreEnabled,
                                                                  hardHighlight,
                                                                  isRoot = false,
                                                                  removable = true,
                                                              }) => {
    const {data, children}: NodeData = useNodesStore(useShallow(findDataForNode(id)))
    // this is the id of the testable composite that might be used inside callbacks where they define the id of the current iterable item
    const originalID = id
    const parentID = useParentId(id)
    const parent: NodeData | undefined = useNodesStore(useShallow(findDataForNode(parentID)));
    const [hoveredTestableCompositeID, setHoveredTestableCompositeID] = useAtom(HoveredTestableCompositeIDAtom)
    const testableCompositeRef = useRef<HTMLDivElement>(null)
    const [canShowPlaceholder, setCanShowPlaceholder] = useState(false)
    const testables = useLazyTestables()
    // hard highlighted means a darker, full color
    // soft highlighted means a lighter, color used for general hovering
    const [isHardHighlighted, setIsHardHighlighted] = useState(false)
    const contextsParentRef = useRef<HTMLDivElement>(null);
    const suggestedScope = useSuggestedScopeForTestableId(originalID)

    if (!data) {
        return
    }
    //if context, draw a context
    if (data.type === 'context') {
        return <Context id={data.id}
                        data={data}
                        color={color}
                        removable={removable}
                        buttonsDisplay={buttonsDisplay}
                        highlight={hardHighlight}
                        onRightButtonHoverStart={type => {
//                            setCanShowPlaceholder(true || true)
                        }}
                        onRightButtonHoverEnd={type => {
                            //                          setCanShowPlaceholder(false)
                        }}
                        buttonsAreEnabled={buttonsAreEnabled}
        />
    }

    //else re-draw each child as a testable composite
    const isDefaultGroup = children.length === 1;
    let isANDRootWithOneContext = isRoot && isDefaultGroup && data.type === 'AND';
    let isRootWithMoreThanOneContext = !(isRoot && children.length === 1);
    let isHovered = hoveredTestableCompositeID === id;
    let testableGroupInTreeIsHovered = false;

    if (hoveredTestableCompositeID) {
        testableGroupInTreeIsHovered = testables.getRootNode(hoveredTestableCompositeID)?.id === testables.getRootNode(id)?.id
    }

    isHovered = testableGroupInTreeIsHovered

    const shouldBeHardHighlighted = hardHighlight || isHardHighlighted;

    let height: number = testableCompositeRef.current && testableCompositeRef.current.getBoundingClientRect().height || 0;
    const separator = <TestableGroupSeparator testableCompositeID={id} type={data.type}
                                              style={data.type === 'AND' ? 'icon' : 'text'}>
        {testableTypeLabel(data.type)}
    </TestableGroupSeparator>;

    return <div ref={testableCompositeRef}
                className={classNames('testable-composite relative flex items-center', {
                    'mx-2': data.type === 'AND',
                    '--bg-gray-100': parentID && parent.data.type !== 'context',
                    'my-3': data.type === 'OR',
                })}
                key={id}
                onMouseEnter={(event) => {
                    setHoveredTestableCompositeID(id)
                }}
                onMouseLeave={(event) => {
                    // here check that if the event.target which is the element we left for is a descendant of the current TestableComposite ref then we should not set the hoveredTestableCompositeID to an empty string
                    if (!event.relatedTarget) {
                        return;
                    }

                    try {
                        // @ts-ignore
                        if (testableCompositeRef.current?.contains(event.relatedTarget) || event.relatedTarget.classList.contains('testable-composite') || event.relatedTarget.classList.contains('testable-composite-group')) {
                            return
                        }
                    } catch (e) {

                    }

                    setHoveredTestableCompositeID('')
                }}
    >
        {isRoot && suggestedScope === 'bogo' && (<LeftFloatingMarker prefix={__('BOGO')} label={__('Buy')} /> )}
        {children.length > 1 && <div
            className={classNames('absolute border-[3px] rounded-[26px] !ml-[50%] translate-x-[-50%] transition-colors duration-500 ', {
                [`${request(color)?.border(10)} border-opacity-80`]: shouldBeHardHighlighted ? false : !isHovered,
                [`${request(color)?.border(20)}`]: shouldBeHardHighlighted ? false : isHovered && !shouldBeHardHighlighted,
                [`${request(color)?.border(70)}`]: shouldBeHardHighlighted,
                'bg-gray-100 bg-opacity-75': !!parentID,
                'w-[calc(100%-120px)] mx-10': data.type === 'OR',
                'w-[calc(100%+12px)]': data.type === 'AND',
            })}
            style={{height: data.type === 'OR' ? height + (4 * 6) : height - (4 * 14)}}
        >
            <div className="">
                <TestableCompositeRemoveButton
                    entityID={id}
                    show={isRootWithMoreThanOneContext && isHovered}
                    onRequestToHighlight={setIsHardHighlighted.bind(this, true)}
                    onRequestToUnHighlight={setIsHardHighlighted.bind(this, false)}
                />
            </div>
        </div>
        }
        {!parentID && <div
            className="absolute !left-1/2 -translate-x-1/2 !top-1/2 -translate-y-1/2 box-content p-6 w-full h-full">

        </div>}
        <div ref={contextsParentRef} key={id}
             className={classNames('testable-composite-group relative flex items-center', {
                 'space-x-3 items-center': data.type === 'OR',
                 'flex-col space-y-1 justify-center': data.type === 'AND'
             })}>
            {children.map((id, index) => {
                const showExtraContextPlaceholder = canShowPlaceholder || (!isDefaultGroup/*isANDRootWithOneContext*/ && (isHovered || false) && index + 1 === children.length);

                return <>
                    <TestableComposite key={id}
                                       id={id}
                                       color={color}
                                       hardHighlight={shouldBeHardHighlighted}
                                       buttonsDisplay={
                                           //important to check that the property hasnt been set already
                                           ((isRoot || parent) && (children.length > 1)) || (!isRoot && isDefaultGroup) ? 'hover' : undefined
                                       }
                    />
                    {index + 1 != children.length && separator}
                    <AnimatePresence>
                        {!isDefaultGroup && children.length === index + 1 && <motion.div
                            animate={{
                                opacity: isHovered ? 1 : 0,
                                marginLeft: data.type === 'OR' ? 0 : undefined, // because of tailwind

                                width: data.type === 'OR' ? (isHovered ? 'auto' : 0) : undefined,
                                height: data.type === 'AND' ? (!isHovered ? 0 : 'auto') : undefined,
                                transition: {
                                    width: {
                                        duration: 0.3,
                                    },
                                    height: {
                                        duration: 0.3,
                                    },
                                    opacity: {
                                        duration: data.type === 'AND' ? 0.3 : 0.2,
                                    }
                                }
                            }}
                            exit={{
                                width: data.type === 'OR' ? 0 : undefined,
                                height: data.type === 'AND' ? 0 : undefined,
                                opacity: data.type === 'OR' ? 0 : undefined,
                            }}
                            initial={{
                                // width on the OR and height on the AND bc or is horizontal and and is vertical
                                width: data.type === 'OR' ? 0 : undefined,
                                height: data.type === 'AND' ? 0 : undefined,
                                opacity: 0,
                            }}
                        >
                            {separator}
                        </motion.div>}
                        {!isDefaultGroup && (data.type === 'AND' ? (index + 1 === children.length) : showExtraContextPlaceholder) && (
                            <motion.div
                                className={classNames('relative z-[1000000000] cp-placeholder !hover:pointer-events-auto', {
                                    'pointer-events-none': !isHovered,
                                    //'absolute': data.type === 'AND' && !isHovered,
                                    //'!opacity-0': data.type === 'AND' && !isHovered,
                                })}
                                key="placeholder"
                                initial={{
                                    // width on the OR and height on the AND bc or is horizontal and and is vertical
                                    width: data.type === 'OR' ? 0 : undefined,
                                    height: data.type === 'AND' ? 0 : undefined,
                                    opacity: 0,
                                }}
                                animate={{
                                    width: data.type === 'OR' ? 'auto' : (getTheHighestWidthExcludingPlaceholder(contextsParentRef.current) || 0),
                                    height: data.type === 'AND' ? !isHovered ? 0 : 'auto' : undefined,
                                    opacity: data.type === 'AND' && !isHovered ? 0 : 1,
                                    transition: {
                                        width: {
                                            duration: 0.3,
                                        },
                                        height: {
                                            duration: 0.4,
                                        },
                                        opacity: {
                                            duration: data.type === 'AND' ? 0.3 : 0.0,
                                        }
                                    }
                                }}
                                exit={{
                                    width: data.type === 'OR' ? 0 : undefined,
                                    height: data.type === 'AND' ? 0 : undefined,
                                    opacity: data.type === 'OR' ? 0 : undefined,
                                }}
                            >
                                <PlaceholderContext testableCompositeId={originalID}/>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </>
            })}
        </div>
    </div>
}

const getTheHighestWidthExcludingPlaceholder = (element: HTMLElement | null) => {
    if (element) {
        let highestWidth = 0;
        for (let i = 0; i < element.children.length; i++) {
            const child = element.children[i];
            if (!child.className.includes('cp-placeholder')) {
                const currentWidth = child.getBoundingClientRect().width;
                if (highestWidth < currentWidth) {
                    highestWidth = currentWidth
                }
            }
        }

        return highestWidth
    }
}