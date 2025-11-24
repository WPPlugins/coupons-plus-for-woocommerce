import {TestableComposite} from './TestableComposite';
import {colors, getColorForComponentType} from "./Colors";
import {Handle} from "./Handle";
import {NodeProps, Position} from '@xyflow/react';
import {TestableCompositeData, useNodesStore} from "./store";
import {NodeWithAnchors} from "../NodeWithAnchors";
import {motion} from 'motion/react';
import {FC} from "react";
import {Grove} from "./Grove";
import {TestableCompositeNode} from "./TestableCompositeNode";

let activeIntervalIds = []
export const TestableCompositeRenderer: FC<NodeProps> = ({id}) => {
    //id = id?.includes('->testable')? id.replace('->testable', '') : id
    //const isARootNode: boolean = useParentId(id) === undefined
    //const {renderedNodeType, isDefaultAND} = renderedNodeData
    const grove = useNodesStore(store => Grove.fromState(store))
    const testablecompositeNode = grove.get<TestableCompositeNode>(id)

    if (!testablecompositeNode) {
        console.error('TestableCompositeRenderer: testablecompositeNode not found', id)
        return null;
    }
    const isARootNode: boolean = testablecompositeNode.isRoot()//renderedNodeType === 'root'
    const isDefaultAND = testablecompositeNode.getTestable().isDefault()
    const data = testablecompositeNode.getTestable().getData() as TestableCompositeData
    //const data = useNodeData(id) as TestableCompositeData
//    const updateNodeInternals = useUpdateNodeInternals();

    if (!data) {
        return null;
    }
    const {mode} = data
    const color = colors.purple;

    const testableComposite = <TestableComposite id={id} color={color} isRoot={isARootNode} removable={true}/>;

    if (isARootNode) {
        return <div className={'relative testable-composite-group'}>
            <Handle type={'target'} position={Position.Top} color={{
                color: colors.gray,
                tint(color, type, context) {
                    return color.text(20)
                }
            }} />
            {testableComposite}
            <Handle type={'source'} position={Position.Bottom} id={'bottom'}
                    color={getColorForComponentType(mode === 'test' ? "condition" : mode)}/>
        </div>;
    }

    /**
     * Bellow is for the OR/Path ranch not supported yet
     */
    return;
    let leftX: number = 0;
    let rightX: number = 0;
    const outerRing = 2;

    if (isDefaultAND) {
        leftX = 8 + outerRing
        rightX = (leftX + outerRing - 1) * -1
    } else if (data.type === 'OR') {
        rightX = ((7 * 4) + outerRing) * -1
    }

    return <div className={'relative testable-composite-group'}>
        <motion.div layout={true} transition={{duration: 0.5}}>
            <NodeWithAnchors color={color} data={renderedNodeData} leftX={leftX} rightX={rightX}
                             handlesOverContent={true}>
                {testableComposite}
            </NodeWithAnchors>
        </motion.div>
    </div>;
};