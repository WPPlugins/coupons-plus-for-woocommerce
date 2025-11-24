<?php

namespace CouponsPlus\App\Coupon\Tree\Finders\Abilities;

interface TestableRelationsDataFinder
{
    public function findParent(string $id) : ?object;
}