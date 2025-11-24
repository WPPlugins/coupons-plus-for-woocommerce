<?php

namespace CouponsPlus\App\Coupon\Tree\Abilities;

interface CreatableFromJSON
{
    public function create(string $json) /*:mixed*/;
}