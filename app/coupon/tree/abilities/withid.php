<?php

namespace CouponsPlus\App\Coupon\Tree\Abilities;

use CouponsPlus\Original\Characters\StringManager;

interface WithIdentifier
{
    public function getIdentifier() : StringManager;
}