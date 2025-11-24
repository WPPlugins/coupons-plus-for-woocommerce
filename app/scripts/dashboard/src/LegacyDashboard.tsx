import React, {FC} from "react";
import Preconditions from "./Preconditions";
import {Tree} from "./Tree";
import Main from "./ClassicMain";

export type ClassicDashboardProps = {
}

export const LegacyDashboard: FC<ClassicDashboardProps> = ({}) => {
    return <div className="cp-dashboard text-gray-400 w-full h-full flex flex-row items-stretch space-x-3 bg-gray-200">
        <Main />
    </div>

}
