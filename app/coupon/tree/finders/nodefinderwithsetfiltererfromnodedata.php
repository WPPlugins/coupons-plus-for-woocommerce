<?php

namespace CouponsPlus\App\Coupon\Tree\Finders;

use CouponsPlus\App\Coupon\Tree\Abilities\NodeDataFilterableSet;
use CouponsPlus\App\Coupon\Tree\Abilities\NodeFinder;

abstract class NodeFinderWithSetFiltererFromNodeData implements NodeFinder
{
    protected $itemssetFiltererFromNodeData;

    public function __construct(NodeDataFilterableSet $itemssetFiltererFromNodeData)
    {
        $this->itemssetFiltererFromNodeData = $itemssetFiltererFromNodeData;
    } 
}