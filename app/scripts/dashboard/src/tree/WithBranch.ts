import {BranchNode, StateBranchNode} from "./StateBranchNode";

export interface WithBranch {
    setBranch(branch: BranchNode): any;
    get branch(): BranchNode
}