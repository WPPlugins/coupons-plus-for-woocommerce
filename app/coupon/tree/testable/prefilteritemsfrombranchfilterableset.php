<?php

namespace CouponsPlus\App\Coupon\Tree\Testable;

use CouponsPlus\App\Conditions\ItemsSet;
use CouponsPlus\App\Coupon\Tree\Abilities\NodeData;
use CouponsPlus\App\Coupon\Tree\Abilities\NodeDatas;
use CouponsPlus\App\Coupon\Tree\Abilities\NodeDataFilterableSet;
use function CouponsPlus\App\Coupon\Tree\TestableHooks\useSkipBranchItemPrefiltering;


/**
 * Tells the branch if we need to ignore items.
 *
 * Basicly this is used for asking the offers branch to maybe exclude some bogo items from being passed to it.
 */
class PreFilterItemsFromBranchFilterableSet extends SetFiltererFromNodeDataDecorator implements NodeDataFilterableSet
{
    public function filterSet(ItemsSet $itemsSet, NodeData $nodeData, NodeDatas $relatedNodeDatas): ItemsSet
    {
        $skipPrefiltering = useSkipBranchItemPrefiltering();

        if (!$skipPrefiltering) {
            $itemsSet = $nodeData->getBranch()->preFilterSet($itemsSet);
        }

        return $this->setFilterer->filterSet($itemsSet, $nodeData, $relatedNodeDatas);
    }
}
