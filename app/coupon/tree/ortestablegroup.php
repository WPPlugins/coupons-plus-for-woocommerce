<?php

namespace CouponsPlus\App\Coupon\Tree;

use CouponsPlus\App\Conditions\Abilities\TestableComposite;
use CouponsPlus\App\Conditions\ItemsSet;
use CouponsPlus\App\Coupon\Tree\Abilities\FilterableGroup;
use CouponsPlus\Original\Collections\Collection;

class ORTestableGroup implements FilterableGroup
{
    // this was not implemented but it is dynamically set in FilterableGroupFactory.php:35 so I guess it defaults to false
    public bool $canRecordSource = false;

    public function filter(Collection $testables, ItemsSet $passedItems): ItemsSet
    {
        /** @var TestableComposite $testable */
        foreach ($testables->asArray() as $testable) {
            (object) $filteredItems = $testable->filterSet($passedItems);

            if ($filteredItems->getItems()->haveAny()) {
                return $filteredItems;
            }
        }

        return new ItemsSet([]);
    } 
}