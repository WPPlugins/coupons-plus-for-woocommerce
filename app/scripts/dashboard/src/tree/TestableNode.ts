import {RendererNodeData, TreeNodeComponent} from "./RendererNodeData";
import {Testable} from "./Testable";
import {TreeNode} from "./TreeNode";
import {TestableCompositeData} from "./store";
import {StateBranchNode} from "./StateBranchNode";
import {WithBranch} from "./WithBranch";
import {ExportableToState} from "./ExportableToState";
import {FlowDataCreator} from "./FlowDataCreator";
import {NestedTestableNodeData} from "./InMemoryTestableNode";

export interface TestableNode<TestableType extends Testable = Testable> extends RendererNodeData, TreeNodeComponent {
    getTestable(): Testable
}

export interface TestableNodeWithBranchAndFlow<TestableType extends Testable = Testable> extends
    TestableNode<TestableType>,
    WithBranch,
    FlowDataCreator,
    ExportableToState<string>
{}
