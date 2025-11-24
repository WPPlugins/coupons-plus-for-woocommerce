import React, {FC} from "react";
import classNames from "classnames";

export type IconicTabProps = {
    icon: React.ReactNode,
    label: string,
    isSelected: boolean,
}

export const IconicTab: FC<IconicTabProps> = ({icon, label, isSelected}) => {
    return <div className={classNames('flex items-center space-x-2')}>
        <div className={classNames(' rounded-[10px] p-[6px]', {
            'bg-purple-tint-90': isSelected,
            'bg-gray-400': !isSelected,
        })}>
            {icon}
        </div>
        <div className={classNames('text-1x ', {
            'text-purple-normal': isSelected,
            'text-gray-400': !isSelected,
        })}>{label}</div>
    </div>}
