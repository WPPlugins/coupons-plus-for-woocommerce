import React, {FC, useEffect, useRef, useState} from "react";
import {TestableCompositeData, TestableCompositeDataWithChildren, TestableData, useNodesStore} from "./store";
import {CardItemProps} from "./CardItem";
import {colors} from "./Colors";
import classNames from "classnames";
import {__} from "../globals";
import {RightContextButtons, RightContextButtonsProps} from "./RightContextButtons";
import {CurrentColor} from "./Color";
import {useChildrenIds, useNodeData, useParentId, useTestableTypeFromContext} from "./testables";
import {useAtom, useSetAtom} from "jotai";
import {HoveredContextIDAtom, PopupWindowStateContext, TestablesPopupWindowStateAtom, TreeContextData} from "./atoms";
import {RemoveButton} from "./RemoveButton";
import {useHover} from "./hooks";
import {ContextCardItem, ContextCardItemProps} from "./ContextCardItem";
import {Card, CardProps} from "./Card";
import {ActionType, RightContextButtonProps} from "./RightContextButton";
import {motion} from 'motion/react';
import {TestablesSaver} from "./TestablesSaver";
import {useOpenTestablesPopupWindow} from "./useOpenTestablesPopupWindow";
import {getSuggestedScopeForTestable} from "./getSuggestedScopeForTestable";

export type ContextProps =
/*
    Pick<TestableCompositeData, 'id'>
*/
    & Pick<RightContextButtonProps, 'onRightButtonHoverStart' | 'onRightButtonHoverEnd'>
    & Pick<CardProps, 'fullWidth' | 'color' | 'scaleOnHover'>
    & {
    id?: string, // only needed when data is not provided
    data: TestableCompositeData | TestableCompositeDataWithChildren,
    buttonsAreEnabled?: boolean,
    removable?: boolean,
    buttonsDisplay?: RightContextButtonsProps['displayType'],
    highlight?: boolean,
    onItemClick?: (id: string | TestableData) => void,
    onRemoveClick?: (id: string | TestableData) => void,
    activeItemIds?: string[]
}


export const Context: FC<ContextProps> = ({
                                              id,
                                              data,
                                              buttonsDisplay,
                                              highlight,
                                              onRightButtonHoverStart,
                                              onRightButtonHoverEnd,
                                              removable = true,
                                              buttonsAreEnabled = true, // ideally this should be false but this was added after it was implemented in several places already so the default has to be true
                                              onItemClick,
                                              onRemoveClick,
                                              activeItemIds = [],
                                              fullWidth = false,
                                              color = colors.purple,
                                              scaleOnHover
                                          }) => {
    id = id || data.id
    let useDataObjectInsteadOfID = !!data?.children;
    const conditionOrFilterIds: (TestableData['id'] | TestableData)[] = useChildrenIds(useDataObjectInsteadOfID ? data : id) // in case data is stale
    const testableType = useTestableTypeFromContext(useDataObjectInsteadOfID ? data : id)
    const parentId = useParentId(id)
    const parentTestableData = useNodeData(parentId)
    const isInsideAND = parentTestableData?.type === 'AND'
    const [hoveredContextID, setHoveredContextID] = useAtom(HoveredContextIDAtom)
    const isHovered = hoveredContextID === id
    const [isHighlighted, setHighlighted] = useState(false)
    const shouldBeHighlighted = highlight || isHighlighted;
    const removeTestable = useNodesStore(store => store.removeTestable)
    const setTestablesPopupWindowState = useSetAtom(TestablesPopupWindowStateAtom)
    const openTestablePopupWindow = useOpenTestablesPopupWindow();

    const rightContextButtons = buttonsAreEnabled && <RightContextButtons color={color} contextID={id}
                                                                          displayType={buttonsDisplay}
                                                                          isOpened={buttonsDisplay === 'hover' && isHovered}
                                                                          parentData={parentTestableData as TestableCompositeData}
                                                                          onRightButtonHoverStart={onRightButtonHoverStart}
                                                                          onRightButtonHoverEnd={onRightButtonHoverEnd}
    />

    const containerRef = useRef<HTMLDivElement | null>(null)
    let [height, setHeight] = useState<number | 'auto'>('auto')

    useEffect(() => {
        if (containerRef.current) {
            const resizeObserver = new ResizeObserver((entries) => {
                // We only have one entry, so we can use entries[0].
                const observedHeight = entries[0].contentRect.height
                setHeight(observedHeight)
            })

            resizeObserver.observe(containerRef.current)

            return () => {
                // Cleanup the observer when the component is unmounted
                resizeObserver.disconnect()
            }
        }
    }, [])

    if (isHovered && typeof height === 'number') {
        //height = height + 100
    }

    return <motion.div style={{height}} animate={{height}} transition={{duration: 0.1}}
                       className="--flex --items-center ---h-10 ----hover:h-40 ---transition-all ---duration-300"
                       onMouseEnter={() => setHoveredContextID(id)}
                       onMouseLeave={() => setHoveredContextID(null)}
    >
        <div ref={containerRef}>
            <Card color={color}
                  highlight={shouldBeHighlighted}
                  blur={!!(hoveredContextID && !isHovered)}
                  onHoverStart={() => setHoveredContextID.bind(null, id)}
                  onHoverEnd={() => setHoveredContextID.bind(null, null)}
                  outerRing={data?.mode === 'filter'}
                  fullWidth={fullWidth}
                  scaleOnHover={scaleOnHover}
                  bottomButton={false ? {
                      icon: <>{false && <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
                                             className="h-3">
                          <path fillRule="evenodd"
                                d="M12 3.75a.75.75 0 0 1 .75.75v6.75h6.75a.75.75 0 0 1 0 1.5h-6.75v6.75a.75.75 0 0 1-1.5 0v-6.75H4.5a.75.75 0 0 1 0-1.5h6.75V4.5a.75.75 0 0 1 .75-.75Z"
                                clipRule="evenodd"/>
                      </svg>}
                          {true && <svg width="8" height="8" viewBox="0 0 8 8" fill="none"
                                        xmlns="http://www.w3.org/2000/svg">
                              <rect width="8" height="8" rx="4" fill="currentColor"/>
                              <path d="M4 2V6M6 4H2" stroke={'#fefefe'} stroke-width="1.5" stroke-linecap="round"
                                    stroke-linejoin="round"/>
                          </svg>}</>,
                      text: __('Add filter'),
                      onClick: () => {
                      }
                  } : undefined}
                  afterContent={<>
                      {removable && <RemoveButton onClick={() => {
                          removeTestable(id)
                          setHoveredContextID(null)
                      }}
                                                  entityID={id}
                                                  show={isHovered}
                                                  onRequestToHighlight={setHighlighted.bind(this, true)}
                                                  onRequestToUnHighlight={setHighlighted.bind(this, false)}
                      />}
                      {isInsideAND && rightContextButtons}
                  </>}
            >
                {conditionOrFilterIds.map(
                    (id, index) => <ContextCardItem
                                                    color={color}
                                                    id={typeof id === 'object' ? id.id : id}
                                                    data={typeof id === 'object' ? id : undefined}
                                                    active={activeItemIds.includes(typeof id === 'object' ? id.id : id)}
                                                    onClick={async () => {
                                                        const testableId = typeof id === 'object' ? id.id : id;
                                                        const suggestedScope = await getSuggestedScopeForTestable(testableId);

                                                        if (onItemClick) {
                                                            onItemClick(id)
                                                            return
                                                        }
                                                        const context = {
                                                            id: 'context-edit',
                                                            scope: 'tree-node',
                                                            data: {
                                                                componentType: testableType,
                                                                targetType: 'testableComposite',
                                                                mode: 'edit',
                                                                targetId: id,
                                                                extraData: {
                                                                    suggestedScope,
                                                                }
                                                            }
                                                        } as PopupWindowStateContext<TreeContextData>

                                                        openTestablePopupWindow({
                                                            context,
                                                            onClose: (data) => {
                                                                if (data.status !== 'success' || !data.components) {
                                                                    return
                                                                }
                                                                // @ts-ignore
                                                                const saver = new TestablesSaver(context)

                                                                saver.update(data.components)
                                                            }
                                                        });
                                                        /*
                                                                                                                    setTestablesPopupWindowState({
                                                                                                                        isOpen: true,
                                                                                                                        context: {
                                                                                                                            scope: 'tree-node',
                                                                                                                            data: {
                                                                                                                                targetType: 'testableComposite',
                                                                                                                                mode: 'edit',
                                                                                                                                targetId: id
                                                                                                                            }
                                                                                                                        }
                                                                                                                    })
                                                        */
                                                    }}
                                                    onRemoveClick={
                                                        /*onRemoveClick ? (() => onRemoveClick?.(id)) : undefined*/
                                                        () => {
                                                            if(onRemoveClick) {
                                                                onRemoveClick(id)
                                                            } else if(removable) {
                                                                typeof id === 'string' && removeTestable(id)
                                                            }
                                                        }
                                                    }
                                                    dynamicRemoveButton={removable || !!onRemoveClick}
                                                    position={classNames({
                                                        'first': index === 0,
                                                        'last': index + 1 === conditionOrFilterIds.length,
                                                        'middle': index > 0 && (index + 1) < conditionOrFilterIds.length
                                                    }) as CardItemProps['position']}
                    />
                )}
            </Card>
        </div>
        {!isInsideAND && rightContextButtons}
    </motion.div>;
}
