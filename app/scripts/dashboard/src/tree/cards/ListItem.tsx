import React, {FC, PropsWithChildren} from "react";

export type ListItemProps = {}

export const ListItem: FC<ListItemProps & PropsWithChildren> = ({children}) => {
    return <li className="flex items-start space-x-1">
        <div className="min-w-2 min-h-2 max-w-2 max
        -h-2 rounded-[2px] bg-gray-200 mt-[2px]"></div>
        <div className="leading-[14px]">{children}</div>
    </li>
}
