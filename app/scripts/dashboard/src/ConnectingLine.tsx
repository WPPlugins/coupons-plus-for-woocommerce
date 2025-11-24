import React, {FC} from "react";
import {EdgeProps, getSmoothStepPath, SmoothStepEdge, SmoothStepEdgeProps} from "@xyflow/react";
import {getNode, TestableCompositeData, useNodesStore} from "./tree/store";
import {Color} from "./tree/Color";
import {colors, getColorForComponentType} from "./tree/Colors";
import {useShallow} from "zustand/react/shallow";
import {getIdWithoutLastSuffix} from "./tree/testables";
import {AnimatePresence, motion} from 'motion/react';
import {useAtomValue} from "jotai";
import {LayoutAnimationInProgressAtom} from "./tree/atoms";
import tree, {findNodeDomElement} from "./Tree";
import {TestableNode} from "./tree/TestableNode";
import {StateBranchNode} from "./tree/StateBranchNode";
import {NodesFinder} from "./tree/NodesFinder";
import {TestableCompositeNode} from "./tree/TestableCompositeNode";
import {TreeNode} from "./tree/TreeNode";

export type ConnectingLineProps = SmoothStepEdgeProps & EdgeProps

export const ConnectingLine: FC<ConnectingLineProps> = ({id, source: sourceID, target: targetID, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, ...props}) => {
    const getGroveNode = useNodesStore(store => store.getGroveNode);
    const findColor = (node: unknown, sourceOrtarget: 'source' | 'target') => state => {
        const getBaseTestableColor = (node: StateBranchNode) => {
            // @ts-ignore
            const baseTestable = getGroveNode(node.data.data.baseTestableId) as TestableCompositeNode
            //const mode = baseTestable.getMode()
            return getColorForComponentType(baseTestable.getMode()) ?? colors.gray
        }

        /*if (typeof node === 'undefined') {
            node = getGroveNode(id)
        }*/
        if (node instanceof TestableCompositeNode) {
            return getColorForComponentType(node.getTestable().getMode())
        } else if (node instanceof StateBranchNode) {
            if (node.isSimple()) {
                // both offers and select action are blue
                return colors.blue;
            } else {
                // this is a tiered branch, so let's figure out the mode of the base testable
                if (node.isTiered()) {
                    try {
                        return getBaseTestableColor(node);
                    } catch (e) {
                        return colors.gray
                    }

                } else {
                    return colors.gray
                }

                return colors.gray
            }
        } else if (node instanceof TreeNode) {
            // this is a step anchor branch from a tier that is represented as a treenode
            // lets confirm that this is a tier by checking if it has a parent
            if (node.hasParent()) {
                // this is indeed a tier! so let's get the color of its parent's base testable
                const parentBranch = node.getParentBranch()

                return parentBranch? getBaseTestableColor(parentBranch) : colors.gray
            }
            return colors.gray
        } else {
            // return a default so that the typescript can stop bitching abt this
            return colors.gray;
        }

        if (!sourceOrTargetRenderedNode) {
            return colors.gray;
        }
        // this should prolly be abstracted to they own node component
        const sourceOrTargetRenderedNodeData = sourceOrTargetRenderedNode.data
        const {renderedNodeType} = sourceOrTargetRenderedNodeData || {}

        if (renderedNodeType === 'root') {
            const nodeData = getNode(state, getIdWithoutLastSuffix(sourceID)) as TestableCompositeData
            // we know it's a testable composite so lets get the color based on the mode: test or filter
            return getColorForComponentType(nodeData.mode);
        } else if (renderedNodeType === 'step-anchor') {
            //if the step anchor is a tiered base (not an a, b, c anchor but the anchor for the base tier)
            if (sourceOrTargetRenderedNodeData.type === 'tiered-base') {
                // then get color of the anchor's target
                const branch = tree.getRenderedNode(sourceOrTargetRenderedNodeData.targetNodeId!)!
                const nodeData = tree.testables.getNode(branch.data.testableID!) as TestableCompositeData

                return getColorForComponentType(nodeData.testableType);
            }

            if (sourceOrtarget === 'target') {
                // get me the color of the source
            } else if (sourceOrtarget === 'source') {
                // get me the color of the target
            }

            return colors.gray;
            //return getColorForComponentType(nodeData.mode);
        } else if (renderedNodeType === 'branch-first-passing-node') {
            if (sourceOrTargetRenderedNode.type === 'tiered-base-node') {
                const nodeData = tree.testables.getNode(sourceOrTargetRenderedNodeData.testableID!) as TestableCompositeData

                return getColorForComponentType(nodeData.testableType);
            }

            return colors.gray;

        }
    }

    // i believe this could be inside the other useNodesStore call above this might affect performance
    const sourceNode = getGroveNode(sourceID);
    const targetNode = getGroveNode(targetID);
    const sourceColor: Color = useNodesStore<Color>(useShallow(findColor(sourceNode, 'source')))
    const targetColor: Color = useNodesStore<Color>(useShallow(findColor(targetNode, 'target')))

    // Generate a unique ID for this gradient
    const gradientId = `gradient-${id}`;
    const [edgePath] = getSmoothStepPath({
        sourceX,
        sourceY,
        targetX,
        targetY,
        sourcePosition,
        targetPosition,
        borderRadius: 30
    });
    return <>
        {/* Define the gradient in defs */}
        <defs>
            <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1={sourceX} y1={sourceY} x2={targetX} y2={targetY}>
                <stop offset="0%" style={{stopColor: sourceColor.get(80).source, stopOpacity: 1}} />
                <stop offset="100%" style={{stopColor: targetColor.get(100).source, stopOpacity: 1}} />
            </linearGradient>
        </defs>

        {/* Use the gradient in the edge */}
            <motion.path
                id={gradientId}
                style={{
                    transition: 'all 0.5s ease-in-out',
                }}
                d={edgePath}
                fill="none"
                strokeWidth={2}
                strokeLinecap={'round'}
                strokeLinejoin={'round'}
                stroke={`url(#${gradientId})`}
                // Framer Motion animation props
                initial={{ d: edgePath }}
                animate={{
                    opacity: 1,
                    strokeWidth: 2,
                    d: edgePath
                }}
                exit={{
                    opacity: 0,
                    strokeWidth: 0,
                    transition: { duration: 0.3, ease: "easeOut" }
                }}
            />
    </>
}
