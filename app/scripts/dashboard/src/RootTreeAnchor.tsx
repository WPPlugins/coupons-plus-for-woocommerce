import React, {FC} from "react";
import {Handle, NodeProps} from "@xyflow/react";
import {Position} from "@xyflow/system";
import {useNodesStore} from "./tree/store";
import {Grove} from "./tree/Grove";

export const RootTreeAnchor: FC<NodeProps> = ({id}) => {
    const treeNumber = useNodesStore(store => {
        const grove = Grove.fromState(store)

        let index = grove.getIndexOfTree(id);
        return typeof index === 'number'? index + 1 : '?'
    })

    return <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
        <span className={'text-gray-600'}>{treeNumber}</span>
        <Handle type={'source'} position={Position.Bottom}  className={'opacity-0'}/>
    </div>
}
