<?php

namespace CouponsPlus\App\Coupon\Tree\Abilities;

use CouponsPlus\App\Conditions\ItemsSet;
use CouponsPlus\App\Coupon\Tree\Finders\NodeDatasWithBranch;

interface NodeFinder
{
    public function find(ItemsSet $itemsSet, NodeDatasWithBranch $nodesToSearch) : NodeData; 
}