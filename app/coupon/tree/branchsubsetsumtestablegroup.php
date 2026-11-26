<?php

namespace CouponsPlus\App\Coupon\Tree;

use CouponsPlus\App\Conditions\BuiltIn\Filters\NumberOfItems;
use CouponsPlus\App\Conditions\ItemsSet;
use CouponsPlus\App\Conditions\Abilities\TestableComposite;

use function CouponsPlus\App\Coupon\Tree\TestableHooks\useBranch;

/**
 * Hooks to the current branch for subset sum calculations per branch
 */
class BranchSubsetSumTestableGroup implements TestableComposite
{

    public TestableGroup $testableGroup;

    public function __construct(TestableGroup $testableGroup)
    {
        $this->testableGroup = $testableGroup;
    }

    public function filterSet(ItemsSet $itemsSet): ItemsSet
    {
        (object) $branch = useBranch();

        if (!$branch) {
            return $this->testableGroup->filterSet($itemsSet);
        }

        // run the filters if this is not a qty filter (eg this is a min. combined cost of items)
        if (!($this->testableGroup->testableGroups->first() instanceof NumberOfItems)) {
            $itemsSet = $this->testableGroup->filterSet($itemsSet);
        }

        return $branch->filterItemsSetContextQuantityBeforePassingToBranch($itemsSet, $this->testableGroup);
    }
}