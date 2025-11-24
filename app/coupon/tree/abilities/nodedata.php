<?php

namespace CouponsPlus\App\Coupon\Tree\Abilities;

use CouponsPlus\App\Coupon\Tree\Sets\Abilities\HasItemsSetSorter;

interface NodeData
{
    /**
     * @return Branch&HasItemsSetSorter
     */
    public function getBranch() : Branch;

    /**
     * @return TestableGroupData|TestableData
     */
    public function getTestable();

    public function getParent() : ?Branch;
    public function setParent(?Branch $parent) : void;
}