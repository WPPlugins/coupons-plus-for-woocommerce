<?php

namespace CouponsPlus\App\Coupon\Tree\Data\Transformers\Abilities;

use CouponsPlus\App\Coupon\Tree\Branch;

interface TreeNodeAlgorithmResolver
{
    public static function resolveTreeNodeAlgorithm(Branch $branch): string;
}