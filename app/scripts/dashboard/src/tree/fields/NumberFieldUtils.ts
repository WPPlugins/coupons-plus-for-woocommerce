import classNames from "classnames";

export const getNumberContainerClasses = ({border = true}: {border?: boolean} = {}) => classNames('inline-flex flex-col space-y-1 items-center --min-w-36 rounded-1 bg-white bg-opacity-30', {
    'hover:ring-[4px] hover:ring-gray-150 hover:ring-opacity-40 hover:ring-offset-[1px] ---ring-offset-transparent border-gray-150 border-[2px] py-1 px-1': border === true
})