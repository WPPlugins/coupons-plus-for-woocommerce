<?php

namespace CouponsPlus\App\Coupon\Tree\Testable;

use CouponsPlus\App\Conditions\ItemsSet;
use CouponsPlus\App\Coupon\Tree\Abilities\NodeData;
use CouponsPlus\App\Coupon\Tree\Abilities\NodeDatas;
use CouponsPlus\App\Coupon\Tree\Abilities\NodeDataFilterableSet;

use function CouponsPlus\App\Coupon\Tree\TestableHooks\excludingTestableTypes;
use function CouponsPlus\App\Coupon\Tree\TestableHooks\usingSorter;

class IgnoringFiltersFromBranchFilterableSet extends SetFiltererFromNodeDataDecorator implements NodeDataFilterableSet
{
    public function filterSet(ItemsSet $itemsSet, NodeData $nodeData, NodeDatas $relatedNodeDatas): ItemsSet
    {
        [$filteredItems] = excludingTestableTypes(
            $nodeData->getBranch()->getFilterTypesToIgnore()->asArray(),
            fn() => $this->setFilterer->filterSet($itemsSet, $nodeData, $relatedNodeDatas)
        );

        return $filteredItems;
    }
}
