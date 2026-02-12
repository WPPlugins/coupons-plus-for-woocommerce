import React, {FC} from "react";
import {WelcomeUseClassic} from "./WelcomeUseClassic";

export type WelcomeBottomProps = {
}

export const WelcomeBottom: FC<WelcomeBottomProps> = ({}) => {
    return <div>
        <WelcomeUseClassic />
        -
    </div>
}
