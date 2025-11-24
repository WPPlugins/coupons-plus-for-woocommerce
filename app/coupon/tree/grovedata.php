<?php

namespace CouponsPlus\App\Coupon\Tree;

use CouponsPlus\App\Coupon\Tree\Abilities;
use CouponsPlus\Original\Collections\Collection;

class GroveData implements Abilities\Grove
{
    private $rootNodes;

    public function __construct(
        Abilities\NodeData ...$rootNodes
    ) {
        $this->rootNodes = new Collection($rootNodes);
    }
    
    public function getTrees(): Collection
    {
        return $this->rootNodes;
    } 
}