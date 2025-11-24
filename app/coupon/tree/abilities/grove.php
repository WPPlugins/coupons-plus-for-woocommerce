<?php

namespace CouponsPlus\App\Coupon\Tree\Abilities;

use CouponsPlus\Original\Collections\Collection;

interface Grove
{
    public function getTrees() : Collection; 
}