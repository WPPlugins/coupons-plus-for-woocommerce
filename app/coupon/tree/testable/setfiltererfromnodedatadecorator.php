<?php

namespace CouponsPlus\App\Coupon\Tree\Testable;

use CouponsPlus\App\Coupon\Tree\Abilities\NodeDataFilterableSet;

abstract class SetFiltererFromNodeDataDecorator implements NodeDataFilterableSet
{
    /** @property NodeDataFilterableSet */
    protected $setFilterer;

    public function __construct(NodeDataFilterableSet $setFilterer)
    {
        $this->setFilterer = $setFilterer;
    } 
}