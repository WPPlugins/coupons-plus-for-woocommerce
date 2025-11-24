import React, {FC, PropsWithChildren} from "react";
import classNames from "classnames";

export type containerProps = {
    withBorder?: boolean;
}

export const Container: FC<containerProps & PropsWithChildren> = ({withBorder = true, children}) => {
    return <div className={classNames('space-y-5 mt-5 w-full flex flex-col items-center', {
        'border-px border-gray-200 border-opacity-80 rounded-1 p-6': withBorder,
    })}>{children}</div>
}
