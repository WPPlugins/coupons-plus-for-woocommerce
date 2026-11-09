import type { FC } from "react"
import { useSidebarWidth } from "../hooks"
import CouponURLsPanel from "../../CouponURLsPanel"

export const TreeCouponURLs: FC<{}> = ({}) => {

    const sideBarWidth = useSidebarWidth() 
    return <div style={{
        paddingRight: sideBarWidth
    }}>
        <CouponURLsPanel />
    </div>
}
