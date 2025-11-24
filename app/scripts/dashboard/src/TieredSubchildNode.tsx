import React, {FC} from "react";
import {colors} from "./tree/Colors";
import {NodeWithAnchors} from "./NodeWithAnchors";
import {NodeProps} from "@xyflow/react";
import {useCardRenderer, useLazyGrove} from "./tree/hooks";
import {Card} from "./tree/Card";
import {CardItem} from "./tree/CardItem";
import {TreeNode} from "./tree/TreeNode";
import {useBranch, useTreeNodeTestable} from "./tree/TreeHooks";
import {Anchor, TestablePartial} from "./tree/store";
import {PopupWindowStateContext, TreeContextData} from "./tree/atoms";
import {TestablesSaver} from "./tree/TestablesSaver";
import {useOpenTestablesPopupWindow} from "./tree/useOpenTestablesPopupWindow";

export type TierSubchildNodeProps = {}

export const TieredSubchildNode: FC<TierSubchildNodeProps & NodeProps> = ({id}) => {
    const color = colors.purple
    const testableNode = useTreeNodeTestable(id)
    const branch = testableNode?.branch
    const cardRenderer = useCardRenderer(id, 'testablePartials')
    const openTestablePopupWindow = useOpenTestablesPopupWindow()
    if (!testableNode) {
        console.error('TieredSubchildNode: testableNode not found', id)
        return null;
    }
    if (!branch) {
        console.error('TieredSubchildNode: testable not found', id)
        return null;
    }
    const baseTestable = testableNode.getTestable().getParent()

    return <NodeWithAnchors data={{
        sourceAnchor: branch.isTiered() ? {
            id: 'bottom',
            position: 'bottom',
        } as Anchor : undefined
    }} color={color} right={branch.isSimple()} centerExtraAnchor={false}>
        <Card color={color}>
            <CardItem color={color}
                      position={'single'}
                      context={'tier-subchild'}
                      cardRenderer={cardRenderer}
                      onClick={() => {
                          // open the testabls popup to edit ts, in TIER SUBCHILD context!
                          const context = {
                              id: 'subchild-edit',
                              scope: 'tier-subchild', // don't change it as it's used in the popup to locate the correct testable!
                              data: {
                                  componentType: baseTestable?.getTestableType() || 'filter',
                                  supportsMultipleComponents: false,
                                  supportsOptionalQuantity: false,
                                  targetType: 'testablePartial',
                                  mode: 'edit',
                                  targetId: id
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

                                  // here we have the component with extra data possibly added so let's just add the expected testable partial structure,
                                  // i dont know how i feel abt this though bc if we change the partials structure there's a good chance we'll forget to change it here and only find out after trying to update a partial from the ui (bug)
                                  // let's just hope typescript catches this?
                                  saver.update<TestablePartial>(data.components.map(partialMergeWithParent => ({
                                      id: partialMergeWithParent.id as string,
                                      options: partialMergeWithParent.options,
                                  })))
                              }
                          });
                      }}
            />
        </Card>
    </NodeWithAnchors>
}
