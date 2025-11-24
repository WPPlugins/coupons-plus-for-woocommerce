import React, {FC, useMemo} from "react";
import {findNode, TestableData, useNodesStore} from "./store";
import {getCardComponentData} from "./cards";
import {cardRenderers} from "./CardRenderers";
import {useMeasure} from "react-use";
import {ColorOption, ColorOptionWithCustomTint, useColor} from "./Color";
import {CardRendererFromCardComponentDataDecorator} from "./CardRenderer";
import {CardItem, CardItemProps} from "./CardItem";
import {useCardRenderer} from "./hooks";

export type ContextCardItemProps = Pick<CardItemProps, 'position'|'dynamicRemoveButton'> & ColorOptionWithCustomTint & {
    id: TestableData['id'],
    data?: TestableData,
    onClick?: (id: ContextCardItemProps['id']) => void,
    onRemoveClick?: (id: ContextCardItemProps['id']) => void,
    active?: boolean,
}

export const ContextCardItem: FC<ContextCardItemProps> = ({
                                                              id,
                                                              data,
                                                              position,
                                                              color,
                                                              onClick,
                                                              active,
                                                              onRemoveClick,
                                                              dynamicRemoveButton
                                                          }) => {
    const cardRenderer = useCardRenderer(data ? data : id, 'testables')

    return <CardItem color={color}
                     position={position}
                     context={'testable'}
                     cardRenderer={cardRenderer}
                     onClick={onClick ? (() => onClick?.(id)) : undefined}
                     active={active}
                     onRemoveClick={onRemoveClick ? (() => onRemoveClick?.(id)) : undefined}
                     dynamicRemoveButton={dynamicRemoveButton}
    />
}
