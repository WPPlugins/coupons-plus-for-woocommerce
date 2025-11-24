<?php

namespace CouponsPlus\App\Coupon\Tree\Abilities;

use CouponsPlus\Original\Characters\StringManager;
use CouponsPlus\Original\Collections\Collection;

interface Branch extends WithNodeData
{
    /**
     * Computes the best type of the branch based on its properties.
     */
    public function getType() : StringManager; 
    public function getChildren() : Collection; //Node[]|Leaf[]

    /**
     * PLEASE NOTE: This is different from getType()!
     * gettype() might be dynamic whereas this is designed to be static. for example:
     *
     * is('tiered') = true
     * getType()->is('tiered') = false
     */
    public function is($type) : bool;
    public function getExtraData() : ?object;
}