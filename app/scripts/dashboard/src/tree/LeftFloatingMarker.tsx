import React, {FC} from "react";
import {__} from "../globals";

export type LeftFloatingMarkerProps = {
    prefix?: string,
    label: string,
}

export const LeftFloatingMarker: FC<LeftFloatingMarkerProps> = ({prefix, label}) => {
    return <div className="absolute -left-28 h-full flex items-center">
                <span className="text-gray-400 text-base font-medium mr-2 flex items-center gap-1">
                    {prefix && <span className={'opacity-70'}>{prefix}:</span>}
                    <span>{label}</span>
                </span>
        <div className="relative h-full w-6">
            <div className="absolute left-0 top-0 w-3 h-6 border-l-2 border-t-2 border-gray-200 rounded-tl-2 "></div>
            <div className="absolute left-0 top-6 bottom-6 w-0 border-l-2 border-gray-200"></div>
            <div className="absolute left-0 bottom-0 w-3 h-6 border-l-2 border-b-2 border-gray-200 rounded-bl-2"></div>
        </div>
    </div>

}
