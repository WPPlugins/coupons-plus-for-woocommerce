<?php

namespace CouponsPlus\App\Coupon\Tree;

use CouponsPlus\App\Conditions\ItemsSet;
use CouponsPlus\Original\Collections\Collection;
use CouponsPlus\App\Coupon\Tree\Abilities\FilterableGroup;

abstract class FilterableGroupDecorator implements FilterableGroup
{
    protected FilterableGroup $filterableGroup;

    public function __construct(FilterableGroup $filterableGroup)
    {
        $this->filterableGroup = $filterableGroup;
    }
}