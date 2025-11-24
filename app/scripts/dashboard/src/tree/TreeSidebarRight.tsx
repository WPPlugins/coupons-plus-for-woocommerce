import React, {FC, useEffect} from "react";
import {EmulatedButton} from "./EmulatedButton";
import {TreePreconditions} from "./TreePreconditions";
import {useAtom, useAtomValue} from "jotai/index";
import {rightSidebarWidthAtom, sidebarEdgeOffsetAtom} from "./atoms";
import {useMeasure} from "react-use";
import {CouponsPlus} from "../globals";
import {Button} from "./cards/Button";
import {GroveExporter} from "./export/GroveExporter";
import {useNodesStore} from "./store";
import {ExportableDataFormatPreset} from "./export/AppImporter";
import {Testable} from "./Testable";
import {TreePredates} from "./TreePredates";
import {NewTreeButton} from "./NewTreeButton";
import {AppExporter} from "./export/AppExporter";
import {ExportImportTarget} from "./export/Exporters";
import {SaveButton} from "./SaveButton";
import {AutoApplyButton} from "./AutoApplyButton";
import {LegacyModelSelectorButton} from "./LegacyModelSelectorButton";
import {GoToStoreButton} from "./GoToStoreButton";
import toast from "react-hot-toast";

export type TreeSidebarRightProps = {}

export const TreeSidebarRight: FC<TreeSidebarRightProps> = ({}) => {
    const [sidebarWidth, setSidebarWidth] = useAtom(rightSidebarWidthAtom)
    const edgeOffset = useAtomValue(sidebarEdgeOffsetAtom)
    const [ref, {width}] = useMeasure<HTMLDivElement>()

    useEffect(() => {
        if (width !== sidebarWidth) {
            setSidebarWidth(width)
        }
    }, [width, setSidebarWidth])

    return <div ref={ref}
                className={'absolute z-[100000] flex flex-col gap-3 bg-transparent'}
                style={{
                    // dont set the width here or else it will never resize
                    top: edgeOffset,
                    right: edgeOffset,
                }}>
        <div className="relative">
            <div className="absolute left-0 top-0 translate-x-[calc(-100%-12px)] flex items-center min-w-[max-content] gap-2 ">
                {CouponsPlus.implementations.engine.trees && <NewTreeButton/>}
                <GoToStoreButton />
            </div>
            <div className="space-y-1">
                <SaveButton/>
                <AutoApplyButton />
            </div>
        </div>
        {CouponsPlus.environment === 'development' && <div className="grid gap-2" style={{gridTemplateColumns: '3fr 1fr'}}>
            <Button preset={'gray'} onClick={(e) => exportGroveToConsole('preset', e.metaKey)}>
                Export
            </Button>
            <Button preset={'gray'} onClick={(e) => exportGroveToConsole('server', e.metaKey)}>
                S
            </Button>
        </div>}
        {false && <p className="text-smaller-1 text-gray-400">Add an action to save</p>}
        <div className="grid grid-cols-1 gap-4">
            <TreePreconditions/>
            <TreePredates/>
        </div>
    </div>;
};

function exportGroveToConsole(target: ExportImportTarget = 'preset', exportInPieces: boolean = false) {
    const state = useNodesStore.getState();
    const appExporter = new AppExporter(state, new GroveExporter(state))
    let exportedData = appExporter.export(target) as ExportableDataFormatPreset;

    console.log(`exported [${target}]:`)

    if (exportInPieces) {
        console.log('Exporting in pieces:')
        Object.keys(exportedData).forEach(key => {
            console.log(`${key}:`, JSON.stringify(exportedData[key as keyof typeof exportedData] || ''))
        })
    } else {
        const jsonString = JSON.stringify(exportedData);
        console.log(jsonString)
        console.log(exportedData)

        // Copy to clipboard
        navigator.clipboard.writeText(jsonString).then(() => {
            console.log('Copied to clipboard!')
            toast.success('Export copied to clipboard!')
        }).catch(err => {
            console.error('Failed to copy to clipboard:', err)
            toast.error('Failed to copy to clipboard')
        })
    }
}