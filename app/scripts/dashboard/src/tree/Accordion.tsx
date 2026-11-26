import { useState, type ReactNode } from "react";
import { EmulatedButton } from "./EmulatedButton";
import { SmoothHeight } from "./cards/SmoothHeight";
import classNames from "classnames";

export const Accordion = ({title, children}: {title: ReactNode} & React.PropsWithChildren): ReactNode => {
    const [isOpened, setIsOpened] = useState(false)

    return <div className="mt-4">
        <div>
            <div className={classNames("w-full rounded-1 flex flex-col bg-gray-100/80 hover:!bg-gray-150/60 transition ease scale-100 active:scale-95 px-4", {
                '': isOpened
            })}>
                <EmulatedButton onClick={setIsOpened.bind(this, !isOpened)}>
                    <h2 className="text-base text-gray-600/60 flex items-center justify-between gap-2 py-4">
                        {title}
                        {!isOpened? <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="min-w-5 max-w-5 min-h-5 max-h-5">
                            <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
                        </svg> : '-'}
                    </h2>
                </EmulatedButton>
                <SmoothHeight>
                    {isOpened && <div className="pb-4">{children}</div>}
                </SmoothHeight>
            </div>
        </div>
    </div>
}
