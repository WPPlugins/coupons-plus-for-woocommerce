import React, {FC} from "react";
import {__} from "./globals";

export type ProBadgeProps = {
}

export const ProBadge: FC<ProBadgeProps> = ({}) => {
    return <span className="text-smaller-3 uppercase inline-flex py-1 px-2 rounded-4 bg-gray-350 text-white">{('PRO')}</span>
}
