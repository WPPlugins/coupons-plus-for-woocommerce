import React, {FC} from "react";
import classNames from "classnames";
import {RemoveButton, RemoveButtonProps} from "./RemoveButton";
import {HoveredContextIDAtom} from "./atoms";
import { useAtomValue } from "jotai";
import {useNodesStore} from "./store";

export type TestableCompositeRemoveButtonProps = {
    show: boolean,
} & Pick<RemoveButtonProps, 'onRequestToUnHighlight'|'onRequestToHighlight'|'entityID'>;

/**
 * A separate component so that when the HoveredContextIDAtom state changes, the entire TestableComposite doesn't re-render
 */
export const TestableCompositeRemoveButton: FC<TestableCompositeRemoveButtonProps> = ({show, onRequestToUnHighlight, onRequestToHighlight, entityID}) => {
    const hoveredContextID = useAtomValue(HoveredContextIDAtom)
    const removeTestable = useNodesStore(store => store.removeTestable)

    return <div className={classNames({
        'opacity-30': show && hoveredContextID,
    })}>
        <RemoveButton entityID={entityID}
                      onClick={() => {
                          removeTestable(entityID)
                      }}
                      show={show}
                      positionX={'right-corner'}
                      onRequestToHighlight={onRequestToHighlight}
                      onRequestToUnHighlight={onRequestToUnHighlight}
        />
    </div>;
}